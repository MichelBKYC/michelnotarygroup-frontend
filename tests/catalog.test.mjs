import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCatalog,visibleServices} from '../shared/catalog.mjs';
const seed=()=>JSON.parse(readFileSync(new URL('../content/initial-catalog.json',import.meta.url),'utf8'));
test('existing catalog validates and preserves eight prices',()=>{assert.deepEqual(visibleServices(seed()).map(s=>s.priceCents),[4500,6500,4500,8500,7500,4500,4500,4500]);});
for(const [name,mutate] of [['negative price',c=>c.services[0].priceCents=-1],['fractional price',c=>c.services[0].priceCents=1.5],['duplicate ID',c=>c.services[1].id=c.services[0].id],['legal advice',c=>c.services[0].name='Legal advice'],['unexpected field',c=>c.services[0].secret='x'],['invalid image',c=>c.services[0].imageKey='https://example.com']]) test(name,()=>{const c=seed();mutate(c);assert.throws(()=>validateCatalog(c));});
test('disabled services excluded',()=>{const c=seed();c.services[0].enabled=false;assert.equal(visibleServices(c).length,7);});
