import test from "node:test";
import assert from "node:assert/strict";
import {researchUrl,normalizeResults,PERSONAS,EXPLORE_TOPICS,UPDATE_SOURCES} from "./knowledge-core.js";
import {matchTopics,TOPICS} from "./discovery-core.js";
test("personas and bilingual paths",()=>{for(const ids of Object.values(PERSONAS))if(ids)for(const id of ids)assert.ok(TOPICS.some(t=>t.id===id));for(const t of EXPLORE_TOPICS)assert.ok(t.lesson.hi&&t.lesson.en);assert.equal(matchTopics("quantum qubits")[0].id,"quantum");assert.equal(matchTopics("कृषि खेती")[0].id,"agriculture");assert.ok(UPDATE_SOURCES.every(s=>new URL(s[2]).protocol==="https:"));});
test("research URL is explicit and bounded",()=>{const u=new URL(researchUrl("quantum & AI",90,new Date("2026-12-10T00:00Z")));assert.equal(u.host,"api.crossref.org");assert.equal(u.searchParams.get("query.bibliographic"),"quantum & AI");assert.equal(u.searchParams.get("filter"),"from-pub-date:2026-09-11,until-pub-date:2026-12-10,type:journal-article");assert.throws(()=>researchUrl("",90));assert.throws(()=>researchUrl("test",99));});
test("untrusted research metadata is only shown as text and valid DOI links",()=>{const rows=normalizeResults({message:{items:[{DOI:"10.1234/example",title:["<img onerror=evil>"],publisher:"Original publisher",published:{"date-parts":[[2026,12,1]]}},{DOI:"javascript:alert(1)",title:["Bad"]},{DOI:"10.1234/empty",title:[]}]}});assert.equal(rows.length,1);assert.equal(rows[0].url,"https://doi.org/10.1234/example");assert.equal(rows[0].date,"2026-12-1");assert.throws(()=>normalizeResults({message:{items:null}}));});
test("daily research presets are bounded, bilingual, and official course links are present",async()=>{
 const {RESEARCH_PRESETS}=await import("./knowledge-core.js");
 assert.equal(RESEARCH_PRESETS.length,10);
 for(const [en,hi,q] of RESEARCH_PRESETS){assert.ok(en&&hi&&q);assert.equal(new URL(researchUrl(q,30)).searchParams.get("query.bibliographic"),q);}
 assert.ok(TOPICS.find(x=>x.id==="coding").resources.some(x=>x[3].includes("ocw.mit.edu/courses/6-100l")));
 assert.ok(TOPICS.find(x=>x.id==="ai").resources.some(x=>x[3].includes("cs229.stanford.edu")));
});
