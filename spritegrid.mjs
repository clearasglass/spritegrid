#!/usr/bin/env node
import { once } from 'node:events';
import { parseArgs } from 'node:util';

const usage = 'node spritegrid.mjs --image WxH --cell WxH [--margin PX] [--gap PX] [--count N]';

function integer(value, name, min) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(n) || n < min) {
    throw new Error(`--${name} requires an integer >= ${min} within the safe integer range`);
  }
  return n;
}

function size(value, name) {
  const match = /^(\d+)x(\d+)$/i.exec(value);
  if (!match) throw new Error(`--${name} requires WIDTHxHEIGHT in pixels`);
  return [integer(match[1], name, 1), integer(match[2], name, 1)];
}

function grid(args) {
  const [w, h] = size(args.image, 'image');
  const [width, height] = size(args.cell, 'cell');
  const margin = integer(args.margin, 'margin', 0);
  const gap = integer(args.gap, 'gap', 0);
  const fit = (span, cell) => 1 + Math.floor((span - 2 * margin - cell) / (cell + gap));
  const columns = fit(w, width);
  const rows = fit(h, height);
  if (columns < 1 || rows < 1) throw new Error('no complete cell fits inside the margins');
  const capacity = rows * columns;
  const count = args.count === undefined ? capacity : integer(args.count, 'count', 1);
  if (!Number.isSafeInteger(count)) throw new Error('grid too large, specify --count');
  if (count > capacity) throw new Error(`--count exceeds grid capacity (${capacity})`);
  return { w, h, width, height, gap, margin, columns, rows, count };
}

async function writeAtlas({ w, h, width, height, gap, margin, columns, rows, count }) {
  const out = process.stdout;
  out.write(`{\n  "image": {"width":${w},"height":${h}},\n  "columns": ${columns}, "rows": ${rows},\n  "frames": [\n`);
  for (let index = 0; index < count; index++) {
    const x = margin + (index % columns) * (width + gap);
    const y = margin + Math.floor(index / columns) * (height + gap);
    const frame = JSON.stringify({ index, x, y, width, height });
    if (!out.write((index ? ',\n    ' : '    ') + frame)) await once(out, 'drain');
  }
  out.write('\n  ]\n}\n');
}

try {
  const { values } = parseArgs({ options: {
    image: { type: 'string' }, cell: { type: 'string' }, count: { type: 'string' },
    margin: { type: 'string', default: '0' }, gap: { type: 'string', default: '0' },
    help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) console.log(usage);
  else await writeAtlas(grid(values));
} catch (error) {
  console.error(`spritegrid: ${error.message}\n${usage}`);
  process.exitCode = 1;
}
