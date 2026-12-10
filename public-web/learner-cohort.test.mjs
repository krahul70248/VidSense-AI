// Synthetic independent learners, not recruited people or real AI quality/voice validation.
import test from "node:test";
import assert from "node:assert/strict";
import {LANGUAGES,PHRASES,phraseAt,compareAttempt,validProgress} from "./speak-core.js";
import {INDIA,findLanguages,deviceTranslate} from "./translate-core.js";
import {DEMO,parse,search,demoGlossaryAvailable} from "./core.js";
import {READER_DEMO,sections,findSections} from "./reader-core.js";
import {TRIALS,makeEntry,restoreEntries,interestSuggestions} from "./strength-core.js";
import {getPath,completedIds} from "./path-core.js";
import {matchTopics,getTopic,selectResources} from "./discovery-core.js";
import {localQuestion} from "./ask-core.js";
import {makeCard,dueCards,grade,validCards} from "./study-core.js";
import {readFile} from "node:fs/promises";
const data=JSON.parse(await readFile(new URL("languages.json",import.meta.url)));
test("100 synthetic learner journeys across ten profiles",async t=>{
 for(let i=0;i<100;i++)await t.test("learner "+(i+1)+" / profile "+(i%10+1),async()=>{
  switch(i%10){
   case 0:{const [code]=LANGUAGES[i%LANGUAGES.length];let phrase=phraseAt(i%8,code);assert.equal(compareAttempt(phrase,phrase,code),"match");assert.equal(compareAttempt(phrase,"invalid example",code),"different");break;}
   case 1:{const code=INDIA[i%22][0];assert.equal(findLanguages(data,code)[0][0],code);assert.deepEqual(await deviceTranslate({text:"Original text",source:code,target:code}),{text:"Original text",kind:"same"});break;}
   case 2:{const cues=parse(DEMO);assert.equal(demoGlossaryAvailable(true,search(cues,15,"forged"),"forged"),false);assert.equal(demoGlossaryAvailable(true,search(cues,30,"forged"),"forged"),true);assert.equal(search(cues,30,"clock tower").length,0);break;}
   case 3:{const parts=sections(READER_DEMO);assert.ok(parts.length);assert.ok(findSections(parts,"TCP").length);break;}
   case 4:{const trial=TRIALS[i%TRIALS.length];const entry=makeEntry(trial.id,["enjoyed"],"synthetic reflection");assert.equal(interestSuggestions(restoreEntries(JSON.stringify([entry])))[0].id,trial.id);assert.ok(getTopic(trial.path));break;}
   case 5:{assert.ok(getPath("entrepreneur"));assert.deepEqual(completedIds([0,0,1,99],"entrepreneur"),[0,1]);break;}
   case 6:{assert.equal(matchTopics("TCP packets and networking")[0].id,"internet");assert.ok(selectResources(getTopic("math"),"deeper").length);break;}
   case 7:{assert.ok(localQuestion("what is business administration").known);assert.equal(localQuestion("unmatched novel topic").known,null);break;}
   case 8:{const c=makeCard("What is TCP?","Reliable ordered byte stream","sample",1000,"qa-"+i);assert.equal(dueCards(validCards([c]),1000).length,1);assert.ok(grade(c,true,1000).due>1000);break;}
   case 9:{const ids=[PHRASES[i%8].id];assert.deepEqual(validProgress({"hi:zh":ids}),{"hi:zh":ids});assert.equal(Object.keys(validProgress({bad:ids})).length,0);break;}
  }
 });
});
