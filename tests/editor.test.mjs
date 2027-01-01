import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {editor,script} from '../workers/admin/editor.mjs';
test('admin editor module and browser script parse',()=>{assert.doesNotThrow(()=>new Script(script));for(const id of ['editor','save','services','service-list','search','count','stage','publish','history','status','release-status','add'])assert.ok(editor.includes('id="'+id+'"'),id);assert.ok(script.includes('renderList();save.disabled=saving'));});
