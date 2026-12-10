import test from "node:test";import assert from "node:assert/strict";
import {TOPICS,matchTopics,getTopic,selectResources} from "./discovery-core.js";
test("related topic matching is grounded in source text and unknown topics remain unknown",()=>{assert.equal(matchTopics("TCP packets and networking")[0].id,"internet");assert.equal(matchTopics("मुझे गणित सीखना है")[0].id,"math");assert.equal(matchTopics("पौधा और कोशिका")[0].id,"science");assert.deepEqual(matchTopics("unmatched idea"),[]);assert.deepEqual(matchTopics(""),[]);});
test("curated original sources use HTTPS and levels change ordering",()=>{assert.equal(TOPICS.length,14);for(const t of TOPICS){assert.ok(t.lesson.en&&t.lesson.hi&&t.question.en&&t.answer.hi);for(const r of t.resources)assert.equal(new URL(r[3]).protocol,"https:")}assert.equal(selectResources(getTopic("math"),"deeper")[0][0],"Book");assert.equal(selectResources(getTopic("math"),"beginner")[0][0],"Practice & video");});

import {DAILY_PROJECTS,localDay,dailyHistory,planDaily} from "./discovery-core.js";
import {PERSONAS} from "./knowledge-core.js";
test("daily plan is stable, interest-specific and rotates completed topics",()=>{
 const day=localDay(new Date(2026,11,10,23,59));
 assert.equal(day,"2026-12-10");
 for(const [interest,eligible] of Object.entries(PERSONAS)){
  const plan=planDaily({day,interest,eligible});
  assert.ok(!eligible||eligible.includes(plan.topic));
  if(eligible)assert.equal(plan.topic,eligible[0]);
  const completed={...plan,complete:true};
  assert.deepEqual(planDaily({day,interest,eligible,history:[plan,completed]}),completed);
  const next=planDaily({day:"2026-12-11",interest,eligible,history:[completed]});
  assert.notEqual(next.topic,plan.topic);assert.equal(next.complete,false);
 }
});
test("daily plans validate saved data and have practical bilingual projects",()=>{
 assert.deepEqual(dailyHistory([{day:"wrong",topic:"ai",interest:"all",complete:true},{day:"2026-12-10",topic:"missing",interest:"all"}]),[]);
 for(const t of TOPICS){assert.equal(DAILY_PROJECTS[t.id].length,2);assert.ok(DAILY_PROJECTS[t.id].every(Boolean))}
});
