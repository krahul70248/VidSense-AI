import test from "node:test";
import assert from "node:assert/strict";
import {makeCard,validCards,filterCards} from "./study-core.js";
import * as companion from "../companion/study-core.js";
for(const core of [{makeCard,validCards,filterCards},companion]){
 test("study backups reject duplicate IDs and malformed dates/fields",()=>{
  const card=core.makeCard("What is TCP?","Reliable delivery","Networking",1000,"test");
  assert.deepEqual(core.validCards([card,{...card,question:"duplicate"}]),[card]);
  for(const patch of [{id:" "},{question:" "},{answer:""},{due:9e15},{due:-1},{reviews:Number.MAX_SAFE_INTEGER}]){
    assert.equal(core.validCards([{...card,...patch}]).length,0);
  }
 });
 test("study search supports case and composed Unicode",()=>{
  const cards=[core.makeCard("TCP","bytes","Network",1000,"one"),core.makeCard("नमस्ते","café","Hindi",1000,"two")];
  assert.equal(core.filterCards(cards,"tcp")[0].id,"one");
  assert.equal(core.filterCards(cards,"cafe\u0301")[0].id,"two");
  assert.equal(core.filterCards(cards,"नमस्ते")[0].id,"two");
  assert.equal(core.filterCards(cards,"absent").length,0);
 });
}
