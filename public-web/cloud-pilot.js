// Optional Cloudflare free-quota pilot. No credentials, automatic uploads or audio input.
export const CLOUD_ORIGIN="https://vidsense-ai-backend.krahul70248.workers.dev";
export const CODES=Object.freeze(["en","hi","ru","zh","es","fr","de","bn","ta","te","mr","kn","ml","gu","pa","ur","ar","ja","ko","it","pt","sw"]);
const codeOK=code=>CODES.includes(code);
export function pilotPayload(kind,{text,source,target}){
 if(!["mentor","translate","voice"].includes(kind))throw Error("Unknown pilot action.");
 text=String(text??"").trim();
 const limit=kind==="voice"?350:1200;
 if(!text||text.length>limit)throw Error("Enter 1–"+limit+" characters.");
 if(kind==="voice"){
  if(target!=="en")throw Error("Cloud voice only supports English. Select English as the target and enter English text.");
  return {text,target:"en"};
 }
 if(!codeOK(source)||!codeOK(target))throw Error("Select a listed ISO language code.");
 if(kind==="translate"&&source===target)throw Error("Choose different source and target languages.");
 return {text,source,target};
}
export async function requestPilot(kind,values,{signal,fetcher=globalThis.fetch}={}){
 const body=pilotPayload(kind,values);
 const response=await fetcher(CLOUD_ORIGIN+"/api/"+kind,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error"});
 if(response.status===429)throw Error("Free cloud quota or rate limit reached. Try later or continue with the local tools.");
 if(response.status===503)throw Error("Cloud pilot temporarily unavailable. Continue with the local tools or try later.");
 if(!response.ok)throw Error("Cloud pilot unavailable (HTTP "+response.status+"). Continue with local tools.");
 if(kind==="voice"){
  const type=response.headers.get("content-type")||"";
  if(!/^audio\/(mpeg|wav|ogg|webm|mp4)(;|$)/i.test(type))throw Error("Cloud voice returned no usable audio. Continue with text practice.");
  const blob=await response.blob();
  if(!blob.size||blob.size>10*1024*1024)throw Error("Cloud voice returned invalid audio. Continue with text practice.");
  return blob;
 }
 const result=await response.json();
 if(typeof result.text!=="string"||!result.text.trim()||result.text.length>24000)throw Error("Cloud pilot returned no usable text. Continue with local tools.");
 return result.text;
}
export function mountPilot(section){
 if(!section)return;
 const $=id=>section.querySelector('[data-pilot="'+id+'"]');
 const form=$("form"),text=$("text"),source=$("source"),target=$("target"),consent=$("consent"),status=$("status"),output=$("output"),audio=$("audio"),cancel=$("cancel");
 const buttons=[...section.querySelectorAll("button[data-action]")];
 let active=null,epoch=0,objectURL=null;
 const names=new Intl.DisplayNames(["en"],{type:"language"});
 for(const select of [source,target])for(const code of CODES)select.add(new Option(names.of(code)+" ("+code+")",code));
 source.value="en";target.value=section.dataset.kind==="mentor"?"en":"ru";
 function releaseAudio(){
  if(!audio)return;
  audio.pause();audio.removeAttribute("src");audio.load();audio.hidden=true;
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
 }
 function reset(message=""){
  epoch++;active?.abort();active=null;releaseAudio();output.textContent="";output.hidden=true;
  status.textContent=message;cancel.hidden=true;buttons.forEach(b=>b.disabled=false);
 }
 for(const el of [text,source,target])el.addEventListener("input",()=>{consent.checked=false;reset();});
 consent.addEventListener("input",()=>reset());
 cancel.addEventListener("click",()=>{consent.checked=false;reset("Cancelled. No further response will be shown; the server may already have received your text.");});
 form.addEventListener("submit",async e=>{
  e.preventDefault();
  const kind=e.submitter?.dataset.action;if(!kind)return;
  reset();
  if(!consent.checked){status.textContent="Confirm that you want to send this non-private text to Cloudflare.";return;}
  const values={text:text.value,source:source.value,target:target.value};
  try{pilotPayload(kind,values)}catch(err){status.textContent=err.message;return;}
  if(navigator.onLine===false){status.textContent="You are offline. Use the existing local learning tools.";return;}
  consent.checked=false; // Consent is consumed before sending this exact payload.
  const mine=epoch,controller=new AbortController();active=controller;
  buttons.forEach(b=>b.disabled=true);cancel.hidden=false;status.textContent="Contacting the optional free cloud pilot…";
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;controller.abort();},45000);
  try{
   const result=await requestPilot(kind,values,{signal:controller.signal});
   if(mine!==epoch)return;
   if(kind==="voice"){
    objectURL=URL.createObjectURL(result);audio.src=objectURL;audio.hidden=false;
    status.textContent="English audio received. Press Play when ready.";
   }else{
    output.textContent=result;output.hidden=false;status.textContent="Cloud-generated text. Check accuracy against reliable sources.";
   }
  }catch(err){
   if(mine===epoch)status.textContent=timedOut?"Cloud request timed out. Try later or use local tools.":err.name==="AbortError"?"Cancelled.":err instanceof TypeError?"Cloud network or CORS unavailable. Continue with local tools.":err.message;
  }finally{clearTimeout(timer);if(mine===epoch){active=null;buttons.forEach(b=>b.disabled=false);cancel.hidden=true;consent.checked=false;}}
 });
 if(audio)audio.addEventListener("error",()=>{if(objectURL){releaseAudio();status.textContent="Unable to play cloud audio. Continue with text or device voices."; }});
 window.addEventListener("pagehide",()=>{consent.checked=false;reset();});
}
if(typeof document!=="undefined")mountPilot(document.querySelector("[data-cloud-pilot]"));
