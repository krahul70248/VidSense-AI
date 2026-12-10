import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {makeCard,grade,dueCards,validCards,DAY} from "./study-core.js";
import {deviceTranslate,INDIA,findLanguages} from "./translate-core.js";
import {tutor} from "./tutor-core.js";
test("language directory",async()=>{const rows=JSON.parse(await readFile(new URL("languages.json",import.meta.url)));assert.equal(rows.length,7910);assert.equal(INDIA.length,22);assert.equal(findLanguages(rows,"Bhojpuri").length,1)});
test("study scheduling and multilingual backup",()=>{const c=makeCard("क्यों?","उत्तर","स्रोत",1000,"id");assert.equal(dueCards([c],1000).length,1);assert.equal(grade(c,true,1000).due,1000+DAY);assert.equal(grade(c,false,1000).due,601000);assert.deepEqual(validCards(JSON.parse(JSON.stringify([c]))),[c])});
test("translation device fallback and mock lifecycle",async()=>{await assert.rejects(deviceTranslate({text:"hello",source:"en",target:"hi"}),/not available/);let destroyed=false;const api={availability:async()=>"available",create:async()=>({translate:async()=>"नमस्ते",destroy(){destroyed=true}})};assert.equal((await deviceTranslate({api,text:"hello",source:"en",target:"hi"})).text,"नमस्ते");assert.ok(destroyed)});
test("tutor availability, grounding and cleanup (mock)",async()=>{await assert.rejects(tutor({source:"TCP",question:"Why?"}),/not available/);let destroyed=false;const api={availability:async()=>"available",create:async opts=>({prompt:async text=>{assert.match(opts.initialPrompts[0].content,/quoted evidence/);assert.equal(JSON.parse(text).source,"TCP");return "Test response"},destroy(){destroyed=true}})};assert.equal(await tutor({api,source:"TCP",question:"Why?"}),"Test response");assert.ok(destroyed)});

import {deviceType,isStandalone,interfaceStatus,modelStatus,PUBLIC_URL} from "./start-core.js";
test("device selection and install mode",()=>{assert.equal(deviceType({userAgent:"Android"}),"android");assert.equal(deviceType({userAgent:"iPhone"}),"ios");assert.equal(deviceType({platform:"MacIntel",maxTouchPoints:5}),"ios");assert.equal(deviceType({platform:"Win32"}),"desktop");assert.equal(isStandalone({standalone:true}),true);assert.match(interfaceStatus({}),/Not exposed/);assert.match(PUBLIC_URL,/chatgpt\.site\/$/)});
test("onboarding model checks are honest",async()=>{assert.match(await modelStatus(null,{},"sample"),/Not exposed/);assert.match(await modelStatus({create(){},availability:async()=>"unavailable"},{},"sample"),/unavailable/);assert.match(await modelStatus({create(){},availability:async()=>"downloadable"},{},"sample"),/download needed/)});

import {boundedModelCall} from "./translate-core.js";
test("stalled models time out and late sessions are disposed",async()=>{
 const never=()=>new Promise(()=>{});
 await assert.rejects(deviceTranslate({api:{availability:never,create:never},text:"hello",source:"en",target:"hi",timeoutMs:12}),/too long/);
 await assert.rejects(tutor({api:{availability:async()=>"available",create:never},source:"TCP",question:"Why?",timeoutMs:12}),/too long/);
 let finish,disposed=false;
 const pending=boundedModelCall(()=>new Promise(resolve=>{finish=resolve}),{timeoutMs:12,onLateValue:v=>v.destroy()});
 await assert.rejects(pending,/too long/);
 finish({destroy(){disposed=true}});
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.ok(disposed);
});
test("cancellation releases the UI even if a provider ignores the signal",async()=>{
 let disposed=false;const c=new AbortController();
 const api={availability:async()=>"available",create:async()=>({translate:()=>new Promise(()=>{}),destroy(){disposed=true}})};
 const p=deviceTranslate({api,text:"hello",source:"en",target:"hi",signal:c.signal});
 setTimeout(()=>c.abort(),5);
 await assert.rejects(p,{name:"AbortError"});assert.ok(disposed);
});
