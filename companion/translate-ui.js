import {waitForSpeechVoice} from "./speak-core.js";
import {deviceTranslate,findLanguages,codeLabel,pairAvailability} from "./translate-core.js";
let dataPromise;
export function getLanguageData(){return dataPromise??=fetch("./languages.json").then(r=>{if(!r.ok)throw Error("Language directory unavailable.");return r.json()});}
const escText=(el,text)=>{el.textContent=text;};
export function mountTranslator(root,{getText,sourceEl}={}){
  root.innerHTML='<p class="fine">Translation uses your browser’s on-device model when supported. A model may need downloading. No automatic upload to an external translation service.</p><div class="translate-row"><div><label>Source language code<input class="lang-input" data-role="source" value="en" list="translateCodes" autocomplete="off"></label></div><div><label>Target language code<input class="lang-input" data-role="target" value="hi" list="translateCodes" autocomplete="off"></label></div></div><datalist id="translateCodes"></datalist><p class="fine" data-role="pair"></p><label>Text to translate<textarea data-role="text" rows="6" maxlength="8000" placeholder="Paste text in any script"></textarea></label><div class="actions"><button data-role="use" class="secondary" hidden>Use current passage or dialogue</button><button data-role="check" class="secondary" type="button">Check language support</button><button data-role="translate" class="primary">Translate on this device</button><button data-role="cancel" class="secondary" hidden>Cancel</button></div><p data-role="status" role="status" aria-live="polite"></p><div data-role="result" class="translated" hidden dir="auto"></div><div class="actions"><button data-role="speak" class="secondary" hidden>Listen to translation</button><button data-role="copy" class="secondary" hidden>Copy translation</button></div>';
  const q=id=>root.querySelector('[data-role="'+id+'"]');let rows=[],controller=null,generation=0,last="",copiedSource=null;
  const list=root.querySelector("datalist");
  function refresh(field){const value=field.value;list.replaceChildren();for(const r of findLanguages(rows,value).slice(0,60)){const option=document.createElement("option");option.value=r[0];option.label=r[1];list.append(option)}escText(q("pair"),codeLabel(rows,q("source").value)+" → "+codeLabel(rows,q("target").value))}
  getLanguageData().then(r=>{rows=r;refresh(q("source"))}).catch(()=>{escText(q("pair"),"Directory unavailable; enter valid language codes manually.")});
  for(const id of ["source","target"])q(id).addEventListener("input",()=>{invalidate();refresh(q(id))});
  q("text").addEventListener("input",()=>{copiedSource=null;invalidate()});
  if(sourceEl)new MutationObserver(()=>{if(copiedSource!==null&&getText()!==copiedSource){copiedSource=null;invalidate();q("text").value="";escText(q("status"),"Watched source changed; previous translation cleared.");}}).observe(sourceEl,{childList:true,subtree:true,characterData:true});
  function invalidate(){window.speechSynthesis?.cancel();generation++;controller?.abort();controller=null;last="";q("result").hidden=true;q("result").textContent="";q("speak").hidden=true;q("copy").hidden=true;q("cancel").hidden=true;q("translate").disabled=false;escText(q("status"),"");}
  if(getText){q("use").hidden=false;q("use").onclick=()=>{invalidate();const t=getText();if(!t){escText(q("status"),"Load a passage or find watched dialogue first.");return;}copiedSource=t;q("text").value=Array.from(t).slice(0,4000).join("");escText(q("status"),"Current source copied into the translator.");};}
  q("check").onclick=async()=>{invalidate();const g=generation;escText(q("status"),"Checking language pair…");const state=await pairAvailability(globalThis.Translator,q("source").value,q("target").value);if(g!==generation)return;const labels={available:"Model available for this pair.",downloadable:"Model download needed for this pair.",downloading:"Model downloading for this pair.",unavailable:"This language pair is not supported by this device.",same:"Same language; no translation needed.","no-api":"Translation interface unavailable on this device.",invalid:"Enter valid language codes.",unknown:"Could not confirm pair availability."};escText(q("status"),labels[state]);};
  q("cancel").onclick=()=>{invalidate();escText(q("status"),"Cancelled. Original text preserved.");};
  q("translate").onclick=async()=>{
    invalidate();let g=generation;const ctrl=new AbortController();controller=ctrl;q("translate").disabled=true;q("cancel").hidden=false;escText(q("status"),"Checking language pair…");
    try{const result=await deviceTranslate({api:globalThis.Translator,text:q("text").value,source:q("source").value,target:q("target").value,signal:ctrl.signal,onProgress:p=>{if(g===generation&&controller===ctrl)escText(q("status"),"Preparing language model · "+p+"%")}});
      if(g!==generation)return;last=result.text;q("result").textContent=last;q("result").hidden=false;q("speak").hidden=false;q("copy").hidden=false;escText(q("status"),result.kind==="same"?"Same source and target language; no translation performed.":"Device translation ready. Verify meaning against the original.");
    }catch(e){if(g===generation)escText(q("status"),e.name==="AbortError"?"Cancelled.":e.message||"Translation unavailable.");}
    finally{if(g===generation){q("translate").disabled=false;q("cancel").hidden=true;controller=null;}}
  };
  q("copy").onclick=async()=>{try{await navigator.clipboard.writeText(last);escText(q("status"),"Copied.");}catch{escText(q("status"),"Clipboard access unavailable. Select the translation manually.")}};
  let voiceRequest=0;
  q("speak").onclick=async()=>{
   const request=++voiceRequest,g=generation;
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){escText(q("status"),"Device speech unavailable.");return;}
   speechSynthesis.cancel();escText(q("status"),"Checking device voices…");
   let voice;try{voice=await waitForSpeechVoice(speechSynthesis,q("target").value);}catch{voice=null;}
   if(g!==generation||request!==voiceRequest)return;
   if(!voice){escText(q("status"),"A matching device voice is unavailable. Enable a voice for this language in device settings; the translation is still available.");return;}
   const u=new SpeechSynthesisUtterance(last);u.voice=voice;u.lang=voice.lang;
   const status=t=>{if(g===generation&&request===voiceRequest)escText(q("status"),t);};
   u.onstart=()=>status("Playing translation…");u.onend=()=>status("Speech finished. Check that you heard the sound.");u.onerror=()=>status("Voice unavailable.");
   try{speechSynthesis.speak(u);}catch{status("Voice unavailable.");}
  };
}
