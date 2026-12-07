import {createHash, randomBytes, randomUUID, timingSafeEqual} from 'node:crypto';
import {validateBoardName, validateMessage, validateTask} from './validation.js';
const err = (message, status = 400) => Object.assign(new Error(message),{status});
const hash = token => createHash('sha256').update(token).digest('hex');
const scrubBoard = board => ({id:board.id,name:board.name,tasks:board.tasks,createdAt:board.createdAt,updatedAt:board.updatedAt});
const match = (actual, expected) => {
  const a=Buffer.from(actual||''), b=Buffer.from(expected||'');
  return a.length === b.length && timingSafeEqual(a,b);
};
const parseBody = async req => {
  if (!String(req.headers['content-type']||'').startsWith('application/json')) throw err('Content-Type must be application/json',415);
  let raw='', length=0;
  for await(const chunk of req) {length+=chunk.length;if(length>20*1024)throw err('Body too large',413);raw+=chunk.toString();}
  try {return JSON.parse(raw);} catch {throw err('Malformed JSON',400);}
};
const result = (status, data) => ({status,data});
export function createApi(repo) {
  const buckets = new Map();
  function limit(req, key, max, ms) {
    const ip = (req.socket.remoteAddress || 'unknown'); // ignore spoofable X-Forwarded-For
    const name = key+':'+ip, now=Date.now();
    if(buckets.size>5000) buckets.clear();
    const entry=buckets.get(name)||{until:now+ms,count:0};
    if(now>entry.until){entry.until=now+ms;entry.count=0;}
    entry.count+=1;buckets.set(name,entry);
    if(entry.count>max)throw err('Too many requests; try again later',429);
  }
  const secureBoard = async (id,req) => {
    if(!/^[0-9a-f-]{36}$/.test(id))throw err('Board not found',404);
    const board=await repo.getBoard(id);
    if(!board)throw err('Board not found',404);
    const token = String(req.headers.authorization||'').replace(/^Bearer /i,'');
    if(!/^[0-9a-f]{64}$/.test(token) || !match(hash(token),board.tokenHash))throw err('Invalid board access token',403);
    return board;
  };
  return async function api(req,path) {
    const method=req.method || 'GET';
    if(path==='/api/health'&&method==='GET')return result(200,{ok:true,storage:process.env.DB_DRIVER === 'mongo' ? 'mongodb':'file',timestamp:new Date().toISOString()});
    if(path==='/api/profile'&&method==='GET')return result(200,await repo.getProfile());
    if(path==='/api/projects'&&method==='GET')return result(200,await repo.listProjects());
    if(path==='/api/experiments'&&method==='GET')return result(200,await repo.listExperiments());
    let found=path.match(/^\/api\/projects\/([a-z0-9-]+)$/);
    if(found&&method==='GET'){const p=await repo.getProject(found[1]);if(!p)throw err('Project not found',404);return result(200,p);}
    found=path.match(/^\/api\/experiments\/([a-z0-9-]+)$/);
    if(found&&method==='GET'){const e=await repo.getExperiment(found[1]);if(!e)throw err('Experiment not found',404);return result(200,e);}
    if(path==='/api/contact'&&method==='POST'){
      limit(req,'contact',3,60*60*1000);
      const message=validateMessage(await parseBody(req));
      const saved=await repo.createMessage(message);
      return result(201,{ok:true,id:saved.id,createdAt:saved.createdAt,notice:'Message saved. Email notifications are not configured.'});
    }
    if(path==='/api/boards'&&method==='POST'){
      limit(req,'board',10,60*60*1000);
      const name=validateBoardName(await parseBody(req));
      const token=randomBytes(32).toString('hex');
      const board=await repo.createBoard({id:randomUUID(),name,tokenHash:hash(token)});
      return result(201,{...board,token});
    }
    found=path.match(/^\/api\/boards\/([0-9a-f-]{36})$/);
    if(found&&method==='GET'){const board=await secureBoard(found[1],req);return result(200,scrubBoard(board));}
    found=path.match(/^\/api\/boards\/([0-9a-f-]{36})\/tasks$/);
    if(found&&method==='POST'){
      limit(req,'task',120,60*60*1000);
      const board=await secureBoard(found[1],req);
      const input=validateTask(await parseBody(req));
      if(board.tasks.length>=500)throw err('Board is full',409);
      const created={...input,id:randomUUID(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      board.tasks.push(created);
      await repo.saveBoard(board);
      return result(201,created);
    }
    found=path.match(/^\/api\/boards\/([0-9a-f-]{36})\/tasks\/([0-9a-f-]{36})$/);
    if(found&&['PATCH','DELETE'].includes(method)){
      limit(req,'task',120,60*60*1000);
      const board=await secureBoard(found[1],req);
      const index=board.tasks.findIndex(t=>t.id===found[2]);
      if(index===-1)throw err('Task not found',404);
      if(method==='DELETE'){board.tasks.splice(index,1);await repo.saveBoard(board);return result(200,{deleted:true});}
      const update=validateTask(await parseBody(req),true);
      board.tasks[index]={...board.tasks[index],...update,updatedAt:new Date().toISOString()};
      await repo.saveBoard(board);
      return result(200,board.tasks[index]);
    }
    if(path==='/api/admin/messages'&&method==='GET'){
      const adminKey=process.env.ADMIN_API_KEY;
      if(!adminKey || adminKey.length<20 || !match(String(req.headers['x-admin-key']||''),adminKey)) throw err('Not authorized',403);
      return result(200,await repo.listMessages());
    }
    throw err('Endpoint not found',404);
  };
}
