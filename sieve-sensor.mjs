import { createSocket } from 'node:dgram';
import { crc32 } from 'node:zlib';

const [line, port='0']=process.argv.slice(2);
if(!['main','lab'].includes(line))throw new Error('需要独立筛线');
let revision=line==='main'?19:28;
let route=1;
const socket=createSocket('udp4');
socket.on('message',(msg,from)=>{
  if(msg.length!==12||msg.readUInt16LE(0)!==0xec72)return;
  const op=msg[2], c=msg[3], seq=msg.readUInt16LE(4), kg=msg.readUInt16LE(6), humidity=msg.readUInt16LE(8);
  if(op===2 && [1,2,3].includes(c)){route=c;revision+=1;}
  else if(op!==1||kg>600||humidity>180)return;
  const response=Buffer.alloc(30);
  response.writeUInt16LE(0x72ec);
  response[2]=revision;response[3]=route;
  response.writeUInt16LE(seq,4);
  response.writeUInt16LE(line==='main'?2:4,6);
  response.writeUInt32LE(Math.floor(performance.now()),8);
  response.writeUInt16LE(kg,12);
  response.writeUInt16LE(Math.round(kg*(route===1?.011:.024)),14);
  response.writeUInt16LE(Math.round(humidity*(route===3?.73:.94)),16);
  response.writeUInt16LE(Math.round(kg*(route===1?.56:.68)),18);
  response.writeUInt16LE(kg?Math.round(kg/12+route):0,20);
  response.writeUInt16LE(kg?Math.round(kg/10+route):0,22);
  response.writeUInt16LE(msg.readUInt16LE(10),24);
  response.writeUInt32LE(crc32(response.subarray(0,26)),26);
  socket.send(response,from.port,from.address);
});
socket.bind(Number(port),'127.0.0.1',()=>console.log(socket.address().port));
