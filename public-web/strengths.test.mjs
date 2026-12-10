import test from "node:test";
import assert from "node:assert/strict";
import {TRIALS,makeEntry,restoreEntries,interestSuggestions} from "./strength-core.js";
import {TOPICS} from "./discovery-core.js";
test("all activity routes have bilingual lessons and valid learning paths",()=>{assert.equal(TRIALS.length,8);for(const t of TRIALS){assert.ok(t.prompt.en&&t.prompt.hi&&TOPICS.some(x=>x.id===t.path))}});
test("reflection is user-selected and not an aptitude score",()=>{const e=makeEntry("logic",["again","fake"]," notes ",new Date("2026-12-10"));assert.deepEqual(e.signals,["again"]);assert.equal(e.note,"notes");assert.equal(interestSuggestions([e,e]).length,1);assert.equal(interestSuggestions([makeEntry("care",["learned"])]).length,0);assert.throws(()=>makeEntry("fake",[]))});
test("journal can restore bounded validated entries and discard corrupt input",()=>{const e=makeEntry("nature",["enjoyed"],"x".repeat(1000));assert.equal(e.note.length,600);assert.deepEqual(restoreEntries("bad"),[]);assert.deepEqual(restoreEntries(JSON.stringify([e,{id:"fake",date:"fake"}])),[e]);assert.equal(restoreEntries(JSON.stringify(Array(80).fill(e))).length,50)});
