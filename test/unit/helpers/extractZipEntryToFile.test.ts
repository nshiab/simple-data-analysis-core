import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { crc32, deflateRawSync } from "node:zlib";
import { expect, test } from "vite-plus/test";
import extractZipEntryToFile from "../../../src/helpers/extractZipEntryToFile.ts";

const name = "data.csv";
// Cross several file and inflater chunk boundaries, including a short final chunk.
const content = Buffer.from("2021,Québec,123\n".repeat(20_000) + "2022,Ontario,456\n");

test.each([0, 8])("extracts a multi-chunk entry with compression method %i", async (method) => {
  const { archive } = createZip(method);
  const output = `output-${method}.csv`;
  await writeFile("data.zip", archive);
  await extractZipEntryToFile("data.zip", name, output);
  expect((await readFile(output)).equals(content)).toBe(true);
});

test.each([
  { offset: 16, message: "failed its CRC check" },
  { offset: 24, message: "has an invalid size" },
])("removes the output if the entry $message", async ({ offset, message }) => {
  const { archive, centralOffset } = createZip(8);
  archive[centralOffset + offset] ^= 1;
  await writeFile("data.zip", archive);

  await expect(extractZipEntryToFile("data.zip", name, "partial.csv")).rejects.toThrow(
    `ZIP entry ${name} ${message}.`,
  );
  expect(existsSync("partial.csv")).toBe(false);
});

function createZip(method: number) {
  const data = method === 8 ? deflateRawSync(content) : content;
  const local = Buffer.alloc(30 + name.length);
  local.writeUInt32LE(0x0403_4b50);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(method, 8);
  local.writeUInt32LE(crc32(content), 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.write(name, 30);

  const centralOffset = local.length + data.length;
  const central = Buffer.alloc(46 + name.length);
  central.writeUInt32LE(0x0201_4b50);
  central.writeUInt16LE(20, 4);
  // Both headers store the same fields from version needed through extra field length.
  local.copy(central, 6, 4, 30);
  central.write(name, 46);

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x0605_4b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(centralOffset, 16);

  return { archive: Buffer.concat([local, data, central, end]), centralOffset };
}
