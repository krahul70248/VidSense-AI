import test from "node:test";
import assert from "node:assert/strict";
import {researchUrl,normalizeResults,PERSONAS,EXPLORE_TOPICS,UPDATE_SOURCES} from "./knowledge-core.js";
import {matchTopics,TOPICS} from "./discovery-core.js";
test("personas and bilingual paths",()=>{for(const ids of Object.values(PERSONAS))if(ids)for(const id of ids)assert.ok(TOPICS.some(t=>t.id===id));for(const t of EXPLORE_TOPICS)assert.ok(t.lesson.hi&&t.lesson.en);assert.equal(matchTopics("quantum qubits")[0].id,"quantum");assert.equal(matchTopics("कृषि खेती")[0].id,"agriculture");assert.ok(UPDATE_SOURCES.every(s=>new URL(s[2]).protocol==="https:"));});
test("research URL is explicit and bounded",()=>{const u=new URL(researchUrl("quantum & AI",90,new Date("2026-12-10T00:00Z")));assert.equal(u.host,"api.crossref.org");assert.equal(u.searchParams.get("query.bibliographic"),"quantum & AI");assert.equal(u.searchParams.get("filter"),"from-pub-date:2026-09-11,until-pub-date:2026-12-10,type:journal-article");assert.throws(()=>researchUrl("",90));assert.throws(()=>researchUrl("test",99));});
test("untrusted research metadata is only shown as text and valid DOI links",()=>{const rows=normalizeResults({message:{items:[{DOI:"10.1234/example",title:["<img onerror=evil>"],publisher:"Original publisher",published:{"date-parts":[[2026,12,1]]}},{DOI:"javascript:alert(1)",title:["Bad"]},{DOI:"10.1234/empty",title:[]}]}});assert.equal(rows.length,1);assert.equal(rows[0].url,"https://doi.org/10.1234/example");assert.equal(rows[0].date,"2026-12-1");assert.throws(()=>normalizeResults({message:{items:null}}));});

test("bad research entries do not discard valid records or invent dates",()=>{
 const records=[null,0,{}, {DOI:"10.1234/a",title:["Good"],published:{"date-parts":[[]]}},
  {DOI:"10.1234/b",title:["Bad month"],published:{"date-parts":[[2026,13,1]]}},
  {DOI:"10.1234/c",title:["Bad day"],published:{"date-parts":[[2026,2,30]]}},
  {DOI:"10.1234/d",title:["Leap day"],published:{"date-parts":[[2024,2,29]]}}];
 assert.deepEqual(normalizeResults({message:{items:records}}).map(x=>x.date),["Date not provided","Date not provided","Date not provided","2024-2-29"]);
});
test("DOI links preserve identity and do not resolve dot segments",()=>{
 const rows=normalizeResults({message:{items:[{DOI:"10.1234/../other",title:["Wrong path"]},{DOI:"10.1234/app/v2",title:["Valid"]}]}});
 assert.deepEqual(rows.map(x=>x.url),["https://doi.org/10.1234/app/v2"]);
});

test("extension and web skip duplicate and malformed records consistently",async()=>{
 const extension=await import("../companion/knowledge-core.js");
 const data={message:{items:[null,{DOI:"10.1234/A",title:["First"]},{DOI:"10.1234/a",title:["Duplicate"]},{DOI:"10.1234/../x",title:["Bad"]},{DOI:"10.1234/b",title:["Next"],published:{"date-parts":[[2024,2,29]]}}]}};
 const result=normalizeResults(data);
 assert.deepEqual(result.map(x=>x.title),["First","Next"]);
 assert.deepEqual(extension.normalizeResults(data),result);
});
