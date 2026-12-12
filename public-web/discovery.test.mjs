import test from "node:test";import assert from "node:assert/strict";
import {TOPICS,matchTopics,getTopic,selectResources} from "./discovery-core.js";
test("related topic matching is grounded in source text and unknown topics remain unknown",()=>{assert.equal(matchTopics("TCP packets and networking")[0].id,"internet");assert.equal(matchTopics("मुझे गणित सीखना है")[0].id,"math");assert.equal(matchTopics("पौधा और कोशिका")[0].id,"science");assert.deepEqual(matchTopics("unmatched idea"),[]);assert.deepEqual(matchTopics(""),[]);});
test("curated original sources use HTTPS and levels change ordering",()=>{assert.equal(TOPICS.length,14);for(const t of TOPICS){assert.ok(t.lesson.en&&t.lesson.hi&&t.question.en&&t.answer.hi);for(const r of t.resources)assert.equal(new URL(r[3]).protocol,"https:")}assert.equal(selectResources(getTopic("math"),"deeper")[0][0],"Book");assert.equal(selectResources(getTopic("math"),"beginner")[0][0],"Practice & video");});

test("multiword topics match complete words and tolerate separators",()=>{
 const topics=[{id:"phrase",keys:["machine learning"]}];
 for(const value of ["machine learning","Machine  learning","machine-learning","machine, learning"])
   assert.deepEqual(matchTopics(value,topics).map(x=>x.id),["phrase"],value);
 for(const value of ["machines learning","machine learnings","supermachine learning"])
   assert.deepEqual(matchTopics(value,topics),[],value);
});

test("extension and web phrase matching remain consistent",async()=>{
 const extension=await import("../companion/discovery-core.js");
 for (const text of ["machine-learning","supermachine learning","artificial intelligence","कृषि खेती","TCP packets"]) {
   assert.deepEqual(extension.matchTopics(text).map(t=>t.id), matchTopics(text).map(t=>t.id));
 }
});
