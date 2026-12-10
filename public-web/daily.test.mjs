import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {GOALS,normalize,plan,localDay} from './daily-core.js';
test('beginner plan has three working local destinations per goal',()=>{for(const goal of Object.keys(GOALS)){const tasks=plan(goal,'2026-12-10');assert.equal(tasks.length,3);for(const x of tasks){assert.ok(existsSync(new URL(x.task[0].split('#')[0],import.meta.url)));assert.ok(x.task.slice(1).every(Boolean))}}});
test('corrupt data and duplicate progress are normalized',()=>{assert.deepEqual(normalize({goal:'constructor',done:[{},'oops']}),{goal:'explore',done:[]});assert.equal(normalize({goal:'language',done:['2026-12-10:language:0','2026-12-10:language:0']}).done.length,1)});
test('completion is scoped by day and goal',()=>{const done=['2026-12-10:explore:0'];assert.equal(plan('explore','2026-12-10',done)[0].complete,true);assert.equal(plan('explore','2026-12-11',done)[0].complete,false);assert.equal(plan('language','2026-12-10',done)[0].complete,false)});
test('local day and offline shell',()=>{assert.equal(localDay(new Date(2026,11,10,23,59)),'2026-12-10');const sw=readFileSync(new URL('offline.js',import.meta.url),'utf8');for(const f of ['daily.html','daily.js','daily.css','daily-core.js'])assert.ok(sw.includes('./'+f))});
