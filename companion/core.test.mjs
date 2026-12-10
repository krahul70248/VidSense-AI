import test from "node:test";
import assert from "node:assert/strict";
import {DEMO,parse,search,demoGlossaryAvailable,clock,parseClock,readClock} from "./core.js";
test("past cue visibility and rewind",()=>{
  const cues=parse(DEMO);
  assert.equal(search(cues,45,"forged").length,2);
  assert.equal(search(cues,39,"genuine").length,0);
  assert.equal(search(cues,45,"clock tower").length,0);
  assert.equal(search(cues,140,"clock tower").length,1);
  assert.equal(search(cues,NaN,"clock tower").length,0);
});
test("VTT, Unicode, and untrusted markup",()=>{
  const cues=parse("WEBVTT\n\n00:01.000 --> 00:02.000 align:start\n<b>नकली रसीद</b>");
  assert.equal(search(cues,2,"नकली")[0].text,"नकली रसीद");
});
test("invalid timestamps and input",()=>{
  for(const raw of ["", "bad", "1\n00:00:03,000 --> 00:00:02,000\nOops"])
    assert.throws(()=>parse(raw));
  assert.throws(()=>parseClock("00:99:01"));
  assert.equal(parseClock("01:02:03"),3723);
  assert.equal(clock(3723.9),"01:02:03");
});
test("clock only, refuses multiple and missing video",()=>{
  const v={readyState:2,currentTime:52.9,getBoundingClientRect:()=>({width:720,height:480})};
  globalThis.document={querySelectorAll:()=>[v]};
  assert.deepEqual(readClock(),{seconds:52.9});
  globalThis.document.querySelectorAll=()=>[v,v];
  assert.equal(readClock(),null);
  globalThis.document.querySelectorAll=()=>[];
  assert.equal(readClock(),null);
});

test("demo glossary follows completed watched cues and rewind",()=>{
  const cues=parse(DEMO);
  for(const seconds of [15,24.9,30,15]) {
    assert.equal(demoGlossaryAvailable(true,search(cues,seconds,"forged"),"forged"),seconds===30);
  }
  assert.equal(demoGlossaryAvailable(false,search(cues,30,"forged"),"forged"),false);
  assert.equal(demoGlossaryAvailable(true,search(cues,30,"clock tower"),"clock tower"),false);
});
