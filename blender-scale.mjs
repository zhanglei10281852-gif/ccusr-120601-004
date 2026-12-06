import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const port = Number(process.argv[2] || 0);
const state = { valve:'B12', boot:7, source_deci_kg:260, exits:{B12:0,B18:0}, cycles:[] };
const server = createServer(async (req,res) => {
  let view;
  try {
    if (req.method === 'GET' && req.url === '/bins') view = state;
    else if (req.method === 'POST' && req.url === '/valve-turn') {
      const chunks=[];
      for await (const part of req) chunks.push(part);
      const turn = JSON.parse(Buffer.concat(chunks));
      if (!['B12','B18'].includes(turn.destination) || turn.boot !== state.boot) res.statusCode = 409;
      else {
        state.valve = turn.destination;
        view = { boot:state.boot, applied:state.valve, witness:randomUUID() };
      }
    } else if (req.method === 'POST' && req.url === '/actual-release') {
      const chunks=[];
      for await (const part of req) chunks.push(part);
      const release = JSON.parse(Buffer.concat(chunks));
      const { deka, container, travel, boot } = release;
      if (!Number.isInteger(deka) || deka<=0 || deka>state.source_deci_kg || typeof container !== 'string' ||
          !['single-drop','wash-slag'].includes(travel) || boot !== state.boot) res.statusCode = 409;
      else {
        const qty = travel === 'wash-slag' ? Math.max(deka-1,0) : deka;
        state.source_deci_kg -= deka;
        state.exits[state.valve] += qty;
        view={destination:state.valve,container,count_deci_kg:[qty,qty+1],boot,actual_at:Date.now(),
              residue_deci_kg:deka-qty};
        state.cycles.push(view);
      }
    } else res.statusCode=404;
  } catch { res.statusCode=422; }
  res.setHeader('content-type','application/json');
  res.end(JSON.stringify(view??{}));
});
server.listen(port,'127.0.0.1',()=>console.log(server.address().port));
