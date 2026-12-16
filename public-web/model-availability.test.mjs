import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deviceTranslate} from './translate-core.js';
import {tutor} from './tutor-core.js';
import {modelStatus} from './start-core.js';

const stalled=()=>({availability:()=>new Promise(()=>{}),create(){assert.fail('model creation must not run before availability is known')}});
const finish=async promise=>{
 let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('availability call hung')),150)})]);}finally{clearTimeout(timer)}
};
for(const [name,run] of [
 ['translation', options=>deviceTranslate({text:'Hello',source:'en',target:'hi',...options})],
 ['tutor', options=>tutor({source:'TCP',question:'Why?',...options})]
]){
 test(name+' times out when the device availability call stalls',async()=>{
   await assert.rejects(finish(run({api:stalled(),availabilityTimeoutMs:15})),/timed out/i);
 });
 test(name+' cancels a pending availability call without creating a model',async()=>{
   const c=new AbortController();const pending=run({api:stalled(),signal:c.signal,availabilityTimeoutMs:10000});
   c.abort();await assert.rejects(finish(pending),{name:'AbortError'});
 });
 test(name+' does not call availability on a pre-cancelled request',async()=>{
   const c=new AbortController();c.abort();let calls=0;
   await assert.rejects(finish(run({api:{availability(){calls++;return 'available'},create(){assert.fail()}},signal:c.signal})),{name:'AbortError'});
   assert.equal(calls,0);
 });
}
test('onboarding status finishes when a model availability check stalls',async()=>{
 assert.match(await finish(modelStatus(stalled(),{},'sample',15)),/Could not verify model/);
});

test('onboarding checks the service worker current cache generation',()=>{
 const worker=readFileSync(new URL('./offline.js',import.meta.url),'utf8');
 const start=readFileSync(new URL('./start.js',import.meta.url),'utf8');
 const generation=worker.match(/const CACHE=PREFIX\+"(\d+)"/)?.[1];
 const prefix=worker.match(/const PREFIX="([^"]+)"/)?.[1];
 assert.ok(generation && prefix,'service worker declares a scoped, versioned cache');
 assert.ok(worker.includes('new URL("./",self.location).href'));
 assert.equal(start.match(/const cacheName="([^"]+)"/)?.[1],prefix);
 assert.equal(start.match(/const cacheName=.*href\+":(\d+)"/)?.[1],generation);
 assert.ok(start.includes('new URL("./",location.href).href'));
});
