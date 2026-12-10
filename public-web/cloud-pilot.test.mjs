import test from 'node:test';import assert from 'node:assert/strict';import {pilotPayload,requestPilot,CLOUD_ORIGIN} from './cloud-pilot.js';
const v={text:'Good morning',source:'en',target:'ru'};
test('reject invalid limits and codes',()=>{for(const text of ['', 'x'.repeat(1201)])assert.throws(()=>pilotPayload('mentor',{...v,text}));assert.throws(()=>pilotPayload('translate',{...v,source:'xx'}));assert.throws(()=>pilotPayload('translate',{...v,target:'en'}));assert.throws(()=>pilotPayload('voice',v));assert.throws(()=>pilotPayload('voice',{...v,text:'x'.repeat(351),target:'en'}));assert.deepEqual(pilotPayload('voice',{...v,target:'en'}),{text:v.text,target:'en'})});
test('no credentials, exact origin, safe payload and text response',async()=>{const signal=new AbortController().signal;const s=await requestPilot('translate',v,{signal,fetcher:async(url,o)=>{assert.equal(url,CLOUD_ORIGIN+'/api/translate');assert.equal(o.credentials,'omit');assert.equal(o.signal,signal);assert.deepEqual(JSON.parse(o.body),v);return new Response(JSON.stringify({text:'Доброе утро.'}),{headers:{'content-type':'application/json'}})}});assert.equal(s,'Доброе утро.')});
test('429 and 503 fallback',async()=>{for(const status of [429,503])await assert.rejects(requestPilot('mentor',v,{fetcher:async()=>new Response('',{status})}),/local tools/)});
test('audio content validation',async()=>{const values={...v,target:'en'};assert.equal((await requestPilot('voice',values,{fetcher:async()=>new Response('mp3',{headers:{'content-type':'audio/mpeg'}})})).size,3);await assert.rejects(requestPilot('voice',values,{fetcher:async()=>new Response('html',{headers:{'content-type':'text/html'}})}),/no usable audio/)});
test('abort passes through without retries',async()=>{const controller=new AbortController();controller.abort();await assert.rejects(requestPilot('mentor',v,{signal:controller.signal,fetcher:async(u,o)=>{assert.equal(o.signal.aborted,true);throw new DOMException('aborted','AbortError')}}),{name:'AbortError'})});

test('editing the payload or cancelling invalidates per-request consent', async()=>{
 const {mountPilot}=await import('./cloud-pilot.js');
 const elements=Object.fromEntries(['form','text','source','target','consent','status','output','cancel'].map(name=>[name,Object.assign(new EventTarget(),{value:'',checked:false,hidden:false,add(){}})]));
 const button={disabled:false};
 const section={dataset:{kind:'mentor'},querySelector(s){return elements[s.match(/"([^"]+)"/)[1]]||null;},querySelectorAll(){return [button];}};
 const oldWindow=globalThis.window,oldOption=globalThis.Option;
 globalThis.window=new EventTarget();globalThis.Option=class {};
 try{
  mountPilot(section);
  for(const name of ['text','source','target']){
   elements.consent.checked=true;
   elements[name].dispatchEvent(new Event('input'));
   assert.equal(elements.consent.checked,false,name+' edit must require new consent');
  }
  elements.consent.checked=true;
  elements.cancel.dispatchEvent(new Event('click'));
  assert.equal(elements.consent.checked,false,'cancel must require new consent');
  elements.consent.checked=true;
  globalThis.window.dispatchEvent(new Event('pagehide'));
  assert.equal(elements.consent.checked,false,'navigation must require new consent');
  const event=new Event('submit',{cancelable:true});Object.defineProperty(event,'submitter',{value:{dataset:{action:'mentor'}}});
  elements.form.dispatchEvent(event);
  assert.match(elements.status.textContent,/Confirm/);
 }finally{if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;if(oldOption===undefined)delete globalThis.Option;else globalThis.Option=oldOption;}
});
