import test from "node:test";import assert from "node:assert/strict";
import {PHRASES,LANGUAGES,phraseAt,readingAid,compareAttempt,validProgress,speechErrorMessage,speechLocale,chooseSpeechVoice,waitForSpeechVoice} from "./speak-core.js";
test("all 18 curated languages have 8 distinct starter lesson IDs and nonempty phrases",()=>{
 assert.equal(LANGUAGES.length,18);assert.equal(PHRASES.length,8);assert.equal(new Set(PHRASES.map(p=>p.id)).size,8);
 for(const [code] of LANGUAGES)for(let i=0;i<8;i++)assert.ok(phraseAt(i,code),code);
 assert.equal(phraseAt(0,"sw"),null);assert.match(readingAid(0,"zh"),/Nǐ hǎo/);assert.ok(readingAid(1,"ru"));
});
test("word comparison allows punctuation/case, not words missing or incorrect",()=>{
 assert.equal(compareAttempt("你好。","你好","zh"),"match");assert.equal(compareAttempt("Здравствуйте.","здравствуйте","ru"),"match");assert.equal(compareAttempt("Thank you.","thankyou","en"),"different");assert.equal(compareAttempt("Hello.","goodbye","en"),"different");assert.equal(compareAttempt("Hello.","","en"),"empty");
 assert.equal(compareAttempt(PHRASES[7].hi,"मैं आपकी भाषा सीख रही हूँ।","hi"),"match");assert.equal(compareAttempt("Obrigado.","Obrigada.","pt"),"match");
});
test("progress stores only valid lesson IDs scoped to language pair",()=>{assert.deepEqual(validProgress({"hi:zh":["hello","hello","none"],"en:ru":["thanks"],"hi:zh-CN":["help"],"bad key":["hello"]}),{"hi:zh":["hello"],"en:ru":["thanks"],"hi:zh-CN":["help"]})});

test("speech errors distinguish device failure from learner mistakes",()=>{assert.match(speechErrorMessage("not-allowed"),/permission was denied/);assert.match(speechErrorMessage("audio-capture"),/No microphone/);assert.match(speechErrorMessage("network"),/connect/);assert.match(speechErrorMessage("language-not-supported"),/does not support/);assert.match(speechErrorMessage("no-speech"),/Earlier text is unchanged/);assert.match(speechErrorMessage("constructor"),/unavailable/)});

test("voice matching prefers locale and refuses unrelated languages",()=>{
 const voices=[{lang:"en-US"},{lang:"zh-TW"},{lang:"zh-CN"},{lang:"ta-IN"},{lang:"kn-IN"}];
 assert.equal(chooseSpeechVoice(voices,"zh").lang,"zh-CN");
 assert.equal(chooseSpeechVoice(voices,"zh-TW").lang,"zh-TW");
 assert.equal(chooseSpeechVoice(voices,"zh-HK"),null);
 assert.equal(chooseSpeechVoice(voices,"kn").lang,"kn-IN");
 assert.equal(chooseSpeechVoice(voices,"te"),null);
 assert.equal(speechLocale("ta"),"ta-IN");
});
test("late voiceschanged event and absent voices are handled",async()=>{
 let voices=[];const api=new EventTarget();api.getVoices=()=>voices;
 const promise=waitForSpeechVoice(api,"ta",100);
 voices=[{lang:"ta-IN"}];api.dispatchEvent(new Event("voiceschanged"));
 assert.equal((await promise).lang,"ta-IN");
 voices=[];assert.equal(await waitForSpeechVoice(api,"kn",10),null);
});
