import {tutor,MODES,TUTOR_LANGUAGES} from "./tutor-core.js";
export function mountTutor(root,sourceEl,{video=false}={}){
 const names={en:"English",es:"Spanish",ja:"Japanese",de:"German",fr:"French"};
 root.innerHTML='<p>Supported desktop browsers may run a real AI model on this device. The source and question should be in the chosen model language. Mobile browsers can use the private server edition or the local study tools. AI may be wrong; compare the answer with the source.</p><label>Model language <select data-t="lang"></select></label><label>Teaching mode <select data-t="mode"></select></label><label>Your question or explanation <textarea data-t="question" maxlength="2000" rows="3" placeholder="Why does this matter?"></textarea></label><div class="actions"><button data-t="run">Explain current source with device AI</button><button data-t="stop" class="secondary" hidden>Cancel tutor</button><button data-t="local" type="button" class="secondary">Practice without AI</button></div><p data-t="status" role="status"></p><div data-t="answer" class="answer" hidden dir="auto"></div><div data-t="fallback" class="answer" hidden dir="auto"></div><a href="study.html">Practice recall in Study mode</a>';
 const q=n=>root.querySelector('[data-t="'+n+'"]');for(const lang of TUTOR_LANGUAGES)q("lang").append(new Option(names[lang],lang));for(const mode of MODES)q("mode").append(new Option(mode,mode));
 let gen=0,controller=null,sourceSnapshot="";
 const source=()=>video?Array.from(sourceEl.querySelectorAll("article")).map(el=>el.innerText).join("\n\n"):sourceEl.textContent.trim();
 function clear(message=""){gen++;controller?.abort();controller=null;q("answer").hidden=true;q("answer").textContent="";q("fallback").hidden=true;q("fallback").textContent="";q("run").disabled=false;q("stop").hidden=true;q("status").textContent=message;}
 const observer=new MutationObserver(()=>{if(sourceSnapshot&&source()!==sourceSnapshot){sourceSnapshot="";clear("Source changed. Request a new explanation.");}});
 observer.observe(sourceEl,{childList:true,subtree:true,characterData:true});
 for(const name of ["lang","mode","question"])q(name).addEventListener("input",()=>clear());
 q("stop").onclick=()=>clear("Tutor cancelled.");
 const isHindi=()=>{try{return localStorage.getItem("vidsense.controlsLang")==="hi"||document.documentElement.lang==="hi"}catch{return false}};
 function practice(){const text=source();if(!text){q("status").textContent=isHindi()?"पहले पाठ या संवाद खोलें।":"Load reading or find watched dialogue first.";return;}sourceSnapshot=text;
  const heading=document.createElement("strong");heading.textContent=isHindi()?"स्थानीय अभ्यास · AI उत्तर नहीं":"Local practice · not an AI answer";
  const quote=document.createElement("p");quote.textContent=Array.from(text).slice(0,700).join("")+(Array.from(text).length>700?"…":"");
  const task=document.createElement("p");task.textContent=isHindi()?"इस अंश को अपने शब्दों में बताइए। मुख्य विचार क्या है? मूल स्रोत से अपना जवाब मिलाएँ।":"Explain this excerpt in your own words. What is the main idea? Compare your response with the original source.";
  q("fallback").replaceChildren(heading,quote,task);q("fallback").hidden=false;
 }
 q("local").onclick=()=>{clear();practice();};
 q("run").onclick=async()=>{
   clear();sourceSnapshot=source();if(!sourceSnapshot){q("status").textContent="Load reading or find watched dialogue first.";return;}
   const g=gen;controller=new AbortController();const signal=controller.signal;q("run").disabled=true;q("stop").hidden=false;q("status").textContent="Checking device AI…";
   try{const result=await tutor({api:globalThis.LanguageModel,source:Array.from(sourceSnapshot).slice(0,4000).join(""),question:q("question").value,mode:q("mode").value,language:q("lang").value,signal,onProgress:p=>{if(g===gen&&controller?.signal===signal)q("status").textContent="Preparing model · "+p+"%";}});
    if(g!==gen||source()!==sourceSnapshot)return;q("answer").textContent=result;q("answer").hidden=false;q("status").textContent="AI response · verify it against the original source.";
   }catch(e){if(g===gen){q("status").textContent=e.name==="AbortError"?"Cancelled.":e.message||"Device AI unavailable.";if(e.name!=="AbortError")practice();}}
   finally{if(g===gen){controller=null;q("run").disabled=false;q("stop").hidden=true;}}
 };
}
