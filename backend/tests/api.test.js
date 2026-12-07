import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {FileRepository} from '../src/storage/file-repository.js';
import {createServer} from '../src/server.js';
let server,base,tmp;
let counter=0;
const call = async (endpoint,method='GET',data,token) => {
  const response=await fetch(base+endpoint,{method,headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},body:data?JSON.stringify(data):undefined});
  return {status:response.status,body:await response.json()};
};
test.before(async()=>{
  tmp=await mkdtemp(path.join(os.tmpdir(),'portfolio-test-'));
  const repo=await new FileRepository(path.join(tmp,'store.json')).init();
  ({server}=await createServer({repo}));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${server.address().port}`;
});
test.after(async()=>{await new Promise(resolve=>server.close(resolve));await rm(tmp,{recursive:true,force:true});});
test('health and seeded catalog',async()=>{
  const health=await call('/api/health');assert.equal(health.status,200);assert.equal(health.body.ok,true);
  const projects=await call('/api/projects');assert.equal(projects.body.length,3);
  const project=await call('/api/projects/glyphlab');assert.equal(project.body.title,'GlyphLab');
  const miss=await call('/api/projects/not-here');assert.equal(miss.status,404);
});
test('schema rejects invalid contact and persists valid contact',async()=>{
  const bad=await call('/api/contact','POST',{name:'A',email:'bad',message:'Hi'});assert.equal(bad.status,422);
  const good=await call('/api/contact','POST',{name:'Visitor',email:'visitor@example.com',message:'This design is interesting.'});assert.equal(good.status,201);assert.ok(good.body.id);
});
test('board access and CRUD are secured and persistent',async()=>{
  const create=await call('/api/boards','POST',{name:'My board'});
  assert.equal(create.status,201);assert.equal(create.body.token.length,64);
  const id=create.body.id,token=create.body.token;
  assert.equal((await call('/api/boards/'+id)).status,403);
  const task=await call(`/api/boards/${id}/tasks`,'POST',{title:'Build a hero',priority:'high'},token);
  assert.equal(task.status,201);assert.equal(task.body.status,'ideas');
  const updated=await call(`/api/boards/${id}/tasks/${task.body.id}`,'PATCH',{status:'done'},token);
  assert.equal(updated.status,200);assert.equal(updated.body.status,'done');
  const loaded=await call(`/api/boards/${id}`,'GET',undefined,token);
  assert.equal(loaded.body.tasks.length,1);assert.equal(loaded.body.tasks[0].status,'done');assert.equal(loaded.body.tokenHash,undefined);
  const deletion=await call(`/api/boards/${id}/tasks/${task.body.id}`,'DELETE',undefined,token);
  assert.equal(deletion.status,200);
  assert.equal((await call(`/api/boards/${id}`,'GET',undefined,token)).body.tasks.length,0);
});
test('admin messages are not public',async()=>{
  assert.equal((await call('/api/admin/messages')).status,403);
});
