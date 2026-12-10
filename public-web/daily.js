import {GOALS,normalize,localDay,plan} from "./daily-core.js";
import {registerOffline} from "./offline-register.js";
const $=id=>document.getElementById(id),key="vidsense.daily.v1";
let state=normalize(null),lang="en",available=true;
try{state=normalize(JSON.parse(localStorage.getItem(key)));lang=localStorage.getItem("vidsense.controlsLang")==="hi"?"hi":"en"}catch{available=false}
const words={heading:["Start anywhere. Grow every day.","कहीं से शुरू करें। हर दिन आगे बढ़ें।"],intro:["No experience or fixed career goal needed. Try three small actions at your own pace.","अनुभव या तय करियर लक्ष्य ज़रूरी नहीं। अपनी गति से तीन छोटे काम करें।"],choose:["What would help you today?","आज आपको किसमें मदद चाहिए?"],today:["Today's plan","आज की योजना"],privacy:["Progress is self-reported, stored in this browser and not uploaded. Skipping days is fine. No assessment or career prediction.","प्रगति आप खुद दर्ज करते हैं। यह इसी ब्राउज़र में रहती है। कुछ दिन छूट जाएँ तो ठीक है। यह परीक्षा या करियर भविष्यवाणी नहीं है।"],reset:["Clear today's progress","आज की प्रगति साफ़ करें"]};
const goals={explore:["I don't know what to learn yet","मुझे अभी नहीं पता क्या सीखना है"],language:["I want to learn a language","मैं भाषा सीखना चाहता/चाहती हूँ"],knowledge:["I want to learn and remember","मैं सीखना और याद रखना चाहता/चाहती हूँ"]};
const tr=(en,hi)=>lang==="hi"?hi:en;
const day=()=>localDay();
function save(){try{localStorage.setItem(key,JSON.stringify(state));available=true}catch{available=false}status()}
function status(){$("storageStatus").textContent=available?"":tr("Storage is unavailable; progress may be lost on reload.","स्टोरेज उपलब्ध नहीं है; पेज दोबारा खोलने पर प्रगति खो सकती है।")}
function render(){
 document.documentElement.lang=lang;$("dailyLang").value=lang;
 for(const el of document.querySelectorAll("[data-copy]"))el.textContent=tr(...words[el.dataset.copy]);
 const g=$("goals");g.replaceChildren();
 for(const id of Object.keys(GOALS)){const b=document.createElement("button");b.type="button";b.className="secondary";b.textContent=tr(...goals[id]);b.setAttribute("aria-pressed",String(state.goal===id));b.addEventListener("click",()=>{state.goal=id;save();render();g.querySelector('[aria-pressed="true"]').focus()});g.append(b)}
 const tasks=plan(state.goal,day(),state.done),list=$("tasks");list.replaceChildren();
 for(const item of tasks){const [url,en,hi,descriptionEn,descriptionHi]=item.task;const card=document.createElement("article");card.className="tool";const title=document.createElement("h3");title.textContent=tr(en,hi);const p=document.createElement("p");p.textContent=tr(descriptionEn,descriptionHi);const a=document.createElement("a");a.className="primary";a.href=url;a.textContent=tr("Open activity","गतिविधि खोलें");a.setAttribute("aria-label",tr("Open activity: ","गतिविधि खोलें: ")+title.textContent);const label=document.createElement("label"),check=document.createElement("input");check.type="checkbox";check.checked=item.complete;check.addEventListener("change",()=>{state.done=normalize({...state,done:check.checked?[...state.done,item.id]:state.done.filter(x=>x!==item.id)}).done;save();progress()});label.append(check,document.createTextNode(tr("I tried this","मैंने यह आजमाया")));card.append(title,p,a,label);list.append(card)}
 progress();status()
}
function progress(){const completed=plan(state.goal,day(),state.done).filter(x=>x.complete).length;$("bar").value=completed;$("progress").textContent=tr(completed+" of 3 activities tried", "3 में से "+completed+" गतिविधियाँ आजमाईं")+(completed===3?tr(" · Well done!"," · बहुत अच्छे!"):"")}
$("dailyLang").addEventListener("change",()=>{lang=$("dailyLang").value;try{localStorage.setItem("vidsense.controlsLang",lang)}catch{}render()});
$("reset").addEventListener("click",()=>{if(!confirm(tr("Clear today's progress for all goals?","आज के सभी लक्ष्यों की प्रगति साफ़ करें?")))return;state.done=state.done.filter(x=>!x.startsWith(day()+":"));save();render()});
window.addEventListener("storage",e=>{if(e.key===key){try{state=normalize(JSON.parse(e.newValue));render()}catch{}}});
let renderedDay=day();window.addEventListener("focus",()=>{if(renderedDay!==day()){renderedDay=day();render()}});
render();registerOffline();
