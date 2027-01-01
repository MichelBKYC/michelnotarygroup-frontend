import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {editor,script,css} from '../workers/admin/editor.mjs';
import {readFileSync} from 'node:fs';
const initial=JSON.parse(readFileSync(new URL('../content/initial-catalog.json',import.meta.url)));
let draft=structuredClone(initial),prod=structuredClone(initial),staged=null,etag=null,st=null,pt=null;
const checksum=c=>JSON.stringify(c);
const browser=await chromium.launch({headless:true});
try{
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
await page.route('https://admin.test/**',async route=>{const req=route.request(),p=new URL(req.url()).pathname;const send=(data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
if(p==='/')return route.fulfill({contentType:'text/html',body:editor});if(p==='/editor.js')return route.fulfill({contentType:'text/javascript',body:script});if(p==='/editor.css')return route.fulfill({contentType:'text/css',body:css});
if(p==='/api/draft'){if(req.method()==='PUT'){draft=req.postDataJSON().catalog;etag='draft1';return send({etag})}return send({catalog:draft,etag,checksum:checksum(draft)})}
if(p==='/api/release/status')return send({production:{catalog:prod,etag:pt,checksum:checksum(prod)},staging:{catalog:staged,etag:st,checksum:staged?checksum(staged):null,revision:st},publishingEnabled:true});
if(p==='/api/release/history')return send({history:[]});
if(p==='/api/release/stage'){assert.equal(req.postDataJSON().sourceEtag,etag);staged=structuredClone(draft);st='stage1';return send({})}
if(p==='/api/release/publish'){assert.equal(req.postDataJSON().checksum,checksum(staged));prod=structuredClone(staged);pt='prod1';return send({})}
return send({},404)});
await page.goto('https://admin.test/');await page.waitForFunction(()=>document.querySelector('#pending-link').textContent==='0 changes pending');
await page.locator('[data-field=priceCents]').fill('47');await page.waitForFunction(()=>document.querySelector('#pending-link').textContent==='1 changes pending');
await page.locator('#pending-link').click();assert.ok(await page.locator('#change-summary').evaluate(e=>e.classList.contains('spotlight')));
await page.locator('#changes button').click();assert.ok(await page.locator('[data-field=priceCents]').evaluate(e=>e.classList.contains('spotlight')));
await page.locator('#quick-save').click();await page.waitForFunction(()=>document.querySelector('#current-state').textContent==='Draft saved');
await page.locator('#quick-publish').click();await page.waitForFunction(()=>document.querySelector('#pending-link').textContent==='0 changes pending');assert.equal(prod.services[0].priceCents,4700);assert.deepEqual(errors,[]);
console.log('Browser navigation, change detection, save and confirmed publish passed with mocked APIs');
}finally{await browser.close()}
