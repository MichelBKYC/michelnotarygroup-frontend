import initial from '../../content/initial-catalog.json' with {type:'json'};
import {validateCatalog} from '../../shared/catalog.mjs';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const condition=etag=>etag===null?{etagDoesNotMatch:'*'}:{etagMatches:etag};
const digest=async catalog=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(catalog))))).map(b=>b.toString(16).padStart(2,'0')).join('');
async function current(bucket){const o=await bucket.get('published.json');return o?{etag:o.etag,checksum:await digest(validateCatalog(await o.json())),revision:o.customMetadata?.revision??null}:{etag:null,checksum:null,revision:null}}
export async function releaseRequest(request,env,actor){
 const path=new URL(request.url).pathname;
 try{
 if(request.method==='GET'&&path==='/api/release/history'){
 const history=[];let id=(await current(env.CATALOG_PRODUCTION)).revision;const seen=new Set();
 while(id&&history.length<100&&!seen.has(id)){seen.add(id);const obj=await env.CATALOG_PRODUCTION.get('releases/'+id+'.json');if(!obj)throw Error('Missing history');const m=obj.customMetadata;history.push({revision:id,etag:obj.etag,checksum:await digest(validateCatalog(await obj.json())),createdAt:m.createdAt,operation:m.operation,actor:m.actor});id=m.parent}
 return reply({history,truncated:!!id});
 }
 if(request.method==='GET'&&path==='/api/release/status'){
 const describe=async(bucket,fallback)=>{const o=await bucket.get('published.json');const catalog=o?validateCatalog(await o.json()):fallback;return {etag:o?.etag??null,checksum:catalog?await digest(catalog):null,revision:o?.customMetadata?.revision??null,createdAt:o?.customMetadata?.createdAt??null,catalog}};
 return reply({staging:await describe(env.CATALOG_STAGING,null),production:await describe(env.CATALOG_PRODUCTION,validateCatalog(initial)),publishingEnabled:env.ENABLE_PUBLISH==='true'});
 }
 if(request.method!=='POST'||request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Content-Type')!=='application/json')return reply({error:'Forbidden'},403);
 const reader=request.body?.getReader();if(!reader)return reply({error:'Missing body'},400);
 let raw='',size=0;const decoder=new TextDecoder();while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return reply({error:'Too large'},413)}raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode();
 let body;try{body=JSON.parse(raw)}catch{return reply({error:'Invalid body'},400)}
 const stage=path==='/api/release/stage',publish=path==='/api/release/publish',rollback=path==='/api/release/rollback';
 if(!stage&&!publish&&!rollback)return reply({error:'Not found'},404);
 if(!stage&&env.ENABLE_PUBLISH!=='true')return reply({error:'Publishing disabled'},403);
 const source=stage?await env.CATALOG_ADMIN.get('draft.json'):publish?await env.CATALOG_STAGING.get('published.json'):typeof body.revision==='string'&&/^[a-f0-9-]{36}$/.test(body.revision)?await env.CATALOG_PRODUCTION.get('releases/'+body.revision+'.json'):null;
 if(!source)return reply({error:'Source missing'},404);
 const catalog=validateCatalog(await source.json()),checksum=await digest(catalog);
 if(source.etag!==body.sourceEtag||checksum!==body.checksum)return reply({error:'Source changed'},409);
 const target=stage?env.CATALOG_STAGING:env.CATALOG_PRODUCTION;
 const previous=await current(target);
 if(previous.etag!==body.targetEtag)return reply({error:'Target changed'},409);
 if(rollback){
 let cursor=previous.revision;const seen=new Set();
 while(cursor&&cursor!==body.revision){
 if(seen.has(cursor)||seen.size>=10000)throw Error('Invalid history');
 seen.add(cursor);
 const ancestor=await target.get('releases/'+cursor+'.json');
 if(!ancestor)throw Error('Missing history');
 cursor=ancestor.customMetadata?.parent;
 }
 if(cursor!==body.revision)return reply({error:'Revision is not a committed release'},409);
 }
 let parent=previous.revision??'';
 if(publish&&previous.etag===null){
 const baseline=validateCatalog(initial),revision=crypto.randomUUID();
 const metadata={revision,checksum:await digest(baseline),actor:actor.sub,createdAt:new Date().toISOString(),operation:'baseline',parent:'',sourceRevision:''};
 const snapshot=await target.put('releases/'+revision+'.json',JSON.stringify(baseline),{onlyIf:{etagDoesNotMatch:'*'},customMetadata:metadata});
 if(!snapshot)throw Error('Baseline snapshot collision');
 parent=revision;
 }
 if(publish&&previous.etag!==null&&!parent)throw Error('Missing production history');
 const id=crypto.randomUUID(),metadata={revision:id,checksum,actor:actor.sub,createdAt:new Date().toISOString(),operation:stage?'stage':publish?'publish':'rollback',parent,sourceRevision:source.customMetadata?.revision??''};
 const snapshot=await target.put('releases/'+id+'.json',JSON.stringify(catalog),{onlyIf:{etagDoesNotMatch:'*'},customMetadata:metadata});
 if(!snapshot)throw Error('Snapshot collision');
 const saved=await target.put('published.json',JSON.stringify(catalog),{onlyIf:condition(previous.etag),customMetadata:metadata});
 if(!saved)return reply({error:'Target changed; snapshot is not a committed release'},409);
 return reply({revision:id,checksum,etag:saved.etag});
 }catch{return reply({error:'Release operation failed'},503)}
}
