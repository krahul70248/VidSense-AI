import {READER_DEMO,sections,findSections,selectionText,endpointOrigin} from "./reader-core.js";
const $=id=>document.getElementById(id);
const extension=location.protocol==="chrome-extension:"&&!!globalThis.chrome?.scripting;
let notes=new Map(), sourceName="",parts=[],index=0, generation=0, controller=null, sourceGeneration=0, voices=[],isSample=false;
const readingSessionKey="vidsense.reader.session.v1";
let sessionSaved=true;
function saveSession(){
  if(!parts.length)return;
  try{sessionStorage.setItem(readingSessionKey,JSON.stringify({parts,sourceName,index,notes:[...notes],isSample}));sessionSaved=true;}
  catch{sessionSaved=false;}
}
function saveNoteDraft(){
  if(!parts.length)return;
  const n=$("note").value.trim();
  if(n)notes.set(index,n);else notes.delete(index);
  saveSession();
  $("noteStatus").textContent=notes.size+" saved passage note(s)."+(sessionSaved?" Saved in this tab.":" Browser storage unavailable; export before leaving.");
}
function restoreSession(){
  try{
    const data=JSON.parse(sessionStorage.getItem(readingSessionKey)||"null");
    if(!data||!Array.isArray(data.parts)||!data.parts.length||data.parts.some(p=>typeof p!=="string"||!p.trim())||!Number.isInteger(data.index)||data.index<0||data.index>=data.parts.length||typeof data.sourceName!=="string"||!Array.isArray(data.notes))return false;
    parts=data.parts;sourceName=data.sourceName;index=data.index;isSample=data.isSample===true;
    notes=new Map(data.notes.filter(pair=>Array.isArray(pair)&&Number.isInteger(pair[0])&&pair[0]>=0&&pair[0]<parts.length&&typeof pair[1]==="string").map(([i,n])=>[i,n.slice(0,4000)]));
    $("readerStatus").textContent=sourceName+" · "+parts.length+" passages · restored in this tab";
    display();return true;
  }catch{return false;}
}
function invalidate(){generation++;controller?.abort();controller=null;$("readerAnswer").hidden=true;$("readerAnswer").textContent="";$("speakAnswer").hidden=true;$("readerAiStatus").textContent="";$("readerExplain").disabled=false;stopVoice();}
function stopVoice(){if("speechSynthesis" in window)window.speechSynthesis.cancel();}
function display(){
  invalidate();$("readingCard").hidden=!parts.length;$("noteCard").hidden=!parts.length;if(!parts.length)return;
  $("passage").textContent=parts[index];$("readPosition").textContent=(index+1)+" / "+parts.length;
  $("prev").disabled=index===0;$("next").disabled=index===parts.length-1;$("note").value=notes.get(index)||"";saveSession();$("noteStatus").textContent=notes.size+" saved passage note(s)."+(sessionSaved?" Saved in this tab.":" Browser storage unavailable; export before leaving.");
}
function load(text,name){try{const next=sections(text);if(sourceName===name&&JSON.stringify(parts)===JSON.stringify(next)){display();return;}isSample=text===READER_DEMO&&name==="Original networking lesson";parts=next;index=0;notes=new Map();sourceName=name;$("readerStatus").textContent=name+" · "+parts.length+" passages";$("findStatus").textContent="";display();}catch(e){$("readerStatus").textContent=e.message+" Previous passage unchanged.";}}
$("readerDemo").onclick=()=>{sourceGeneration++;load(READER_DEMO,"Original networking lesson");};
$("readerLoad").onclick=()=>{sourceGeneration++;load($("readerPaste").value,"Pasted reading");};
$("textFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;const g=++sourceGeneration;try{if(file.size>2_000_000)throw Error("File must be under 2 MB.");const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());if(g===sourceGeneration)load(text,file.name);}catch(err){if(g===sourceGeneration)$("readerStatus").textContent=err.message;}finally{e.target.value="";}};
$("prev").onclick=()=>{if(index>0){index--;display();}};
$("next").onclick=()=>{if(index<parts.length-1){index++;display();}};
$("font").onchange=()=>{$("passage").style.fontSize=$("font").value+"px";};
$("find").onclick=()=>{const matches=findSections(parts,$("findText").value);if(!matches.length){$("findStatus").textContent="No exact phrase found.";return;}index=matches.find(i=>i>index)??matches[0];display();$("findStatus").textContent=matches.length+" matching passage(s).";};
if(extension){
  $("selectionControls").hidden=false;
  $("captureSelection").onclick=async()=>{const g=++sourceGeneration;try{const win=await chrome.windows.getCurrent();const key="target:"+win.id;const target=(await chrome.storage.session.get(key))[key];const [active]=await chrome.tabs.query({active:true,windowId:win.id});if(target==null||active?.id!==target)throw Error("Open VidSense from the selected webpage again.");const r=await chrome.scripting.executeScript({target:{tabId:target},func:selectionText});if(g===sourceGeneration)load(r[0]?.result||"","Selected webpage text");}catch(e){if(g===sourceGeneration)$("readerStatus").textContent="Selection unavailable. Paste the authorized text instead."; }};
}else $("readerEndpoint").value=location.origin;
function refreshVoices(){if(!("speechSynthesis" in window))return;voices=speechSynthesis.getVoices();const chosen=$("voice").value;$("voice").replaceChildren(new Option("System default",""));voices.forEach((v,i)=>$("voice").append(new Option(v.name+" ("+v.lang+")"+(v.localService?" · local":""),String(i))));if([...$("voice").options].some(o=>o.value===chosen))$("voice").value=chosen;}
if("speechSynthesis" in window){refreshVoices();speechSynthesis.addEventListener("voiceschanged",refreshVoices);}
function speak(text){if(!text)return;if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){$("speechStatus").textContent="Read aloud is unavailable on this device.";return;}stopVoice();const voice=$("voice").value;const utterance=new SpeechSynthesisUtterance(text);if(voice!==""&&voices[+voice]){utterance.voice=voices[+voice];utterance.lang=utterance.voice.lang;}utterance.rate=+$("speed").value;utterance.onstart=()=>{$("speechStatus").textContent="Reading aloud…";};utterance.onend=()=>{$("speechStatus").textContent="Finished reading.";};utterance.onerror=()=>{$("speechStatus").textContent="Voice unavailable or stopped. Try another device voice.";};try{speechSynthesis.speak(utterance);}catch(e){$("speechStatus").textContent="Read aloud unavailable.";}}
$("speakPassage").onclick=()=>speak(parts[index]);$("speakAnswer").onclick=()=>speak($("readerAnswer").textContent);$("stopSpeech").onclick=()=>{stopVoice();$("speechStatus").textContent="Voice stopped.";};
async function prepareServer(){const url=endpointOrigin($("readerEndpoint").value,extension,location.origin);const token=$("readerToken").value.trim();if(token.length<24)throw Error("Enter your private server access token.");if(extension&&!await chrome.permissions.request({origins:[url.protocol+"//"+url.hostname+"/*"]}))throw Error("Server permission declined.");return {origin:url.origin,token};}
$("readerExplain").onclick=async()=>{
  if(!parts.length){$("readerAiStatus").textContent="Load a reading first.";return;}
  invalidate();const g=generation;const text=parts[index];$("readerExplain").disabled=true;$("readerAiStatus").textContent="Preparing explanation…";
  try{const server=await prepareServer();if(g!==generation)return;const ctrl=new AbortController();controller=ctrl;const timer=setTimeout(()=>ctrl.abort(),30000);
    try{const r=await fetch(server.origin+"/api/read",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+server.token},signal:ctrl.signal,redirect:"error",cache:"no-store",body:JSON.stringify({text,language:$("readerLanguage").value.trim(),level:$("readerLevel").value,mode:$("readerMode").value,question:$("readerQuestion").value.trim()})});const d=await r.json();if(!r.ok)throw Error(typeof d.detail==="string"?d.detail:"AI request failed.");if(g===generation){$("readerAnswer").textContent=String(d.answer||"No answer.");$("readerAnswer").hidden=false;$("speakAnswer").hidden=false;$("readerAiStatus").textContent="AI explanation; check against the current passage.";}}finally{clearTimeout(timer);}
  }catch(e){if(g===generation)$("readerAiStatus").textContent=e.name==="AbortError"?"Request timed out.":e.message;}
  finally{if(g===generation){$("readerExplain").disabled=false;controller=null;}}
};
$("pdfExtract").onclick=async()=>{const file=$("pdfFile").files[0];if(!file){$("readerStatus").textContent="Select a PDF first.";return;}if(file.size>5_000_000){$("readerStatus").textContent="PDF must be under 5 MB.";return;}const g=++sourceGeneration;$("pdfExtract").disabled=true;try{const server=await prepareServer();if(g!==sourceGeneration)return;const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),30000);try{const r=await fetch(server.origin+"/api/pdf",{method:"POST",headers:{"Content-Type":"application/pdf","Authorization":"Bearer "+server.token},body:file,signal:ctrl.signal,redirect:"error",cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(typeof d.detail==="string"?d.detail:"PDF extraction failed.");if(g===sourceGeneration)load(d.text,file.name);}finally{clearTimeout(timer);}}catch(e){if(g===sourceGeneration)$("readerStatus").textContent="PDF unavailable: "+e.message;}finally{$("pdfExtract").disabled=false;}};
$("saveNote").onclick=saveNoteDraft;
$("note").addEventListener("input",saveNoteDraft);
$("clearReadingSession").onclick=()=>{
  sourceGeneration++;invalidate();parts=[];notes=new Map();index=0;isSample=false;sourceName="";
  try{sessionStorage.removeItem(readingSessionKey);sessionStorage.removeItem("vidsense.reader.sampleIndex");}catch{}
  $("resumeReader").hidden=true;$("readerPaste").value="";$("passage").textContent="";$("note").value="";$("findText").value="";$("findStatus").textContent="";
  $("readerStatus").textContent="Reading and notes cleared from this tab.";display();
};
$("exportNotes").onclick=()=>{const text="VidSense study notes\nSource: "+sourceName+"\n\n"+[...notes.entries()].sort((a,b)=>a[0]-b[0]).map(([i,n])=>"Passage "+(i+1)+"\n"+n).join("\n\n");const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="vidsense-study-notes.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
for(const id of ["readerLanguage","readerLevel","readerMode","readerQuestion"])$(id).addEventListener("change",invalidate);
window.addEventListener("pagehide",()=>{stopVoice();controller?.abort();});
if(!extension&&"serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("./offline.js").catch(()=>{});

const bookmarkKey="vidsense.reader.sampleIndex";
let bookmark=null;try{const v=sessionStorage.getItem(bookmarkKey);if(v!==null&&/^([0-2])$/.test(v))bookmark=Number(v);}catch{}
$("resumeReader").hidden=bookmark===null;
$("resumeReader").onclick=()=>{if(bookmark===null)return;$("readerDemo").click();index=Math.min(bookmark,parts.length-1);display();};
window.addEventListener("pagehide",()=>{if(isSample){try{sessionStorage.setItem(bookmarkKey,String(index));}catch{}}});
if(!location.hash||location.hash==="#demo"){const restored=restoreSession();if(location.hash==="#demo"&&(!restored||!isSample))$("readerDemo").click();}

if(location.hash==="#discovery"){try{const raw=sessionStorage.getItem("vidsense.discovery.read");sessionStorage.removeItem("vidsense.discovery.read");if(raw){const {id,lang}=JSON.parse(raw);const request=++sourceGeneration;import("./discovery-core.js").then(({getTopic})=>{if(request!==sourceGeneration)return;const t=getTopic(id);if(t&&["en","hi"].includes(lang)){sourceGeneration++;load(t.lesson[lang],t[lang]);$("readingCard").scrollIntoView({block:"start"});}}).catch(()=>{});}}catch{}}

if(location.hash==="#research"){try{const raw=sessionStorage.getItem("vidsense.research.title");sessionStorage.removeItem("vidsense.research.title");if(raw){const d=JSON.parse(raw);if(typeof d.title==="string"&&typeof d.url==="string"&&d.url.startsWith("https://doi.org/")){sourceGeneration++;load("Paper title only (not full paper): "+d.title+"\n\nOriginal DOI: "+d.url+"\nPublished: "+d.date,"Research metadata");$("readingCard").scrollIntoView({block:"start"});}}}catch{}}
