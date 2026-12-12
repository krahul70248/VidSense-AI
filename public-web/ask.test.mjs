import test from "node:test";import assert from "node:assert/strict";
import {localQuestion,wikiUrl,normalizeWiki} from "./ask-core.js";
test("known questions support Hindi and English; unknown questions never invent direct answers",()=>{assert.ok(localQuestion("क्यूबिट क्या है?").known.answer.hi);assert.ok(localQuestion("Why is the sky blue?").known.answer.en);assert.equal(localQuestion("unmatched mystery").known,null);assert.equal(localQuestion("quantum computer unknown question").known,null);assert.equal(localQuestion("quantum computer unknown question").topics[0].id,"quantum")});
test("online research query is explicit and limited to supported host and bounded text",()=>{const u=new URL(wikiUrl("quantum & computing","hi"));assert.equal(u.host,"hi.wikipedia.org");assert.equal(u.searchParams.get("gsrsearch"),"quantum & computing");assert.equal(u.searchParams.get("origin"),"*");assert.throws(()=>wikiUrl("","en"));assert.throws(()=>wikiUrl("hello","evil.com"));assert.throws(()=>wikiUrl("a".repeat(221),"en"))});
test("untrusted source excerpts have validated page IDs and are never interpreted as HTML",()=>{const r=normalizeWiki({query:{pages:[{title:"Unsafe <img>",extract:"<script>",pageid:1,index:2},{title:"Good",extract:"Text",pageid:2,index:1},{title:"Bad",extract:"Text",pageid:"https://evil.com"}]}},"en");assert.equal(r.length,2);assert.equal(r[0].url,"https://en.wikipedia.org/?curid=2");assert.equal(r[1].extract,"<script>");assert.throws(()=>normalizeWiki({error:{}},"hi"));assert.deepEqual(normalizeWiki({},"en"),[])});

test("known questions tolerate surrounding spaces and terminal punctuation",()=>{
  for(const q of [" Why is the sky blue? ","Why is the sky blue?\n"," क्यूबिट क्या है? "]) assert.ok(localQuestion(q).known,q);
});
test("wiki normalizer skips incomplete rows, deduplicates IDs and accepts remaining results",()=>{
 const pages=[null,0,{}, {title:"   ",extract:"Blank title",pageid:3},
  {title:"First",extract:"First text",pageid:1,index:1},
  {title:"Repeat",extract:"Duplicate",pageid:1,index:2},
  {title:"Second",extract:"Second text",pageid:2,index:3}];
 assert.deepEqual(normalizeWiki({query:{pages}},"en").map(x=>x.title),["First","Second"]);
});

test("extension and public web normalize the same sources",async()=>{
 const extension=await import("../companion/ask-core.js");
 const data={query:{pages:[null,{pageid:1,title:"A",extract:"Example"},{pageid:1,title:"Duplicate",extract:"Example"},{pageid:2,title:"B",extract:"Example"}]}};
 assert.deepEqual(extension.normalizeWiki(data,"en"),normalizeWiki(data,"en"));
 assert.deepEqual(extension.localQuestion(" Why is the sky blue? "),localQuestion(" Why is the sky blue? "));
});
