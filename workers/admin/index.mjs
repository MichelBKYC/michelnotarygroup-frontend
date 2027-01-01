import {releaseRequest} from './release.mjs';
import {editor,script,css} from './editor.mjs';
import {verifyAccess} from '../access.mjs';
import {validateCatalog} from '../../shared/catalog.mjs';
import initial from '../../content/initial-catalog.json';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"};
const json=(data,status=200)=>Response.json(data,{status,headers});
export default {async fetch(request,env){
 if(env.APP_ENV!=='admin'||new URL(request.url).hostname!=='admin.michelnotary.com') return json({error:'Unavailable'},403);
 let actor;try{actor=await verifyAccess(request,env)}catch{return json({error:'Unauthorized'},401)}
 const url=new URL(request.url);
 if(url.pathname.startsWith('/api/release/'))return releaseRequest(request,env,actor);
 if(request.method==='GET'&&url.pathname==='/')return new Response(editor,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
 if(request.method==='GET'&&url.pathname==='/editor.js')return new Response(script,{headers:{...headers,'Content-Type':'text/javascript; charset=utf-8'}});
 if(request.method==='GET'&&url.pathname==='/editor.css')return new Response(css,{headers:{...headers,'Content-Type':'text/css; charset=utf-8'}});
 if(request.method==='GET'&&url.pathname==='/api/draft'){
 const obj=await env.CATALOG_ADMIN.get('draft.json');
 const catalog=obj?validateCatalog(await obj.json()):validateCatalog(initial);
 return json({catalog,etag:obj?.etag??null,checksum:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(catalog))))).map(b=>b.toString(16).padStart(2,'0')).join('')});
 }
 if(request.method==='PUT'&&url.pathname==='/api/draft'){
 if(request.headers.get('Origin')!==url.origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Forbidden'},403);
 const reader=request.body?.getReader(); if(!reader)return json({error:'Missing body'},400);
 let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>262144){await reader.cancel();return json({error:'Too large'},413)}chunks.push(value)}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
 let catalog,etag;try{const body=JSON.parse(new TextDecoder().decode(bytes));catalog=validateCatalog(body.catalog);etag=body.etag;if(etag!==null&&typeof etag!=='string')throw Error()}catch{return json({error:'Invalid draft'},400)}
 const id=crypto.randomUUID();const revision={id,actor,createdAt:new Date().toISOString(),catalog};
 await env.CATALOG_ADMIN.put('revisions/'+id+'.json',JSON.stringify(revision),{onlyIf:{etagDoesNotMatch:'*'}});
 const saved=await env.CATALOG_ADMIN.put('draft.json',JSON.stringify(catalog),{onlyIf:etag===null?{etagDoesNotMatch:'*'}:{etagMatches:etag},customMetadata:{revision:id}});
 if(!saved)return json({error:'Draft changed; reload before saving'},409);
 return json({id,etag:saved.etag});
 }
 return json({error:'Not found'},404);
}};
