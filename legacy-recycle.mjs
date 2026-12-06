import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crc32 } from 'node:zlib';

const [file,line]=process.argv.slice(2);
const bytes=readFileSync(file);
assert.equal(bytes.length%28,0);
const entries=[];
for(let offset=0;offset<bytes.length;offset+=28){
  const p=bytes.subarray(offset,offset+28);
  assert.equal(p.readUInt16LE(0),0x71c2);
  assert.equal(crc32(p.subarray(0,24)),p.readUInt32LE(24));
  if(p[2]!==Number(line))continue;
  const actual={site:p[2],version:p[3],batch:p.readUInt32LE(4),net_kg_deci:[p.readUInt16LE(8),p.readUInt16LE(10)],
                humidity_ppm:[p.readUInt16LE(12),p.readUInt16LE(14)],foreign_ppm:[p.readUInt16LE(16),p.readUInt16LE(18)],
                consumption_receipt:p.readUInt32LE(20)};
  assert.ok(actual.net_kg_deci[0]<=actual.net_kg_deci[1]&&actual.humidity_ppm[0]<=actual.humidity_ppm[1]);
  entries.push(actual);
}
assert.ok(entries.length);
console.log(JSON.stringify(entries));
