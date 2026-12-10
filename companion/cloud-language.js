/* Private companion server only. Never stores the access token or provider key. */
const panel=document.querySelector("#cloudLanguage");
if(panel && ["http:","https:"].includes(location.protocol)){
 const $=id=>panel.querySelector("#"+id);panel.hidden=false;
 let controller=null,pc=null,stream=null,callId=null,sessionToken=null,expiry=null,started=false,epoch=0;
 const status=text=>{$("cloudStatus").textContent=text};
 const token=()=>$("cloudToken").value.trim();
 async function request(path,body,signal,t=token()){
  if(t.length<24)throw Error("Enter your private companion access token.");
  const r=await fetch("/api/cloud/"+path,{method:body===undefined?"GET":"POST",headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:"no-store",redirect:"error",signal});
  const result=await r.json().catch(()=>({}));if(!r.ok)throw Error(result.detail||"Private backend unavailable.");return result;
 }
 $("cloudCheck").onclick=async()=>{try{const r=await request("capabilities");status(r.local_translation?"Local model selected; no paid provider is needed for translation. Actual model access is checked when used.":r.translation?"Provider credentials configured. Actual model access is checked when used.":"Cloud provider not configured. Free on-device tools remain available.");}catch(e){status(e.message)}};
 $("cloudTranslate").onclick=async()=>{
  controller?.abort();const c=new AbortController();controller=c;
  const raw=$("cloudText").value,source=$("cloudSource").value.trim(),target=$("cloudTarget").value.trim();
  $("cloudResult").textContent="";$("cloudTranslate").disabled=true;status("Translating with configured private backend…");
  const timer=setTimeout(()=>c.abort(),125000);
  try{const r=await request("translate",{text:raw,source,target},c.signal);if(controller===c){$("cloudResult").textContent=r.text;status(r.kind==="same"?"Same language; source unchanged." :r.kind==="local-model"?"Local AI translation ready. Check meaning with a fluent speaker.":"AI translation ready. Check meaning with a fluent speaker.");}}
  catch(e){if(controller===c)status(e.name==="AbortError"?"Translation cancelled or timed out.":e.message);}
  finally{clearTimeout(timer);if(controller===c){controller=null;$("cloudTranslate").disabled=false}}
 };
 $("cloudCancel").onclick=()=>{controller?.abort();controller=null;$("cloudTranslate").disabled=false;status("Cancelled. Original text unchanged.");};
 async function stop(message="Voice stopped.",notify=true){
  epoch++;started=false;clearTimeout(expiry);expiry=null;
  const id=callId,t=sessionToken||token();callId=null;sessionToken=null;
  stream?.getTracks().forEach(track=>track.stop());stream=null;pc?.close();pc=null;$("cloudAudio").srcObject=null;
  $("cloudStartVoice").disabled=false;$("cloudStopVoice").disabled=true;status(message);
  if(id && notify){try{await request("voice/end",{call_id:id},AbortSignal.timeout(10000),t)}catch{status(message+" Server termination could not be confirmed; session time limit remains.")}}
 }
 $("cloudStartVoice").onclick=async()=>{
  if(started)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){status("Secure microphone or WebRTC unavailable. Use text practice.");return;}
  const t=token();if(t.length<24){status("Enter your private companion access token.");return;}
  const known=$("cloudSource").value.trim(),target=$("cloudTarget").value.trim();
  if(!known||!target||known===target){status("Select two different language codes.");return;}
  const g=++epoch;started=true;$("cloudStartVoice").disabled=true;$("cloudStopVoice").disabled=false;
  const stale=()=>g!==epoch;
  try{
   const caps=await request("capabilities",undefined,AbortSignal.timeout(10000),t);
   if(!caps.voice)throw Error("Cloud voice provider not configured.");
   if(stale())return;
   status("Waiting for microphone permission…");
   const input=await navigator.mediaDevices.getUserMedia({audio:true});
   if(stale()){input.getTracks().forEach(track=>track.stop());return;}stream=input;
   const peer=new RTCPeerConnection();pc=peer;
   peer.ontrack=e=>{if(!stale()){$("cloudAudio").srcObject=e.streams[0];$("cloudAudio").play().catch(()=>status("Connected. Press play to hear the AI-generated voice."));}};
   peer.onconnectionstatechange=()=>{if(stale())return;if(peer.connectionState==="connected")status("Connected. Speak naturally; the voice is AI-generated.");if(["failed","closed","disconnected"].includes(peer.connectionState))stop("Voice connection ended.");};
   input.getTracks().forEach(track=>peer.addTrack(track,input));
   peer.createDataChannel("oai-events");
   await peer.setLocalDescription(await peer.createOffer());
   if(stale())return;
   status("Connecting to private voice provider…");
   const result=await request("voice",{sdp:peer.localDescription.sdp,known,target},AbortSignal.timeout(45000),t);
   if(stale()){await request("voice/end",{call_id:result.call_id},AbortSignal.timeout(10000),t).catch(()=>{});return;}
   callId=result.call_id;sessionToken=t;await peer.setRemoteDescription({type:"answer",sdp:result.sdp});
   expiry=setTimeout(()=>stop("Session time limit reached."),Math.max(1,result.limit_seconds)*1000);
  }catch(e){if(!stale())await stop(e.name==="NotAllowedError"?"Microphone permission denied. Use text practice.":e.message||"Voice connection failed.");}
 };
 $("cloudStopVoice").onclick=()=>stop();
 window.addEventListener("pagehide",()=>{controller?.abort();const id=callId,t=sessionToken||token();stop("Voice stopped.",false);if(id)fetch("/api/cloud/voice/end",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({call_id:id}),keepalive:true}).catch(()=>{});$("cloudToken").value="";});
}
