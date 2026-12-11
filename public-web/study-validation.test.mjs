import test from "node:test";
import assert from "node:assert/strict";
import * as web from "./study-core.js";
import * as companion from "../companion/study-core.js";

for(const [name,core] of [["public web",web],["extension",companion]]) {
 test(name+": reject invalid cards and preserve valid multilingual content",()=>{
   const good=core.makeCard("क्यों?","उत्तर","स्रोत",1000,"valid");
   const invalid=[
      {...good,id:""}, {...good,id:"blank-question",question:"   "},
      {...good,id:"blank-answer",answer:"\n"},
      {...good,id:"invalid-date",due:9e15},
      {...good,id:"invalid-reviews",reviews:Number.MAX_SAFE_INTEGER+1}
   ];
   assert.deepEqual(core.validCards([good,...invalid]),[good]);
 });
 test(name+": duplicate IDs cannot grade multiple cards",()=>{
   const good=core.makeCard("A","B","",1000,"same");
   assert.deepEqual(core.validCards([good,{...good,question:"another"}]),[good]);
 });
 test(name+": review counter remains a safe integer",()=>{
   const card={...core.makeCard("A","B","",1000,"id"),reviews:Number.MAX_SAFE_INTEGER};
   assert.equal(core.grade(card,true,1000).reviews,Number.MAX_SAFE_INTEGER);
 });
}
