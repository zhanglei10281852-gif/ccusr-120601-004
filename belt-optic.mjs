import { createServer } from 'node:net';
import { crc32 } from 'node:zlib';

const [role,port='0']=process.argv.slice(2);
if(!['light-A','light-B'].includes(role))throw new Error('需要独立照明盒');
let epoch=1;
const server=createServer(sock=>{
  let input=Buffer.alloc(0);
  sock.on('data',chunk=>{
    input=Buffer.concat([input,chunk]);if(input.length<14)return;
    if(input.readUInt16BE(0)!==0xe0bc){sock.end();return;}
    const action=input[2],step=input.readUInt16BE(6),depth=input.readUInt16BE(8);
    if(action===2)epoch+=1;
    if(![1,2].includes(action)||step<10||step>125||depth>250){sock.end();return;}
    const bytes=Buffer.alloc(39);
    bytes.writeUInt16BE(0xbce0);bytes[2]=role==='light-A'?1:2;
    bytes[3]=epoch;bytes.writeUInt16BE(input.readUInt16BE(4),4);bytes.writeUInt16BE(step,6);
    bytes.writeUInt32BE(Math.floor(performance.now()),8);
    bytes.writeUInt16BE(input.readUInt16BE(10),12);bytes.writeUInt16BE(input.readUInt16BE(12),14);
    for(let i=0;i<6;i++){
      bytes.writeUInt16BE(Math.round(depth*(role==='light-A'?.89:.73)*(1+i/31)),16+i*3);
      bytes[18+i*3]=i===2&&depth>88?1:0;
    }
    bytes[34]=action;
    bytes.writeUInt32BE(crc32(bytes.subarray(0,35)),35);
    sock.end(bytes);
  });
});
server.listen(Number(port),'127.0.0.1',()=>console.log(server.address().port));
