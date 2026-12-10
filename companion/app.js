import {DEMO,MAX_BYTES,parse,search,clock,parseClock,readClock} from "./core.js";
const $=id=>document.getElementById(id);
const extension=location.protocol==="chrome-extension:" && !!globalThis.chrome?.scripting;
let cues=[],seconds=0,query="",demo=false,mode="manual",objectURL=null,busy=false,epoch=0,sourceGeneration=0;
function render(){
  $("position").textContent=clock(seconds);
  const matches=search(cues,seconds,query);
  $("results").replaceChildren();
  $("demoAnswer").hidden=true;
  if(!cues.length){$("resultStatus").textContent="Load subtitles and choose a viewing position.";return;}
  $("resultStatus").textContent=!Number.isFinite(seconds)?"Sync unavailable. Set a manual time.":matches.length?matches.length+" matching watched dialogue cue(s).":"No matching dialogue before your viewing point.";
  for(const c of matches){
    const div=document.createElement("article");div.className="cue";
    const time=document.createElement("time");time.textContent=clock(c.start/1000)+" – "+clock(c.end/1000);
    const text=document.createElement("div");text.textContent=c.text;
    div.append(time,text);$("results").append(div);
  }
  if(demo && seconds>=40 && /\bforged\b/i.test(query)){
    $("demoAnswer").textContent="Hinglish demo: Forged ka matlab hai kisi asli document jaisi nakli copy banana. Yahan delivery receipt nakli banayi gayi thi.";
    $("demoAnswer").hidden=false;
  }
}
function resetPosition(value=0){epoch++;mode="manual";seconds=value;$("manual").value=clock(value);$("syncStatus").textContent="Manual position. Future dialogue stays hidden.";render();}
function load(raw,name,isDemo=false){
  try{
    const next=parse(raw);
    cues=next;demo=isDemo;query="";$("query").value="";$("source").textContent=name+" · "+cues.length+" cues";
    resetPosition(isDemo?45:0);
  }catch(e){$("source").textContent=e.message+" Previous subtitles unchanged.";}
}
$("demo").onclick=()=>{sourceGeneration++;load(DEMO,"Original mystery demo",true);};
$("loadPaste").onclick=()=>{sourceGeneration++;load($("paste").value,"Pasted subtitles");};
$("subtitle").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const generation=++sourceGeneration;
  try{if(file.size>MAX_BYTES)throw Error("Subtitles must be under 2 MB.");
    const raw=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    if(generation===sourceGeneration)load(raw,file.name);
  }catch(err){if(generation===sourceGeneration)$("source").textContent="Unable to read file: "+err.message;}
  finally{e.target.value="";}
};
$("setTime").onclick=()=>{try{resetPosition(parseClock($("manual").value));}catch(e){$("syncStatus").textContent=e.message;}};
$("questionForm").onsubmit=e=>{e.preventDefault();query=$("query").value;render();};
const video=$("video");
$("videoFile").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  epoch++;mode="local";seconds=NaN;video.pause();
  if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL=URL.createObjectURL(file);video.src=objectURL;video.hidden=false;
  $("syncStatus").textContent="Local video selected. Position follows playback.";render();
};
for(const event of ["timeupdate","seeked","loadedmetadata"])video.addEventListener(event,()=>{
  if(mode==="local"){seconds=video.currentTime;render();}
});
video.addEventListener("seeking",()=>{if(mode==="local"){seconds=NaN;render();}});
video.addEventListener("error",()=>{if(mode==="local"){seconds=NaN;$("syncStatus").textContent="This video format could not play. Choose another or set manual time.";render();}});
window.addEventListener("pagehide",()=>{if(objectURL)URL.revokeObjectURL(objectURL);});
async function syncTab(){
  if(mode!=="tab"||busy)return;busy=true;const request=epoch;
  try {
    const win=await chrome.windows.getCurrent();
    const key="target:"+win.id;
    const data=await chrome.storage.session.get(key);
    const target=data[key];
    const [active]=await chrome.tabs.query({active:true,windowId:win.id});
    if(target==null || active?.id!==target)throw Error("Open VidSense from the intended video tab again.");
    const result=await chrome.scripting.executeScript({target:{tabId:target},func:readClock});
    if(request!==epoch)return;
    const value=result[0]?.result?.seconds;
    if(!Number.isFinite(value)||value<0)throw Error("No single accessible video found.");
    seconds=value;$("syncStatus").textContent="Synced to accessible video clock. Check subtitles match this video.";
    render();
  } catch(e){if(request===epoch){seconds=NaN;$("syncStatus").textContent="Sync unavailable. Reopen from video tab or set manual time.";render();}}
  finally{busy=false;}
}
if(extension){
  $("extensionControls").hidden=false;
  $("sync").onclick=()=>{epoch++;mode="tab";seconds=NaN;render();syncTab();};
  chrome.tabs.onActivated.addListener(()=>{if(mode==="tab"){epoch++;mode="manual";seconds=NaN;$("syncStatus").textContent="Tab changed; reconnect or set time.";render();}});
  chrome.tabs.onUpdated.addListener((id,info)=>{if(mode==="tab"&&(info.status==="loading"||info.url)){epoch++;mode="manual";seconds=NaN;$("syncStatus").textContent="Page changed; reconnect or set time.";render();}});
  setInterval(syncTab,500);
}else if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")){
  navigator.serviceWorker.register("./offline.js").catch(()=>{});
}
render();
