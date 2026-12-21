import { crc32 } from "node:zlib";

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

const UTF8_NAMES = 0x0800;
const DOS_EPOCH_DATE = 0x21;
const VERSION = 20;

const record = (fields: [size: 2 | 4, value: number][]) => {
  const buffer = Buffer.alloc(fields.reduce((total, [size]) => total + size, 0));
  fields.reduce(
    (offset, [size, value]) =>
      size === 2 ? buffer.writeUInt16LE(value, offset) : buffer.writeUInt32LE(value, offset),
    0,
  );
  return buffer;
};

/** Stores entries uncompressed: images are already compressed. */
export const createZip = (entries: ZipEntry[]) => {
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const fileName = Buffer.from(name);
    const shared: [2 | 4, number][] = [
      [2, VERSION],
      [2, UTF8_NAMES],
      [2, 0],
      [2, 0],
      [2, DOS_EPOCH_DATE],
      [4, crc32(data)],
      [4, data.length],
      [4, data.length],
      [2, fileName.length],
      [2, 0],
    ];
    const header = record([[4, 0x04034b50], ...shared]);

    directory.push(
      record([[4, 0x02014b50], [2, VERSION], ...shared, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]),
      fileName,
    );
    files.push(header, fileName, data);
    offset += header.length + fileName.length + data.length;
  }

  const end = record([
    [4, 0x06054b50],
    [2, 0],
    [2, 0],
    [2, entries.length],
    [2, entries.length],
    [4, directory.reduce((total, part) => total + part.length, 0)],
    [4, offset],
    [2, 0],
  ]);

  return new Uint8Array(Buffer.concat([...files, ...directory, end]));
};
