import {PHRASES,LANGUAGES,phraseAt,readingAid,compareAttempt,validProgress,speechErrorMessage,speechLocale,waitForSpeechVoice} from "./speak-core.js";
import {deviceTranslate,validCode,pairAvailability} from "./translate-core.js";
import {registerOffline} from "./offline-register.js";
const $=id=>document.getElementById(id);let index=0,current="",gen=0,controller=null,recognition=null,utterance=null,voiceTimer=null,micTimer=null,voiceRequest=0;
let progress={};try{progress=validProgress(JSON.parse(localStorage.getItem("vidsense.speak.progress")||"{}"))}catch{}
for(const [code,name] of LANGUAGES){$("knownLang").append(new Option(name,code));$("targetLang").append(new Option(name,code));}
$("targetLang").append(new Option("Other language code / अन्य भाषा","other"));$("knownLang").value="hi";$("targetLang").value="zh";
const target=()=> $("targetLang").value==="other"?validCode($("customCode").value):$("targetLang").value;
const pair=()=> $("knownLang").value+":"+target();
function stopVoice(){voiceRequest++;if(voiceTimer)clearTimeout(voiceTimer);voiceTimer=null;utterance=null;window.speechSynthesis?.cancel();$("stopPhrase").hidden=true;}
function stopMic(){if(micTimer)clearTimeout(micTimer);micTimer=null;const old=recognition;recognition=null;try{old?.abort()}catch{}$("mic").disabled=false;$("stopMic").hidden=true;}
function clear(){gen++;controller?.abort();controller=null;stopMic();stopVoice();$("attempt").value="";$("feedback").textContent="";$("voiceState").textContent="";$("micStatus").textContent="";$("phraseBox").hidden=true;}
function showProgress(){const complete=progress[pair()]||[];$("progress").textContent=complete.length+" / "+PHRASES.length+" phrases practiced · "+complete.length+" / "+PHRASES.length+" वाक्य";$("markPractice").textContent=complete.includes(PHRASES[index].id)?"✓ Practiced / पूरा":"Mark practiced / अभ्यास पूरा";}
const situations=[["You meet someone for the first time.","आप पहली बार किसी से मिलते हैं।"],["Someone helps you.","किसी ने आपकी मदद की।"],["You did not catch what someone said.","आपको बात समझ नहीं आई।"],["The other person speaks too fast.","सामने वाला बहुत तेज बोल रहा है।"],["Ask someone to repeat a sentence.","किसी से वाक्य दोहराने को कहें।"],["You need help finding your way.","आपको रास्ता ढूँढने में मदद चाहिए।"],["Ask for the station.","स्टेशन का रास्ता पूछें।"],["Tell a new friend you are learning their language.","नए दोस्त को बताएँ कि आप उनकी भाषा सीख रहे हैं।"]];
function display(){clear();const code=target(),known=$("knownLang").value;
 $("customLabel").hidden=$("targetLang").value!=="other";current=code?phraseAt(index,code)||"":"";
 $("lessonIndex").textContent="Lesson "+(index+1)+" / "+PHRASES.length;$("lessonGroup").textContent=PHRASES[index].group;$("situation").textContent=situations[index][known==="hi"?1:0];$("meaning").textContent=phraseAt(index,known);
 $("targetPhrase").textContent=current;$("roman").textContent=readingAid(index,code)?"Reading aid: "+readingAid(index,code):"";
 $("modelNote").textContent=current?"Curated starter phrase · शुरुआती वाक्य":code?"No curated lesson for this code. Request a device translation; verify the result.":"Enter a valid language code.";
 $("generate").hidden=!!current||!code;$("generate").disabled=false;$("showPhrase").disabled=!current;$("listenPhrase").disabled=!current;$("checkAttempt").disabled=!current;$("mic").disabled=!current;
 $("markPractice").disabled=!current;$("prevPhrase").disabled=index===0;$("nextPhrase").disabled=index===PHRASES.length-1;
 $("lessonStatus").textContent=known===code?"Same language selected. Choose a different target to learn something new.":"";
 showProgress();
}
$("knownLang").onchange=()=>{index=0;display()};$("targetLang").onchange=()=>{index=0;display()};$("customCode").oninput=display;
$("prevPhrase").onclick=()=>{if(index>0){index--;display()}};$("nextPhrase").onclick=()=>{if(index<PHRASES.length-1){index++;display()}};
$("showPhrase").onclick=()=>{$("phraseBox").hidden=false};
$("retry").onclick=()=>{stopMic();stopVoice();$("attempt").value="";$("feedback").textContent="";$("micStatus").textContent="";$("voiceState").textContent="";$("attempt").focus()};
$("attempt").addEventListener("input",()=>{$("feedback").textContent="";});
$("checkAttempt").onclick=()=>{const state=compareAttempt(current,$("attempt").value,target());$("phraseBox").hidden=false;$("feedback").textContent=state==="match"?"Your words match the reference! / शब्द मेल खाते हैं। This does not score pronunciation.":state==="empty"?"Type or speak first. / पहले बोलें या लिखें।":"Your words differ from this reference. Compare both and try again. Other valid expressions may exist. / संदर्भ से मिलाएँ और फिर कोशिश करें।\nReference: "+current;};
$("markPractice").onclick=()=>{if(!current)return;const key=pair(),done=new Set(progress[key]||[]);done.add(PHRASES[index].id);progress[key]=[...done];try{localStorage.setItem("vidsense.speak.progress",JSON.stringify(progress))}catch{}showProgress();};
$("resetProgress").onclick=()=>{delete progress[pair()];try{localStorage.setItem("vidsense.speak.progress",JSON.stringify(progress))}catch{}showProgress();};
$("listenPhrase").onclick=async()=>{stopVoice();const request=voiceRequest;if(!current)return;$("phraseBox").hidden=false;const api=window.speechSynthesis,code=target();
 if(!api||!window.SpeechSynthesisUtterance){$("voiceState").textContent="Speech unavailable. Read the phrase or use a different device.";return;}
 $("voiceState").textContent="Checking device voices…";let voice;
 try{voice=await waitForSpeechVoice(api,code);}catch{voice=null;}
 if(request!==voiceRequest)return;
 if(!voice){$("voiceState").textContent="No matching voice on this device. Install or enable a voice for this language in your device settings, or continue with text practice. / इस भाषा की आवाज़ उपलब्ध नहीं।";return;}
 const u=new SpeechSynthesisUtterance(current);u.voice=voice;u.lang=voice.lang;u.rate=.8;utterance=u;$("stopPhrase").hidden=false;$("voiceState").textContent="Starting device voice…";
 u.onstart=()=>{if(utterance===u)$("voiceState").textContent="Listen and repeat. / सुनें और दोहराएँ।";};u.onend=()=>{if(utterance===u){stopVoice();$("voiceState").textContent="Speech finished. Check that you heard the sound.";}};u.onerror=()=>{if(utterance===u){stopVoice();$("voiceState").textContent="Voice failed; read the phrase instead.";}};voiceTimer=setTimeout(()=>{if(utterance===u){stopVoice();$("voiceState").textContent="No speech completion detected."; }},15000);try{api.speak(u)}catch{stopVoice();$("voiceState").textContent="Voice unavailable."}
};
$("stopPhrase").onclick=()=>{stopVoice();$("voiceState").textContent="Voice stopped."};
$("mic").onclick=()=>{stopMic();stopVoice();if(!current)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("micStatus").textContent="Speech recognition is unavailable here. Type the words instead. / लिखकर अभ्यास करें।";return;}
 let r,heardNew=false;try{r=new SR();r.lang=speechLocale(target());r.continuous=false;r.interimResults=false;recognition=r;$("feedback").textContent="";$("mic").disabled=true;$("stopMic").hidden=false;$("micStatus").textContent="Waiting for microphone permission…";r.onstart=()=>{if(recognition===r)$("micStatus").textContent="Listening. Say the phrase.";};r.onresult=e=>{if(recognition!==r)return;const heard=(e.results?.[0]?.[0]?.transcript||"").trim();if(!heard)return;heardNew=true;$("attempt").value=heard.slice(0,500);$("feedback").textContent="";$("micStatus").textContent="Words heard. Review them, then choose Check words.";};r.onerror=e=>{if(recognition===r){stopMic();$("micStatus").textContent=speechErrorMessage(e.error);}};r.onend=()=>{if(recognition===r){stopMic();if(!heardNew)$("micStatus").textContent="No new words heard. Try again or type. Any earlier text is unchanged.";}};r.start();if(recognition===r)micTimer=setTimeout(()=>{if(recognition===r){stopMic();$("micStatus").textContent="Microphone timed out. Try again or type.";}},20000)}catch{stopMic();$("micStatus").textContent="Could not start microphone. Type instead."}
};
$("stopMic").onclick=()=>{stopMic();$("micStatus").textContent="Microphone stopped."};
$("generate").onclick=async()=>{const code=target(),g=++gen;controller?.abort();const c=new AbortController();controller=c;$("generate").disabled=true;$("lessonStatus").textContent="Checking model…";const timer=setTimeout(()=>c.abort(),30000);
 try{const state=await pairAvailability(globalThis.Translator,"en",code);if(g!==gen)return;if(!["available","downloadable","downloading"].includes(state))throw Error("Device translation not confirmed for this language. Try Language Lab or a curated lesson.");const result=await deviceTranslate({api:globalThis.Translator,text:PHRASES[index].en,source:"en",target:code,signal:c.signal});if(g!==gen)return;current=result.text;$("targetPhrase").textContent=current;$("phraseBox").hidden=false;$("modelNote").textContent="Machine-translated practice phrase · verify with a fluent speaker.";for(const id of ["showPhrase","listenPhrase","checkAttempt","mic","markPractice"])$(id).disabled=false;$("lessonStatus").textContent="Practice phrase ready.";}catch(e){if(g===gen)$("lessonStatus").textContent=e.name==="AbortError"?"Translation timed out or cancelled.":e.message;}finally{clearTimeout(timer);if(g===gen){controller=null;$("generate").disabled=false;}}
};
window.addEventListener("pagehide",clear);display();registerOffline().catch(()=>{});
