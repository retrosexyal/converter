import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const code = ts.transpileModule(fs.readFileSync("lib/favicon.ts", "utf8"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const { packIco, faviconCanvas, ICO_SIZES } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);

// Check actual binary directory offsets and payloads, including single-size output.
for (const sizes of [[16], [32], [48], [...ICO_SIZES]]) {
  const images = sizes.map((size) => ({ size, bytes: Uint8Array.from({ length: size }, (_, index) => index) }));
  const buffer = packIco(images);
  const view = new DataView(buffer);
  assert.equal(view.getUint16(0, true), 0);
  assert.equal(view.getUint16(2, true), 1);
  assert.equal(view.getUint16(4, true), sizes.length);
  let end = 6 + sizes.length * 16;
  images.forEach(({ size, bytes }, index) => {
    const entry = 6 + index * 16;
    assert.equal(view.getUint8(entry), size);
    assert.equal(view.getUint8(entry + 1), size);
    assert.equal(view.getUint16(entry + 6, true), 32);
    assert.equal(view.getUint32(entry + 8, true), bytes.length);
    assert.equal(view.getUint32(entry + 12, true), end);
    assert.deepEqual(new Uint8Array(buffer, end, bytes.length), bytes);
    end += bytes.length;
  });
  assert.equal(end, buffer.byteLength);
}
assert.throws(() => packIco([]));
assert.throws(() => packIco([{ size: 16, bytes: new Uint8Array(1) }, { size: 16, bytes: new Uint8Array(1) }]));
assert.throws(() => packIco([{ size: 512, bytes: new Uint8Array(1) }]));

// Confirm proportional fitting, centering, minimum dimensions and background behavior.
let draw, fill;
globalThis.document = { createElement: () => ({ getContext: () => ({
  drawImage: (...args) => { draw = args.slice(1); },
  fillRect: (...args) => { fill = args; },
}) }) };
faviconCanvas({ width: 200, height: 100 }, 32);
assert.deepEqual(draw, [0, 8, 32, 16]);
assert.equal(fill, undefined);
faviconCanvas({ width: 100, height: 200 }, 48, "#ffffff");
assert.deepEqual(draw, [12, 0, 24, 48]);
assert.deepEqual(fill, [0, 0, 48, 48]);
faviconCanvas({ width: 10000, height: 1 }, 16);
assert.equal(draw[3], 1);
console.log("Favicon checks passed: ICO binary offsets, single/multiple sizes, invalid inputs, aspect ratio, centering and background.");
