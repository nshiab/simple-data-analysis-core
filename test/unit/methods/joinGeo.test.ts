import { test, expect } from "vite-plus/test";
import { assertThrows, assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should report valid spatial join options at call time", async () => {
  const sdb = new SimpleDB();
  const left = sdb.newTable("left");
  const right = sdb.newTable("right");

  assertThrows(
    () => left.joinGeo(right, "touches" as "intersect"),
    Error,
    `joinGeo() method must be "intersect", "inside", or "withinDistance". Received "touches".`,
  );
  assertThrows(
    () => left.joinGeo(right, "intersect", { type: "sideways" as "left" }),
    Error,
    `joinGeo() options.type must be "inner", "left", "right", or "full". Received "sideways".`,
  );
  assertThrows(
    () =>
      left.joinGeo(right, "withinDistance", {
        distance: 10,
        distanceMethod: "planar" as "srs",
      }),
    Error,
    `joinGeo() options.distanceMethod must be "srs", "haversine", or "spheroid". Received "planar".`,
  );
  assertThrows(
    () => left.joinGeo(right, "withinDistance"),
    Error,
    `joinGeo() options.distance must be a finite number when method is "withinDistance". Received undefined.`,
  );

  await sdb.close();
});

test("should do a left spatial join the intersect method", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect");
  prov.selectColumns(["nameEnglish", "name"]);

  const data = await prov.getData();
  expect(data).toStrictEqual([
    { nameEnglish: "Quebec", name: "polygonA" },
    { nameEnglish: "Ontario", name: "polygonA" },
    { nameEnglish: "Manitoba", name: "polygonB" },
    { nameEnglish: "Saskatchewan", name: "polygonB" },
    { nameEnglish: "Alberta", name: "polygonB" },
    { nameEnglish: "British Columbia", name: "polygonB" },
    { nameEnglish: "Northwest Territories", name: "polygonB" },
    { nameEnglish: "Nunavut", name: "polygonB" },
    { nameEnglish: "Newfoundland and Labrador", name: null },
    { nameEnglish: "Prince Edward Island", name: null },
    { nameEnglish: "Nova Scotia", name: null },
    { nameEnglish: "New Brunswick", name: null },
    { nameEnglish: "Yukon", name: null },
  ]);
  await sdb.close();
});
test("should do a left spatial join the intersect method and output the results to a new table", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  const table = prov.joinGeo(poly, "intersect", {
    outputTable: true,
  });
  table.selectColumns(["nameEnglish", "name"]);

  const data = await table.getData();
  expect(data).toStrictEqual([
    { nameEnglish: "Quebec", name: "polygonA" },
    { nameEnglish: "Ontario", name: "polygonA" },
    { nameEnglish: "Manitoba", name: "polygonB" },
    { nameEnglish: "Saskatchewan", name: "polygonB" },
    { nameEnglish: "Alberta", name: "polygonB" },
    { nameEnglish: "British Columbia", name: "polygonB" },
    { nameEnglish: "Northwest Territories", name: "polygonB" },
    { nameEnglish: "Nunavut", name: "polygonB" },
    { nameEnglish: "Newfoundland and Labrador", name: null },
    { nameEnglish: "Prince Edward Island", name: null },
    { nameEnglish: "Nova Scotia", name: null },
    { nameEnglish: "New Brunswick", name: null },
    { nameEnglish: "Yukon", name: null },
  ]);
  await sdb.close();
});
test("should do a left spatial join the intersect method and output the results to a new table with a specific name", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect", {
    outputTable: "specificTable",
  });

  const data = await sdb.customQuery("select nameEnglish, name from specificTable", {
    returnData: true,
  });

  expect(data).toStrictEqual([
    { nameEnglish: "Quebec", name: "polygonA" },
    { nameEnglish: "Ontario", name: "polygonA" },
    { nameEnglish: "Manitoba", name: "polygonB" },
    { nameEnglish: "Saskatchewan", name: "polygonB" },
    { nameEnglish: "Alberta", name: "polygonB" },
    { nameEnglish: "British Columbia", name: "polygonB" },
    { nameEnglish: "Northwest Territories", name: "polygonB" },
    { nameEnglish: "Nunavut", name: "polygonB" },
    { nameEnglish: "Newfoundland and Labrador", name: null },
    { nameEnglish: "Prince Edward Island", name: null },
    { nameEnglish: "Nova Scotia", name: null },
    { nameEnglish: "New Brunswick", name: null },
    { nameEnglish: "Yukon", name: null },
  ]);
  await sdb.close();
});
test("should do a left spatial join the intersect method with tables with default names", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect");

  const columnsLeftTable = await prov.getColumns();

  expect(columnsLeftTable).toStrictEqual([
    "nameEnglish",
    "nameFrench",
    "geom",
    "name",
    "geomTable2",
  ]);
  await sdb.close();
});
test("should do a left spatial join the intersect method with tables with specific names", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect");

  const columnsLeftTable = await prov.getColumns();

  expect(columnsLeftTable).toStrictEqual(["nameEnglish", "nameFrench", "geom", "name", "geomPoly"]);
  await sdb.close();
});
test("should do a left spatial join the intersect method without changing the name of the original tables", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect");

  const columnsLeftTable = await prov.getColumns();
  const columnsRightTable = await poly.getColumns();

  expect({ columnsLeftTable, columnsRightTable }).toStrictEqual({
    columnsLeftTable: ["nameEnglish", "nameFrench", "geom", "name", "geomTable2"],
    columnsRightTable: ["name", "geom"],
  });
  await sdb.close();
});
test("should do a left spatial join the intersect method without changing the name of the original tables with an outputTable option", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  const joined = prov.joinGeo(poly, "intersect", { outputTable: true });

  const columnsJoinedTable = await joined.getColumns();
  const columnsLeftTable = await prov.getColumns();
  const columnsRightTable = await poly.getColumns();

  expect({ columnsJoinedTable, columnsLeftTable, columnsRightTable }).toStrictEqual({
    columnsJoinedTable: ["nameEnglish", "nameFrench", "geom", "name", "geomTable2"],
    columnsLeftTable: ["nameEnglish", "nameFrench", "geom"],
    columnsRightTable: ["name", "geom"],
  });
  await sdb.close();
});
test("should exclude the right geometry from a spatial join", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect", { excludeRightGeometry: true });

  expect(await prov.getColumns()).toStrictEqual(["nameEnglish", "nameFrench", "geom", "name"]);
  await sdb.close();
});
test("should exclude the left geometry from a spatial join", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect", { excludeLeftGeometry: true });

  expect(await prov.getColumns()).toStrictEqual(["nameEnglish", "nameFrench", "name", "geom"]);
  await sdb.close();
});
test("should exclude both geometries from a spatial join", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  const joined = prov.joinGeo(poly, "intersect", {
    excludeLeftGeometry: true,
    excludeRightGeometry: true,
    outputTable: "joined",
  });

  expect(await joined.getColumns()).toStrictEqual(["nameEnglish", "nameFrench", "name"]);
  await sdb.close();
});
test("should exclude only the selected right geometry", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");
  poly.cloneColumn("geom", "otherGeom");

  prov.joinGeo(poly, "intersect", {
    leftColumn: "geom",
    rightColumn: "geom",
    excludeRightGeometry: true,
  });

  expect(await prov.getColumns()).toStrictEqual([
    "nameEnglish",
    "nameFrench",
    "geom",
    "name",
    "otherGeom",
  ]);
  await sdb.close();
});
test("should exclude only the selected left geometry", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  prov.cloneColumn("geom", "otherGeom");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect", {
    leftColumn: "geom",
    rightColumn: "geom",
    excludeLeftGeometry: true,
  });

  expect(await prov.getColumns()).toStrictEqual([
    "nameEnglish",
    "nameFrench",
    "otherGeom",
    "name",
    "geom",
  ]);
  await sdb.close();
});
test("should throw when the generated right geometry name already exists", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable("prov");
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  prov.addColumn("GEOMPOLY", "string", "'collision'");
  const poly = sdb.newTable("poly");
  poly.loadGeoData("test/geodata/files/polygons.geojson");

  prov.joinGeo(poly, "intersect");

  await assertRejects(
    () => prov.getColumns(),
    Error,
    'joinGeo() output columns "GEOMPOLY" and "geomPoly" refer to the same column',
  );
  await sdb.close();
});
test("should do a left spatial join the intersect method with specific options", async () => {
  const sdb = new SimpleDB();
  const prov = sdb.newTable();
  prov.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  prov.renameColumns({ geom: "geomProvince" });
  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygons.geojson");
  poly.renameColumns({ geom: "geomPolygon" });

  const joined = prov.joinGeo(poly, "intersect", {
    leftColumn: "geomProvince",
    rightColumn: "geomPolygon",
    type: "inner",
    outputTable: "joined",
  });
  joined.selectColumns(["nameEnglish", "name"]);

  const data = await joined.getData();

  expect(data).toStrictEqual([
    { nameEnglish: "Quebec", name: "polygonA" },
    { nameEnglish: "Ontario", name: "polygonA" },
    { nameEnglish: "Manitoba", name: "polygonB" },
    { nameEnglish: "Saskatchewan", name: "polygonB" },
    { nameEnglish: "Alberta", name: "polygonB" },
    { nameEnglish: "British Columbia", name: "polygonB" },
    { nameEnglish: "Northwest Territories", name: "polygonB" },
    { nameEnglish: "Nunavut", name: "polygonB" },
  ]);
  await sdb.close();
});
test("should do a left spatial join the inside method", async () => {
  const sdb = new SimpleDB();
  const points = sdb.newTable();
  points.loadGeoData("test/geodata/files/pointsInside.json");

  const poly = sdb.newTable();
  poly.loadGeoData("test/geodata/files/polygonInside.json");
  poly.renameColumns({ name: "polygonName" });

  points.joinGeo(poly, "inside");
  points.selectColumns(["name", "polygonName"]);

  const data = await points.getData();

  expect(data).toStrictEqual([
    { name: "pointC", polygonName: "container" },
    { name: "pointD", polygonName: "container" },
    { name: "pointA", polygonName: null },
    { name: "pointB", polygonName: null },
  ]);
  await sdb.close();
});
test("should return all intersections and all rows from leftTable when doing a left join", async () => {
  const sdb = new SimpleDB();
  const polygonsWithin = sdb.newTable();
  polygonsWithin.loadGeoData("test/geodata/files/polygonsWithinPolygons.json");

  const polygonsWithinNotNull = polygonsWithin.clone({
    conditions: `name NOT NULL`,
  });
  polygonsWithinNotNull.removeColumns("container");

  const containers = polygonsWithin.clone({
    conditions: `container NOT NULL`,
  });
  containers.removeColumns("name");

  const joined = polygonsWithinNotNull.joinGeo(containers, "intersect", {
    outputTable: "joined",
  });
  joined.selectColumns(["name", "container"]);
  joined.sort({ name: "asc" });
  const data = await joined.getData();

  expect(data).toStrictEqual([
    { name: "A", container: null },
    { name: "B", container: "A" },
    { name: "B", container: "B" },
    { name: "C", container: "A" },
    { name: "C", container: "B" },
    { name: "D", container: "A" },
  ]);
  await sdb.close();
});

test("should return all intersections - and just intersections - when doing an inner join", async () => {
  const sdb = new SimpleDB();
  const polygonsWithin = sdb.newTable();
  polygonsWithin.loadGeoData("test/geodata/files/polygonsWithinPolygons.json");

  const polygonsWithinNotNull = polygonsWithin.clone({
    conditions: `name NOT NULL`,
  });
  polygonsWithinNotNull.removeColumns("container");

  const containers = polygonsWithin.clone({
    conditions: `container NOT NULL`,
  });
  containers.removeColumns("name");

  const joined = polygonsWithinNotNull.joinGeo(containers, "intersect", {
    outputTable: "joined",
    type: "inner",
  });
  joined.selectColumns(["name", "container"]);
  joined.sort({ name: "asc" });
  const data = await joined.getData();

  expect(data).toStrictEqual([
    { name: "B", container: "A" },
    { name: "B", container: "B" },
    { name: "C", container: "A" },
    { name: "C", container: "B" },
    { name: "D", container: "A" },
  ]);
  await sdb.close();
});

test("should return all points within a target distance (srs method)", async () => {
  const sdb = new SimpleDB();
  const cities = sdb.newTable();
  cities.loadGeoData("test/geodata/files/coordinates.geojson");
  const cloned = cities.clone();
  cloned.renameColumns({ name: "name_1" });
  cities.joinGeo(cloned, "withinDistance", { distance: 10 });
  cities.distance("geom", "geomTable2", "dist", { decimals: 2 });
  cities.selectColumns(["name", "name_1", "dist"]);

  const data = await cities.getData();

  expect(data).toStrictEqual([
    { name: "toronto", name_1: "toronto", dist: 0 },
    { name: "toronto", name_1: "montreal", dist: 5.66 },
    { name: "montreal", name_1: "toronto", dist: 5.66 },
    { name: "montreal", name_1: "montreal", dist: 0 },
    { name: "vancouver", name_1: "vancouver", dist: 0 },
  ]);
  await sdb.close();
});

test("should return all points within a target distance (haversine method)", async () => {
  const sdb = new SimpleDB();
  const cities = sdb.newTable();
  cities.loadGeoData("test/geodata/files/coordinates.geojson");
  const cloned = cities.clone();
  cloned.renameColumns({ name: "name_1" });

  cities.joinGeo(cloned, "withinDistance", {
    distance: 500_000,
    distanceMethod: "haversine",
    type: "inner",
  });
  cities.distance("geom", "geomTable2", "dist", {
    method: "haversine",
    decimals: 0,
  });
  cities.selectColumns(["name", "name_1", "dist"]);
  const data = await cities.getData();

  expect(data).toStrictEqual([
    { name: "toronto", name_1: "toronto", dist: 0 },
    { name: "montreal", name_1: "toronto", dist: 464577 },
    { name: "toronto", name_1: "montreal", dist: 464577 },
    { name: "montreal", name_1: "montreal", dist: 0 },
    { name: "vancouver", name_1: "vancouver", dist: 0 },
  ]);
  await sdb.close();
});

test("should return all points within a target distance (spheroid method)", async () => {
  const sdb = new SimpleDB();
  const cities = sdb.newTable();
  cities.loadGeoData("test/geodata/files/coordinates.geojson");
  const cloned = cities.clone();
  cloned.renameColumns({ name: "name_1" });

  cities.joinGeo(cloned, "withinDistance", {
    distance: 500_000,
    distanceMethod: "spheroid",
    type: "inner",
  });
  cities.distance("geom", "geomTable2", "dist", {
    method: "spheroid",
    decimals: 0,
  });
  cities.selectColumns(["name", "name_1", "dist"]);

  const data = await cities.getData();

  expect(data).toStrictEqual([
    { name: "toronto", name_1: "toronto", dist: 0 },
    { name: "montreal", name_1: "toronto", dist: 465639 },
    { name: "toronto", name_1: "montreal", dist: 465639 },
    { name: "montreal", name_1: "montreal", dist: 0 },
    { name: "vancouver", name_1: "vancouver", dist: 0 },
  ]);
  await sdb.close();
});
test("should log a table after a joinGeo", async () => {
  // Example from Code Like a Journalist geospatial lesson

  const sdb = new SimpleDB();

  const fires = sdb.newTable("fires");

  fires.loadData("test/geodata/files/firesCanada2023.csv");
  fires.createPoints("lat", "lon", "geom");

  const provinces = sdb.newTable("provinces");
  provinces.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  const firesInsideProvinces = fires.joinGeo(provinces, "inside", {
    outputTable: "firesInsideProvinces",
  });
  // await firesInsideProvinces.log();

  await firesInsideProvinces.run();
  await sdb.close();
});

test("should fuse spatial joins with downstream projection, filtering, and aggregation", async () => {
  const sdb = new SimpleDB();
  try {
    const left = sdb.newTable("points");
    const right = sdb.newTable("regions");
    await left
      .loadArray([
        { x: 1, y: 1, value: 10 },
        { x: 2, y: 2, value: 20 },
      ])
      .createPoints("y", "x", "geom")
      .run();
    await right
      .loadArray([{ x: 1, y: 1, category: "a" }])
      .createPoints("y", "x", "geom")
      .selectColumns(["geom", "category"])
      .run();
    const baseline = left.joinGeo(right, "withinDistance", {
      distance: 10,
      outputTable: "baseline",
    });
    await baseline.run();
    const expected = await baseline
      .selectColumns(["value", "category"])
      .filter("value > 10")
      .summarize({
        columns: "value",
        by: "category",
        stats: "sum",
      })
      .getData();
    const queries: string[] = [];
    const original = left.runQuery;
    left.runQuery = (query, connection, returnData, options) => {
      queries.push(query);
      return original(query, connection, returnData, options);
    };
    const actual = await left
      .joinGeo(right, "withinDistance", { distance: 10 })
      .selectColumns(["value", "category"])
      .filter("value > 10")
      .summarize({ columns: "value", by: "category", stats: "sum" })
      .getData();
    expect(actual).toStrictEqual(expected);
    expect(
      queries.filter((query) => query.startsWith("CREATE OR REPLACE TABLE")).length,
    ).toStrictEqual(1);
  } finally {
    await sdb.close();
  }
});

test("joinGeo() checks only retained fields when excluding geometry", async () => {
  const sdb = new SimpleDB();
  const left = sdb
    .newTable()
    .loadArray([{ lat: 1, lon: 2 }])
    .createPoints("lat", "lon", "point");
  const right = sdb
    .newTable()
    .loadArray([{ x: 2, y: 1, POINT: "original" }])
    .createPoints("y", "x", "geom");
  const result = left.joinGeo(right, "intersect", { excludeLeftGeometry: true });
  expect(await result.getValues("POINT")).toStrictEqual(["original"]);
  await sdb.close();
});

test("joinGeo() suffixes a right geometry whose name differs only by ASCII case", async () => {
  const sdb = new SimpleDB();
  const left = sdb
    .newTable("left")
    .loadArray([{ lat: 1, lon: 2 }])
    .createPoints("lat", "lon", "geom");
  const right = sdb
    .newTable("cities")
    .loadArray([{ x: 2, y: 1 }])
    .createPoints("y", "x", "GEOM");
  const result = left.joinGeo(right, "intersect");
  expect(await result.getColumns()).toStrictEqual(["lat", "lon", "geom", "x", "y", "GEOMCities"]);
  await sdb.close();
});
