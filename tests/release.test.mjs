import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {releaseRequest} from '../workers/admin/release.mjs';
const catalog=JSON.parse(await readFile(new URL('../content/initial-catalog.json',import.meta.url),'utf8'));
class Bucket{
 data=new Map();n=0;
 async get(k){const o=this.data.get(k);return o?{...o,json:async()=>JSON.parse(o.value)}:null}
 async put(k,value,options={}){const old=this.data.get(k),c=options.onlyIf;if(c?.etagDoesNotMatch==='*'&&old)return null;if(c?.etagMatches&&old?.etag!==c.etagMatches)return null;const o={value,etag:String(++this.n),customMetadata:options.customMetadata||{}};this.data.set(k,o);return o}
}
const checksum=async c=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(c)))).toString('hex');
const actor={sub:'test-actor'};
const req=(path,body,origin='https://admin.michelnotary.com')=>new Request('https://admin.michelnotary.com/api/release/'+path,body===undefined?{}:{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
test('stage, publish gate, publish, conflict, history and rollback',async()=>{
 const env={CATALOG_ADMIN:new Bucket(),CATALOG_STAGING:new Bucket(),CATALOG_PRODUCTION:new Bucket()};
 const d=await env.CATALOG_ADMIN.put('draft.json',JSON.stringify(catalog));const hash=await checksum(catalog);
 const body={sourceEtag:d.etag,checksum:hash,targetEtag:null};
 assert.equal((await releaseRequest(req('stage',body,'https://evil.example'),env,actor)).status,403);
 assert.equal((await releaseRequest(req('stage',body),env,actor)).status,200);
 assert.equal(await env.CATALOG_PRODUCTION.get('published.json'),null);
 const st=await env.CATALOG_STAGING.get('published.json');const pub={sourceEtag:st.etag,checksum:hash,targetEtag:null};
 assert.equal((await releaseRequest(req('publish',pub),env,actor)).status,403);
 env.ENABLE_PUBLISH='true';
 const first=await (await releaseRequest(req('publish',pub),env,actor)).json();assert.ok(first.revision);
 assert.equal((await releaseRequest(req('publish',pub),env,actor)).status,409);
 const changed=structuredClone(catalog);changed.services[0].priceCents+=100;
 const next=await env.CATALOG_ADMIN.put('draft.json',JSON.stringify(changed));const hash2=await checksum(changed);
 assert.equal((await releaseRequest(req('stage',{sourceEtag:next.etag,checksum:hash2,targetEtag:st.etag}),env,actor)).status,200);
 const st2=await env.CATALOG_STAGING.get('published.json');
 const second=await (await releaseRequest(req('publish',{sourceEtag:st2.etag,checksum:hash2,targetEtag:first.etag}),env,actor)).json();assert.ok(second.revision);
 const history=await (await releaseRequest(req('history'),env,actor)).json();assert.equal(history.history.length,3);assert.equal(history.history[2].operation,'baseline');
 const orphan=crypto.randomUUID();
 const orphanObj=await env.CATALOG_PRODUCTION.put('releases/'+orphan+'.json',JSON.stringify(catalog));
 assert.equal((await releaseRequest(req('rollback',{revision:orphan,sourceEtag:orphanObj.etag,checksum:hash,targetEtag:second.etag}),env,actor)).status,409);
 assert.equal((await env.CATALOG_PRODUCTION.get('published.json')).etag,second.etag);
 const old=history.history[2];assert.equal((await releaseRequest(req('rollback',{revision:old.revision,sourceEtag:old.etag,checksum:old.checksum,targetEtag:second.etag}),env,actor)).status,200);
 assert.deepEqual(await (await env.CATALOG_PRODUCTION.get('published.json')).json(),catalog);
});

test('first publication of changed catalog can restore original baseline',async()=>{const env={CATALOG_ADMIN:new Bucket(),CATALOG_STAGING:new Bucket(),CATALOG_PRODUCTION:new Bucket(),ENABLE_PUBLISH:'true'};const changed=structuredClone(catalog);changed.services[0].priceCents+=200;const st=await env.CATALOG_STAGING.put('published.json',JSON.stringify(changed));const response=await releaseRequest(req('publish',{sourceEtag:st.etag,checksum:await checksum(changed),targetEtag:null}),env,actor);assert.equal(response.status,200);const published=await response.json();const history=await (await releaseRequest(req('history'),env,actor)).json();assert.equal(history.history.length,2);const old=history.history[1];assert.equal(old.operation,'baseline');assert.equal((await releaseRequest(req('rollback',{revision:old.revision,sourceEtag:old.etag,checksum:old.checksum,targetEtag:published.etag}),env,actor)).status,200);assert.deepEqual(await (await env.CATALOG_PRODUCTION.get('published.json')).json(),catalog);});
