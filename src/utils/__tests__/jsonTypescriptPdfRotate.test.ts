import { describe, expect, it } from 'vitest';
import { jsonToTypescript, toPascalCase } from '../jsonToTypescript';
import { normalizeRotation, readPdfRotations, rotatePdf } from '../pdfRotateUtils';

describe('jsonToTypescript', () => {
  it('generates nested interfaces with unions, null and merged array shapes', () => {
    const out = jsonToTypescript(
      {
        id: 42,
        email: null,
        tags: ['a'],
        address: { city: 'London' },
        orders: [{ total: 1, paid: true }, { total: 2, paid: false, note: 'gift' }],
      },
      { rootName: 'User' }
    );
    expect(out).toContain('export interface User {');
    expect(out).toContain('email: null;');
    expect(out).toContain('tags: string[];');
    expect(out).toContain('address: UserAddress;');
    expect(out).toContain('export interface UserAddress {');
    expect(out).toContain('orders: UserOrder[];');
    expect(out).toContain('note?: string;');
  });

  it('handles root arrays, empty arrays, odd keys and options', () => {
    const out = jsonToTypescript([{ 'first-name': 'Ada', scores: [] }], {
      rootName: 'people list',
      exportInterfaces: false,
      readonlyProps: true,
    });
    expect(out).toContain('type PeopleList = PeopleListItem[];');
    expect(out).toContain('interface PeopleListItem {');
    expect(out).toContain('readonly "first-name": string;');
    expect(out).toContain('scores: unknown[];');
    expect(toPascalCase('123abc')).toBe('Root123abc');
  });

  it('unions mixed primitive array items', () => {
    expect(jsonToTypescript({ v: [1, 'two', null] })).toContain('v: (number | string | null)[];');
  });
});

describe('rotatePdf', () => {
  it('normalizes angles', () => {
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(-90)).toBe(270);
  });

  it('rotates selected pages only, added to existing rotation', async () => {
    const { PDFDocument, degrees } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const second = doc.addPage([200, 200]);
    second.setRotation(degrees(90));
    const bytes = await doc.save();
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

    const rotated = await rotatePdf(buf, 90, [1]);
    const rotBuf = rotated.buffer.slice(
      rotated.byteOffset,
      rotated.byteOffset + rotated.byteLength
    ) as ArrayBuffer;
    expect(await readPdfRotations(rotBuf)).toEqual([0, 180]);

    const all = await rotatePdf(buf, 270);
    const allBuf = all.buffer.slice(all.byteOffset, all.byteOffset + all.byteLength) as ArrayBuffer;
    expect(await readPdfRotations(allBuf)).toEqual([270, 0]);
  });

  it('rejects corrupt input and out-of-range pages', async () => {
    const junk = new TextEncoder().encode('not a pdf').buffer as ArrayBuffer;
    await expect(rotatePdf(junk, 90)).rejects.toThrow();
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const bytes = await doc.save();
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    await expect(rotatePdf(buf, 90, [5])).rejects.toThrow(/does not exist/);
  });
});
