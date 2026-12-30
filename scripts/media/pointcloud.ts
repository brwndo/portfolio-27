/**
 * Turns a colored point-cloud PLY (ASCII, with normals) into a Meshopt-compressed GLB.
 *
 *   pnpm media:pointcloud <in.ply> <out.glb> [yawDegrees]
 *
 * The scan is turned by yaw so its front faces +z, with the floor at y = 0.
 * COLOR_0 holds the scan's sRGB bytes unchanged; the hero shader outputs them as is.
 */
import {readFile, stat, writeFile} from 'node:fs/promises';
import {Document, NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {meshopt} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';

const [input, output, yawArg = '0'] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: pnpm media:pointcloud <in.ply> <out.glb> [yawDegrees]');
  process.exit(1);
}

const lines = (await readFile(input, 'latin1')).split(/\r?\n/);
const end = lines.indexOf('end_header');
const header = lines.slice(0, end);
if (!header.includes('format ascii 1.0')) throw new Error('Only ASCII PLY files are supported.');
const start = header.findIndex((l) => l.startsWith('element vertex'));
if (start < 0 || header.findIndex((l) => l.startsWith('element ')) !== start) throw new Error('Vertices must come first in the PLY file.');
const count = Number(header[start].split(' ')[2]);
const props: string[] = [];
for (let i = start + 1; header[i]?.startsWith('property'); i++) props.push(header[i].split(' ').at(-1)!);
const col = Object.fromEntries(['x', 'y', 'z', 'red', 'green', 'blue'].map((k) => {
  const i = props.indexOf(k);
  if (i < 0) throw new Error(`Missing property ${k}`);
  return [k, i];
}));

// Optional: alpha is 0 for background points and 128-255 for the figure, larger where its points are further apart.
const alpha = props.indexOf('alpha');

const yaw = (Number(yawArg) * Math.PI) / 180;
const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
const points = lines.slice(end + 1, end + 1 + count).map((line) => {
  const v = line.trim().split(/\s+/).map(Number);
  const [x, y, z] = [v[col.x], v[col.y], v[col.z]];
  return {p: [x * cos + z * sin, y, z * cos - x * sin], c: [v[col.red], v[col.green], v[col.blue], alpha < 0 ? 255 : v[alpha]]};
}).filter(({p}) => p.every(Number.isFinite));

const percentile = (axis: number, q: number) => points.map(({p}) => p[axis]).sort((a, b) => a - b)[Math.floor(q * (points.length - 1))];
const floor = percentile(1, 0.02);
const midX = (percentile(0, 0.01) + percentile(0, 0.99)) / 2;
const midZ = (percentile(2, 0.01) + percentile(2, 0.99)) / 2;
for (const {p} of points) {
  p[0] -= midX;
  p[1] -= floor;
  p[2] -= midZ;
}

// Neighbors in space end up neighbors in the file, which is what makes it compress.
const min = [0, 1, 2].map((a) => Math.min(...[percentile(a, 0)]));
const size = Math.max(...[0, 1, 2].map((a) => percentile(a, 1) - min[a]));
const morton = (p: number[]) => {
  const q = p.map((v, a) => Math.floor(((v - min[a]) / size) * 1023));
  let code = 0;
  for (let bit = 9; bit >= 0; bit--) for (const v of q) code = code * 2 + ((v >> bit) & 1);
  return code;
};
const sorted = points.map((pt) => ({...pt, m: morton(pt.p)})).sort((a, b) => a.m - b.m);

const doc = new Document();
const buffer = doc.createBuffer();
const position = doc.createAccessor().setType('VEC3').setArray(new Float32Array(sorted.flatMap(({p}) => p))).setBuffer(buffer);
const color = doc.createAccessor().setType('VEC4').setNormalized(true).setArray(new Uint8Array(sorted.flatMap(({c}) => c))).setBuffer(buffer);
const prim = doc.createPrimitive().setMode(0).setAttribute('POSITION', position).setAttribute('COLOR_0', color);
doc.createScene().addChild(doc.createNode('scan').setMesh(doc.createMesh('scan').addPrimitive(prim)));

await MeshoptEncoder.ready;
await doc.transform(meshopt({encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14}));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder': MeshoptEncoder});
await writeFile(output, await io.writeBinary(doc));

const kb = async (f: string) => Math.round((await stat(f)).size / 1024);
console.log(`${sorted.length} points, ${await kb(input)} KB -> ${await kb(output)} KB`);
for (const [a, name] of ['x', 'y', 'z'].entries()) console.log(name, [0, 0.01, 0.5, 0.99, 1].map((q) => percentile(a, q).toFixed(2)).join('  '));
