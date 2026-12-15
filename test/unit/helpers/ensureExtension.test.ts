import { test, expect, vi } from "vite-plus/test";
import SimpleDB from "../../../src/class/SimpleDB.ts";
import { ensureExtension } from "../../../src/helpers/index.ts";

test("concurrent requests and queued spatial operations share setup per connection", async () => {
  const first = new SimpleDB();
  const second = new SimpleDB();
  try {
    const table = first
      .newTable()
      .loadArray([{ lat: 0, lon: 1 }])
      .createPoints("lat", "lon", "geom");
    await first.start();
    const run = vi.spyOn(first.connection, "run");
    await Promise.all([ensureExtension(first, "spatial"), ensureExtension(table, "spatial")]);
    await table.run();
    await ensureExtension(first, "spatial");
    expect(run.mock.calls.filter(([sql]) => sql.includes("LOAD spatial"))).toHaveLength(1);
    await ensureExtension(second, "spatial");
    for (const sdb of [first, second]) {
      expect(
        await sdb.customQuery("SELECT current_setting('geometry_always_xy') AS xy", {
          returnData: true,
        }),
      ).toEqual([{ xy: true }]);
    }
  } finally {
    await Promise.all([first.close(), second.close()]);
  }
});

test("a failed setup can be retried", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.start();
    const run = vi.spyOn(sdb.connection, "run").mockRejectedValueOnce(new Error("Setup failed"));
    await expect(ensureExtension(sdb, "vss")).rejects.toThrow("Setup failed");
    await ensureExtension(sdb, "vss");
    await ensureExtension(sdb.connection, "vss");
    expect(run).toHaveBeenCalledTimes(2);
  } finally {
    await sdb.close();
  }
});
