import { createServer } from 'node:http';
import { appendFileSync, readFileSync } from 'node:fs';

const [site,port='0',file]=process.argv.slice(2);
if(!['dark','trial'].includes(site)||!file)throw new Error('需要实体仓组和本机回料簿');
let ledger=[];
try{ledger=readFileSync(file,'utf8').split('\n').filter(Boolean).map(JSON.parse);}
catch(e){if(e.code!=='ENOENT')throw e;}
const server=createServer(async(req,res)=>{
  let result;
  try{
    if(req.method==='GET'&&req.url==='/material')result=ledger.filter(row=>row.site===site);
    else if(req.method==='POST'&&req.url==='/material'){
      const pieces=[];for await(const b of req)pieces.push(b);
      const e=JSON.parse(Buffer.concat(pieces));
      if(typeof e.slot!=='string'||typeof e.bag!=='string'||typeof e.receipt!=='string'||
         !['physically-arrived','taken','returned'].includes(e.action)||
         !Array.isArray(e.scale_bounds_kg)||e.scale_bounds_kg.length!==2||!(e.scale_bounds_kg[1]>=e.scale_bounds_kg[0])||
         e.scale_bounds_kg[0]<0||!Number.isFinite(e.scale_bounds_kg[1]))throw new Error();
      const taken=ledger.filter(row=>row.site===site&&row.bag===e.bag&&row.slot===e.slot).at(-1);
      if((e.action==='taken'&&taken?.action!=='physically-arrived')||
         (e.action==='returned'&&taken?.action!=='taken')||
         (e.action==='physically-arrived'&&e.confirmed_dock!==site)){
        res.statusCode=409;
      }else{
        result={...e,site,received_ms:Date.now()};ledger.push(result);appendFileSync(file,JSON.stringify(result)+'\n');
      }
    }else res.statusCode=404;
  }catch{res.statusCode=422;}
  res.setHeader('content-type','application/json');res.end(JSON.stringify(result??{}));
});
server.listen(Number(port),'127.0.0.1',()=>console.log(server.address().port));
