import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createApi} from './api.js';
import {FileRepository} from './storage/file-repository.js';
import {MongoRepository} from './storage/mongo-repository.js';
const dirname=path.dirname(fileURLToPath(import.meta.url));
const frontend=path.resolve(dirname,'../../frontend');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json; charset=utf-8'};
function send(res,status,data) {
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}
function headers(res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
}
export async function createServer(options={}) {
  const repo=options.repo || await (process.env.DB_DRIVER==='mongo' ? new MongoRepository(): new FileRepository()).init();
  const handleApi=createApi(repo);
  const server=http.createServer(async(req,res)=>{
    headers(res);
    try{
      const url=new URL(req.url||'/',`http://${req.headers.host || 'localhost'}`);
      let requestPath;
      try {requestPath=decodeURIComponent(url.pathname);}catch{throw Object.assign(new Error('Invalid URL'),{status:400});}
      if(requestPath.startsWith('/api/')) {
        const answer=await handleApi(req,requestPath);
        return send(res,answer.status,answer.data);
      }
      if(!['GET','HEAD'].includes(req.method||'GET'))return send(res,405,{error:'Method not allowed'});
      const isAsset=requestPath.startsWith('/assets/') || /^\/(styles\.css|app\.js|favicon\.svg)$/.test(requestPath);
      const requested=isAsset ? path.resolve(frontend,'.'+requestPath):path.join(frontend,'index.html');
      if(!requested.startsWith(frontend+path.sep) || requestPath.includes('\\'))return send(res,400,{error:'Invalid path'});
      let content;
      try {content=await fs.readFile(requested);}catch(error){if(error.code==='ENOENT')return send(res,404,{error:'File not found'});throw error;}
      const ext=path.extname(requested);
      res.setHeader('Content-Type',mime[ext]||'application/octet-stream');
      res.setHeader('Cache-Control',isAsset?'public, max-age=300':'no-store');
      res.statusCode=200;
      return res.end(req.method==='HEAD'?undefined:content);
    }catch(error){
      const status=Number.isInteger(error.status)&&error.status>=400&&error.status<600?error.status:500;
      if(status===500)console.error('[server]',error);
      if(!res.writableEnded)send(res,status,{error:status===500?'Internal server error':error.message});
    }
  });
  return {server,repo};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const port=Number(process.env.PORT||4100);
  const {server}=await createServer();
  server.listen(port,()=>console.log(`Interactive Workshop running: http://localhost:${port}`));
}
