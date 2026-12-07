import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";
import { DuckDBInstance, version } from "@duckdb/node-api";

import buildVectorNeighbors from "../../../src/helpers/buildVectorNeighbors.ts";

const names = {
  rows: '"vectors"',
  neighbors: '"neighbors"',
  search: '"neighbor_search"',
  hnsw: '"neighbor_hnsw"',
  candidates: '"neighbor_candidates"',
};

for (const search of ["exact", "hnsw"] as const) {
  test(`vector neighbor ${search} search has stable ties and explicit self semantics`, async () => {
    const db = await DuckDBInstance.create(":memory:");
    const connection = await db.connect();
    try {
      await connection.run(`SET threads=1;
        CREATE TEMP TABLE ${names.rows} AS SELECT * FROM (VALUES
          (0,[0,0]::DOUBLE[2]),(1,[0,0]::DOUBLE[2]),
          (2,[1,0]::DOUBLE[2]),(3,[-1,0]::DOUBLE[2]),
          (4,[0,2]::DOUBLE[2])) t(vertex,vec)`);
      const readFirstRowNeighbors = async () =>
        (
          await connection.runAndReadAll(
            `SELECT source,target,rank,distance FROM ${names.neighbors}
            WHERE source=0 ORDER BY rank`,
          )
        )
          .getRowsJS()
          .map((row) => row.map(Number));
      await buildVectorNeighbors(
        connection,
        { count: 5, dimensions: 2, neighborCount: 3 },
        { metric: "euclidean", search, includeSelf: true },
        names,
      );
      expect(await readFirstRowNeighbors()).toStrictEqual([
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [0, 2, 2, 1],
      ]);

      await buildVectorNeighbors(
        connection,
        { count: 5, dimensions: 2, neighborCount: 2 },
        { metric: "euclidean", search, includeSelf: false },
        names,
      );
      const closest = await readFirstRowNeighbors();
      expect(closest).toHaveLength(2);
      expect(closest[0]).toStrictEqual([0, 1, 0, 0]);
      if (search === "exact") {
        expect(closest[1]).toStrictEqual([0, 2, 1, 1]);
      } else {
        // HNSW can return either point at a tied cutoff. When both are
        // returned as candidates, the final ranking breaks the tie by id.
        expect([
          [0, 2, 1, 1],
          [0, 3, 1, 1],
        ]).toContainEqual(closest[1]);
        await buildVectorNeighbors(
          connection,
          { count: 5, dimensions: 2, neighborCount: 3 },
          { metric: "euclidean", search, includeSelf: false },
          names,
        );
        expect(await readFirstRowNeighbors()).toStrictEqual([
          [0, 1, 0, 0],
          [0, 2, 1, 1],
          [0, 3, 2, 1],
        ]);
      }
    } finally {
      connection.closeSync();
      db.closeSync();
    }
  });
}

test("vector neighbor search supports the smallest datasets", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
      (VALUES (0,[0]::DOUBLE[1]),(1,[2]::DOUBLE[1])) t(vertex,vec)`);
    await buildVectorNeighbors(
      connection,
      { count: 2, dimensions: 1, neighborCount: 1 },
      { metric: "euclidean", search: "exact", includeSelf: false },
      names,
    );
    expect(
      (
        await connection.runAndReadAll(
          `SELECT source,target,rank,distance FROM ${names.neighbors}
          ORDER BY source,rank`,
        )
      )
        .getRowsJS()
        .map((row) => row.map(Number)),
    ).toStrictEqual([
      [0, 1, 0, 2],
      [1, 0, 0, 2],
    ]);
    await assertRejects(
      () =>
        buildVectorNeighbors(
          connection,
          { count: 2, dimensions: 1, neighborCount: 2 },
          { metric: "euclidean", search: "exact", includeSelf: false },
          names,
        ),
      Error,
      "between 1 and 1",
    );
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

for (const search of ["exact", "hnsw"] as const) {
  test(`vector neighbor ${search} rejects zero cosine vectors and overflowing Euclidean search`, async () => {
    const db = await DuckDBInstance.create(":memory:");
    const connection = await db.connect();
    try {
      await connection.run(`CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
        (VALUES (0,[0,0]::DOUBLE[2]),(1,[1,0]::DOUBLE[2])) t(vertex,vec)`);
      await assertRejects(
        () =>
          buildVectorNeighbors(
            connection,
            { count: 2, dimensions: 2, neighborCount: 1 },
            { metric: "cosine", search, includeSelf: false },
            names,
          ),
        Error,
        "nonzero vectors",
      );
      await connection.run(`CREATE OR REPLACE TEMP TABLE ${names.rows} AS
        SELECT * FROM (VALUES (0,[1e308,1e308]::DOUBLE[2]),
          (1,[1,0]::DOUBLE[2])) t(vertex,vec)`);
      await assertRejects(
        () =>
          buildVectorNeighbors(
            connection,
            { count: 2, dimensions: 2, neighborCount: 1 },
            { metric: "euclidean", search, includeSelf: false },
            names,
          ),
        Error,
        "finite",
      );
    } finally {
      connection.closeSync();
      db.closeSync();
    }
  });
}

test("vector neighbor search detects insufficient source rows", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
      (VALUES (0,[0]::DOUBLE[1]),(1,[1]::DOUBLE[1]),
        (2,[2]::DOUBLE[1])) t(vertex,vec)`);
    await assertRejects(
      () =>
        buildVectorNeighbors(
          connection,
          { count: 4, dimensions: 1, neighborCount: 2 },
          { metric: "euclidean", search: "exact", includeSelf: true },
          names,
        ),
      Error,
      "exactly 4 unique integer vertex ids",
    );
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

test("exact neighbors reject overflowing distances even outside the nearest ranks", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
      (VALUES (0,[1e154]::DOUBLE[1]),(1,[1e154]::DOUBLE[1]),
        (2,[-1e154]::DOUBLE[1]),(3,[-1e154]::DOUBLE[1])) t(vertex,vec)`);
    await assertRejects(
      () =>
        buildVectorNeighbors(
          connection,
          { count: 4, dimensions: 1, neighborCount: 1 },
          { metric: "euclidean", search: "exact", includeSelf: false },
          names,
        ),
      Error,
      "non-finite value",
    );
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

test("neighbors reject duplicate or noncontiguous positional identities", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    for (const ids of ["0,0,2", "1,2,3", "0,1,NULL", "0,0.5,2"]) {
      await connection.run(`CREATE OR REPLACE TEMP TABLE ${names.rows} AS
        SELECT vertex,[1]::DOUBLE[1] AS vec FROM UNNEST([${ids}]) t(vertex)`);
      await assertRejects(
        () =>
          buildVectorNeighbors(
            connection,
            { count: 3, dimensions: 1, neighborCount: 1 },
            { metric: "euclidean", search: "exact", includeSelf: false },
            names,
          ),
        Error,
        "unique integer vertex ids",
      );
    }
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

test("HNSW supports all-row self-inclusive neighborhoods and restores settings", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`SET disabled_optimizers='filter_pushdown';
      CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
      (VALUES (0,[0]::DOUBLE[1]),(1,[2]::DOUBLE[1])) t(vertex,vec)`);
    const settingsUpdates: string[] = [];
    const run = connection.run.bind(connection);
    connection.run = (sql, ...args) => {
      if (sql.startsWith("SET disabled_optimizers=")) settingsUpdates.push(sql);
      return run(sql, ...args);
    };
    await buildVectorNeighbors(
      connection,
      { count: 2, dimensions: 1, neighborCount: 2 },
      { metric: "euclidean", search: "hnsw", includeSelf: true },
      names,
    );
    expect(
      (
        await connection.runAndReadAll(`SELECT source,target,rank,distance
      FROM ${names.neighbors} ORDER BY source,rank`)
      )
        .getRowsJS()
        .map((row) => row.map(Number)),
    ).toStrictEqual([
      [0, 0, 0, 0],
      [0, 1, 1, 2],
      [1, 1, 0, 0],
      [1, 0, 1, 2],
    ]);
    expect(
      (
        await connection.runAndReadAll("SELECT current_setting('disabled_optimizers')")
      ).getRowsJS()[0][0],
    ).toStrictEqual("filter_pushdown");
    expect(settingsUpdates).toHaveLength(version().startsWith("v1.") ? 2 : 0);
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

test("exact Euclidean neighbors accept a large common coordinate offset", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`CREATE TEMP TABLE ${names.rows} AS SELECT * FROM
      (VALUES (0,[1e160,0]::DOUBLE[2]),(1,[1e160,1]::DOUBLE[2]),
        (2,[1e160,4]::DOUBLE[2])) t(vertex,vec)`);
    await buildVectorNeighbors(
      connection,
      { count: 3, dimensions: 2, neighborCount: 1 },
      { metric: "euclidean", search: "exact", includeSelf: false },
      names,
    );
    expect(
      (
        await connection.runAndReadAll(`SELECT source,target,distance
      FROM ${names.neighbors} ORDER BY source`)
      ).getRowsJS(),
    ).toStrictEqual([
      [0, 1, 1],
      [1, 0, 1],
      [2, 1, 3],
    ]);
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});

test("unit-L2 cosine candidates retain close angular neighbors and restore threads", async () => {
  const db = await DuckDBInstance.create(":memory:");
  const connection = await db.connect();
  try {
    await connection.run(`SET threads=4;
      CREATE TEMP TABLE ${names.rows} AS SELECT i::INTEGER AS vertex,
        [cos(i*0.000001),sin(i*0.000001)]::DOUBLE[2] AS vec FROM range(256) t(i)`);
    const input = { count: 256, dimensions: 2, neighborCount: 10 };
    await buildVectorNeighbors(
      connection,
      input,
      {
        metric: "cosine",
        search: "exact",
        includeSelf: false,
      },
      names,
    );
    const expected = (
      await connection.runAndReadAll(`SELECT * FROM ${names.neighbors} ORDER BY source,rank`)
    ).getRowsJS();
    await buildVectorNeighbors(
      connection,
      input,
      {
        metric: "cosine",
        search: "hnsw",
        includeSelf: false,
        hnsw: {
          efConstruction: 256,
          efSearch: 512,
          connectivity: 32,
          candidateCount: 129,
          singleThreaded: true,
          cosineAsL2: true,
        },
      },
      names,
    );
    expect(
      (
        await connection.runAndReadAll(`SELECT * FROM ${names.neighbors} ORDER BY source,rank`)
      ).getRowsJS(),
    ).toStrictEqual(expected);
    expect(
      (await connection.runAndReadAll("SELECT current_setting('threads')")).getRowsJS()[0][0],
    ).toStrictEqual(4n);
    await connection.run(`DROP TABLE ${names.search}`);
    const original = connection.run.bind(connection);
    connection.run = function (...args) {
      if (args[0].includes("CREATE INDEX")) {
        return Promise.reject(new Error("injected index failure"));
      }
      return original.apply(this, args);
    };
    try {
      await assertRejects(
        () =>
          buildVectorNeighbors(
            connection,
            input,
            {
              metric: "cosine",
              search: "hnsw",
              includeSelf: false,
              hnsw: {
                efConstruction: 256,
                efSearch: 512,
                connectivity: 32,
                candidateCount: 129,
                singleThreaded: true,
                cosineAsL2: true,
              },
            },
            names,
          ),
        Error,
        "injected index failure",
      );
    } finally {
      connection.run = original;
    }
    expect(
      (await connection.runAndReadAll("SELECT current_setting('threads')")).getRowsJS()[0][0],
    ).toStrictEqual(4n);
  } finally {
    connection.closeSync();
    db.closeSync();
  }
});
