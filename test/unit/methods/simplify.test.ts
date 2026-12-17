import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";
import { readFileSync } from "node:fs";
import type { GeoGeometry, GeoObject } from "../../../src/helpers/rewind.ts";

function polygonCoordinates(geometry: GeoGeometry | null): number[][][][] {
  if (geometry?.type === "Polygon") return [geometry.coordinates];
  if (geometry?.type === "MultiPolygon") return geometry.coordinates;
  if (geometry?.type === "GeometryCollection") {
    return geometry.geometries.flatMap(polygonCoordinates);
  }
  throw new Error(`Expected polygonal geometry, got ${geometry?.type ?? "null"}.`);
}

function readPolygonExport(file: string) {
  // Older snapshots may wrap the polygon parts in a GeometryCollection.
  const data = JSON.parse(readFileSync(file, "utf-8")) as GeoObject;
  if (data.type !== "FeatureCollection") throw new Error("Expected a FeatureCollection.");
  return {
    ...data,
    features: data.features.map(({ geometry, ...feature }) => ({
      ...feature,
      geometry: polygonCoordinates(geometry),
    })),
  };
}

test("simplify preserves polygon types and projection for later spatial operations", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("shapes");
    await sdb.customQuery(`INSTALL spatial; LOAD spatial; SET geometry_always_xy = true;
      CREATE TABLE shapes AS
      SELECT id, ST_GeomFromText(wkt)::GEOMETRY('EPSG:3857') AS geom FROM (VALUES
        (1, 'POLYGON ((0 0, 0 1, 0 4, 4 4, 4 0, 0 0), (1 1, 2 1, 2 2, 1 2, 1 1))'),
        (2, 'MULTIPOLYGON (((0 0, 0 2, 2 2, 2 0, 0 0)), ((3 3, 3 4, 4 4, 4 3, 3 3)))'),
        (3, 'POLYGON EMPTY'),
        (4, 'MULTIPOLYGON EMPTY')
      ) AS fixtures(id, wkt);`);

    await table.simplify(0.5).simplify(0.25).run();
    expect(await table.getProjection("geom")).toBe("GEOMETRY('EPSG:3857')");
    expect(
      await sdb.customQuery(
        "SELECT id, ST_GeometryType(geom)::VARCHAR AS type, ST_Area(geom) AS area FROM shapes ORDER BY id",
        { returnData: true },
      ),
    ).toStrictEqual([
      { id: 1, type: "POLYGON", area: 15 },
      { id: 2, type: "MULTIPOLYGON", area: 5 },
      { id: 3, type: "POLYGON", area: 0 },
      { id: 4, type: "MULTIPOLYGON", area: 0 },
    ]);

    const shapefile = "test/output/simplified-polygon.shp";
    await table.filter("id = 1").fillHoles().writeGeoData(shapefile);
    await sdb.newTable("exported").loadGeoData(shapefile).run();
    expect(
      await sdb.customQuery("SELECT ST_Area(geom) AS area FROM exported", { returnData: true }),
    ).toStrictEqual([{ area: 16 }]);
  } finally {
    await sdb.close();
  }
});

test("simplify keeps every unnested polygon in order when user row IDs repeat or are null", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ RowId: 7 }, { RowId: null }])
      .addColumn(
        "shape",
        "geometry('EPSG:4326')",
        "ST_GeomFromText('MULTIPOLYGON (((0 0, 2 0, 2 2, 0 2, 0 0)), ((3 0, 5 0, 5 2, 3 2, 3 0)))')",
      )
      .unnestGeo("shape")
      .simplify(0.01)
      .addColumn("leftEdge", "double", "ST_XMin(geom)")
      .removeColumns("geom");
    expect(await table.getData()).toStrictEqual([
      { RowId: 7, leftEdge: 0 },
      { RowId: 7, leftEdge: 3 },
      { RowId: null, leftEdge: 0 },
      { RowId: null, leftEdge: 3 },
    ]);
  } finally {
    await sdb.close();
  }
});

test("simplify preserves the projection and column name on an empty table", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ id: 1 }])
      .addColumn("shape", "geometry('EPSG:3857')", "ST_MakeEnvelope(0, 0, 1, 1)")
      .filter("FALSE")
      .simplify(0.01, { column: "SHAPE" });
    expect((await table.getTypes()).shape).toBe("GEOMETRY('EPSG:3857')");
  } finally {
    await sdb.close();
  }
});

test("should simplify the geometries", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  table.simplify(0.5);
  table.reducePrecision(1);
  table.sort();

  await table.writeGeoData("test/output/CanadianProvincesAndTerritories-simplified.json");

  expect(
    readPolygonExport("test/output/CanadianProvincesAndTerritories-simplified.json"),
  ).toStrictEqual(
    readPolygonExport("test/geodata/tests-results/CanadianProvincesAndTerritories-simplified.json"),
  );
  await sdb.close();
});
test("should simplify the geometries but keep the outer boundaries intact", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  table.simplify(0.5, { simplifyBoundary: false });
  table.reducePrecision(1);
  table.sort();

  await table.writeGeoData("test/output/CanadianProvincesAndTerritories-simplified-interior.json");

  expect(
    readPolygonExport("test/output/CanadianProvincesAndTerritories-simplified-interior.json"),
  ).toStrictEqual(
    readPolygonExport(
      "test/geodata/tests-results/CanadianProvincesAndTerritories-simplified-interior.json",
    ),
  );
  await sdb.close();
});
test("should simplify the geometries from a specific column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  table.simplify(0.5, { column: "geom" });
  table.reducePrecision(1);
  table.sort();

  await table.writeGeoData("test/output/CanadianProvincesAndTerritories-simplified-column.json");

  expect(
    readPolygonExport("test/output/CanadianProvincesAndTerritories-simplified-column.json"),
  ).toStrictEqual(
    readPolygonExport("test/geodata/tests-results/CanadianProvincesAndTerritories-simplified.json"),
  );
  await sdb.close();
});
