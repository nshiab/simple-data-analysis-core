import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should extract the lat and lon of points", async () => {
  const sdb = new SimpleDB();

  const table = sdb.newTable();
  table.loadGeoData("test/geodata/files/pointsInside.json");
  table.extractLatLon("geom", "lat", "lon");
  table.removeColumns("geom");

  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      name: "pointA",
      lat: 48.241182892559266,
      lon: -76.34553248992202,
    },
    { name: "pointB", lat: 50.15023361660323, lon: -73.18043031919933 },
    { name: "pointC", lat: 48.47150751404138, lon: -72.78960434234926 },
    { name: "pointD", lat: 47.43075362784262, lon: -72.2926406368759 },
  ]);

  await sdb.close();
});

test("extractLatLon() rejects duplicate coordinate names", async () => {
  const sdb = new SimpleDB();
  const table = sdb
    .newTable()
    .loadArray([{ lat: 1, lon: 2 }])
    .createPoints("lat", "lon", "geom");
  await expect(table.extractLatLon("geom", "value", "VALUE").run()).rejects.toThrow(
    'extractLatLon() output columns "value" and "VALUE" refer to the same column',
  );
  await sdb.close();
});
