import {DEMO,MAX_BYTES,parse,search,demoGlossaryAvailable,clock,parseClock,readClock} from "./core.js";
const $=id=>document.getElementById(id);
const extension=location.protocol==="chrome-extension:" && !!globalThis.chrome?.scripting;
let cues=[],seconds=0,query="",demo=false,mode="manual",objectURL=null,busy=false,epoch=0,sourceGeneration=0;
let aiController=null, aiCutoff=null, aiGeneration=0;
let renderedKey=null;
function clearAI(message=""){
  aiGeneration++;aiController?.abort();aiController=null;aiCutoff=null;
  $("aiAnswer").hidden=true;$("aiAnswer").textContent="";$("aiStatus").textContent=message;$("explain").disabled=false;
}
function render(){
  if(aiCutoff!==null && (!Number.isFinite(seconds)||seconds*1000<aiCutoff))clearAI("Viewing point changed; request a new explanation.");
  $("position").textContent=clock(seconds);
  if(mode==="local"&&Number.isFinite(seconds)&&document.activeElement!==$("manual"))$("manual").value=clock(seconds);
  const matches=search(cues,seconds,query);
  const showDemoAnswer=demoGlossaryAvailable(demo,matches,query);
  const key=JSON.stringify([demo,mode,!!video.error,Number.isFinite(seconds),!!cues.length,query,showDemoAnswer,matches.map(c=>[c.start,c.end,c.text])]);
  if(key===renderedKey)return;renderedKey=key;
  $("results").replaceChildren();
  if(!$("demoAnswer").hidden&&!(showDemoAnswer)){window.speechSynthesis?.cancel();if($("demoVoiceStatus"))$("demoVoiceStatus").textContent="";}
  $("demoAnswer").hidden=true; if($("speakDemo"))$("speakDemo").hidden=true;
  if(!cues.length){$("resultStatus").textContent="Load subtitles and choose a viewing position.";return;}
  $("resultStatus").textContent=!Number.isFinite(seconds)?(mode==="local"&&!video.error?"Waiting for video position…":"Sync unavailable. Set a manual time."):matches.length?matches.length+" matching watched dialogue cue(s).":"No matching dialogue before your viewing point.";
  for(const c of matches){
    const div=document.createElement("article");div.className="cue";
    const time=document.createElement("time");time.textContent=clock(c.start/1000)+" – "+clock(c.end/1000);
    const text=document.createElement("div");text.textContent=c.text;
    div.append(time,text);$("results").append(div);
  }
  if(showDemoAnswer){
    $("demoAnswer").textContent="Hinglish demo: Forged ka matlab hai kisi asli document jaisi nakli copy banana. Yahan delivery receipt nakli banayi gayi thi.";
    $("demoAnswer").hidden=false; if($("speakDemo"))$("speakDemo").hidden=false;
  }
}
function resetPosition(value=0){clearAI();epoch++;if(mode==="local")video.pause();mode="manual";seconds=value;$("manual").value=clock(value);$("syncStatus").textContent="Manual position. Future dialogue stays hidden.";render();}
function load(raw,name,isDemo=false){
  try{
    const next=parse(raw);
    cues=next;demo=isDemo;query="";$("query").value="";$("source").textContent=name+" · "+cues.length+" cues";
    resetPosition(isDemo?45:0);
  }catch(e){$("source").textContent=e.message+" Previous subtitles unchanged.";}
}
$("demo").onclick=()=>{sourceGeneration++;clearPlayer();load(DEMO,"Original mystery demo",true);};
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
$("questionForm").onsubmit=e=>{e.preventDefault();clearAI();query=$("query").value;render();};
const video=$("video");
function clearPlayer(){video.pause();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}video.removeAttribute("src");video.load();video.hidden=true;$("followVideo").hidden=true;}
function followVideo(){if(!video.getAttribute("src"))return;clearAI();epoch++;mode="local";seconds=video.readyState>=1&&!video.seeking?video.currentTime:NaN;$("syncStatus").textContent="Following the selected video clock. Check that your subtitles match.";render();}
$("followVideo").onclick=followVideo;
video.addEventListener("play",()=>{if(mode!=="local")followVideo();});
if(!extension) $("endpoint").value=location.origin;
$("explain").onclick=async()=>{
  const q=$("query").value.trim()||"Briefly recap the recent dialogue.";
  clearAI();query=$("query").value;render();
  const matches=search(cues,seconds,query);
  const showDemoAnswer=demoGlossaryAvailable(demo,matches,query);
  if(!matches.length){$("aiStatus").textContent="No watched dialogue matches your question.";return;}
  let endpoint;
  try{
    endpoint=new URL($("endpoint").value);
    if(endpoint.username||endpoint.password||endpoint.search||endpoint.hash||endpoint.pathname!=="/"||
      !(endpoint.protocol==="https:"||(endpoint.protocol==="http:"&&["localhost","127.0.0.1"].includes(endpoint.hostname))))throw Error();
    if(!extension && endpoint.origin!==location.origin)throw Error();
  }catch(e){$("aiStatus").textContent="Use a secure server origin; web app AI requires the same origin.";return;}
  const token=$("accessToken").value.trim();
  if(token.length<24){$("aiStatus").textContent="Enter your server access token (at least 24 characters).";return;}
  const generation=++aiGeneration;
  aiCutoff=Math.floor(seconds*1000);
  const cutoff=aiCutoff;
  $("explain").disabled=true;$("aiStatus").textContent="Requesting explanation…";
  try{
    if(extension){
      const origin=endpoint.protocol+"//"+endpoint.hostname+"/*";
      const granted=await chrome.permissions.request({origins:[origin]});
      if(!granted)throw Error("Server permission declined.");
    }
    if(generation!==aiGeneration)return;
    aiController=new AbortController();
    const controller=aiController;const timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(endpoint.origin+"/api/explain",{
        method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
        signal:aiController.signal,redirect:"error",cache:"no-store",
        body:JSON.stringify({question:q,language:$("language").value,cutoff,cues:matches.map(c=>({start:c.start,end:c.end,text:c.text.slice(0,1500)}))})
      });
      const data=await response.json();
      if(!response.ok)throw Error(typeof data.detail==="string"?data.detail:"AI request failed.");
      if(generation!==aiGeneration)return;
      $("aiAnswer").textContent=String(data.answer||"No answer received.");$("aiAnswer").hidden=false;
      $("aiStatus").textContent="AI explanation from selected dialogue; verify against evidence.";
    }finally{clearTimeout(timer);}
  }catch(e){if(generation===aiGeneration)$("aiStatus").textContent=e.name==="AbortError"?"AI request timed out. Local evidence remains available.":e.message;}
  finally{if(generation===aiGeneration){$("explain").disabled=false;aiController=null;}}
};

$("videoFile").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  clearAI();epoch++;mode="local";seconds=NaN;video.pause();
  if(demo){cues=[];demo=false;query="";$("query").value="";$("source").textContent="Select matching subtitles for your own video.";}
  if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL=URL.createObjectURL(file);video.src=objectURL;video.hidden=false;$("followVideo").hidden=false;
  $("syncStatus").textContent="Local video selected. Position follows playback.";render();
};
for(const event of ["timeupdate","seeked","loadedmetadata"])video.addEventListener(event,()=>{
  if(mode==="local"){seconds=video.readyState>=1&&!video.seeking&&!video.error?video.currentTime:NaN;render();}
});
video.addEventListener("loadedmetadata",()=>{if(mode==="local"&&!video.error)$("syncStatus").textContent="Video ready · dialogue follows the player clock.";});
video.addEventListener("seeking",()=>{if(mode==="local"){seconds=NaN;render();}});
video.addEventListener("error",()=>{if(mode==="local"){seconds=NaN;$("syncStatus").textContent="This video format could not play. Choose another or set manual time.";render();}});
window.addEventListener("pagehide",event=>{video.pause();if(objectURL&&!event.persisted)URL.revokeObjectURL(objectURL);});
let boundTarget=null;
async function syncTab(){
  if(mode!=="tab"||busy)return;busy=true;const request=epoch;
  try {
    const win=await chrome.windows.getCurrent();
    const key="target:"+win.id;
    const data=await chrome.storage.session.get(key);
    const target=data[key];
    const [active]=await chrome.tabs.query({active:true,windowId:win.id});
    if(target==null || active?.id!==target)throw Error("Open VidSense from the intended video tab again.");
    boundTarget=target;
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
  chrome.tabs.onUpdated.addListener((id,info)=>{if(mode==="tab"&&id===boundTarget&&(info.status==="loading"||info.url)){epoch++;mode="manual";seconds=NaN;$("syncStatus").textContent="Page changed; reconnect or set time.";render();}});
  setInterval(syncTab,500);
}else if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")){
  navigator.serviceWorker.register("./offline.js").catch(()=>{});
}
render();

$("playDemo")?.addEventListener("click",()=>{sourceGeneration++;load(DEMO,"Original illustrated mystery",true);clearAI();epoch++;mode="local";seconds=NaN;$("manual").value="00:00:00";video.pause();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}video.src=video.canPlayType('video/webm; codecs="vp9"')?"sample-scene.webm":"sample-scene.mp4";video.hidden=false;$("followVideo").hidden=false;$("localPlayer").open=true;$("syncStatus").textContent="Sample video · play or seek; dialogue follows the player clock.";render();video.play().catch(()=>{$("syncStatus").textContent="Tap play to start the sample video.";});});
const resumeKey="vidsense.sample.position";
let savedSample=null;
try{const raw=sessionStorage.getItem(resumeKey);if(raw!==null&&Number.isFinite(Number(raw))&&Number(raw)>=0&&Number(raw)<=180)savedSample=Number(raw);}catch{}
$("resumeDemo").hidden=savedSample===null;
$("resumeDemo").onclick=()=>{if(savedSample===null)return;const resumeAt=savedSample;sourceGeneration++;load(DEMO,"Original illustrated mystery",true);clearAI();epoch++;mode="local";seconds=NaN;clearPlayer();video.addEventListener("loadedmetadata",()=>{if(demo&&mode==="local"&&!objectURL){video.currentTime=Math.min(resumeAt,video.duration||resumeAt);video.pause();$("syncStatus").textContent="Sample resumed at saved position. Tap play when ready.";}},{once:true});video.src=video.canPlayType('video/webm; codecs="vp9"')?"sample-scene.webm":"sample-scene.mp4";video.hidden=false;$("followVideo").hidden=false;$("localPlayer").open=true;render();};
window.addEventListener("pagehide",()=>{if(demo&&mode==="local"&&!objectURL&&Number.isFinite(video.currentTime)){try{sessionStorage.setItem(resumeKey,String(Math.min(180,Math.max(0,video.currentTime))));}catch{}}});
if(location.hash==="#demo")$("playDemo")?.click();

$("speakDemo")?.addEventListener("click",()=>{if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){$("demoVoiceStatus").textContent="Read aloud is unavailable on this device.";return;}const u=new SpeechSynthesisUtterance($("demoAnswer").textContent);u.lang="hi-IN";u.onend=()=>$("demoVoiceStatus").textContent="Reading finished.";u.onerror=()=>$("demoVoiceStatus").textContent="Device voice unavailable. Try reading the explanation onscreen.";speechSynthesis.cancel();speechSynthesis.speak(u);$("demoVoiceStatus").textContent="Speaking with device voice…";});
window.addEventListener("pagehide",()=>window.speechSynthesis?.cancel());
