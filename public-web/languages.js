import {INDIA,findLanguages,pairAvailability} from "./translate-core.js";
import {getLanguageData,mountTranslator} from "./translate-ui.js";
const $=id=>document.getElementById(id);
mountTranslator($("translateWidget"));
for(const [code,native,name] of INDIA){const card=document.createElement("article");card.className="language-item";const t=document.createElement("strong");t.textContent=native;t.lang=code;t.dir="auto";const s=document.createElement("span");s.textContent=name+" · "+code;card.append(t,s);$("indiaLanguages").append(card);}
let rows=[],page=0;
function render(){const filtered=findLanguages(rows,$("languageSearch").value,$("languageType").value);const total=Math.max(1,Math.ceil(filtered.length/50));page=Math.min(page,total-1);$("directoryCount").textContent=filtered.length.toLocaleString()+" matching entries · "+rows.length.toLocaleString()+" in directory";$("directoryResults").replaceChildren();for(const r of filtered.slice(page*50,page*50+50)){const li=document.createElement("li");const name=document.createElement("span");name.textContent=r[1];const code=document.createElement("code");code.textContent=r[0]+(r[2]!==r[0]?" / "+r[2]:"");li.append(name,code);$("directoryResults").append(li);}$("dirPage").textContent="Page "+(page+1)+" / "+total;$("dirPrev").disabled=page===0;$("dirNext").disabled=page===total-1;}
getLanguageData().then(r=>{rows=r;render()}).catch(()=>{$("directoryCount").textContent="Directory could not be loaded. Try again online."});
for(const id of ["languageSearch","languageType"])$(id).addEventListener("input",()=>{page=0;render()});
$("dirPrev").onclick=()=>{if(page){page--;render()}};$("dirNext").onclick=()=>{page++;render()};

if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./offline.js").catch(()=>{});

const WORLD=[["ar","العربية","Arabic"],["zh","中文","Chinese"],["es","Español","Spanish"],["fr","Français","French"],["de","Deutsch","German"],["pt","Português","Portuguese"],["ja","日本語","Japanese"],["ko","한국어","Korean"],["ru","Русский","Russian"],["sw","Kiswahili","Swahili"],["id","Bahasa Indonesia","Indonesian"],["tr","Türkçe","Turkish"]];
let auditEpoch=0;
const labels={available:"Model available",downloadable:"Download needed",downloading:"Downloading",unavailable:"Unsupported on this device","no-api":"Device API unavailable",same:"Same language",invalid:"Invalid code",unknown:"Not confirmed"};
function cancelCoverage(){auditEpoch++;$("checkIndia").disabled=false;$("checkWorld").disabled=false;$("stopCoverage").hidden=true;}
async function coverage(group){cancelCoverage();const g=auditEpoch;$("coverageResults").replaceChildren();$("checkIndia").disabled=true;$("checkWorld").disabled=true;$("stopCoverage").hidden=false;const totals={};let done=0;
 for(let start=0;start<group.length;start+=4){if(g!==auditEpoch)return;const batch=group.slice(start,start+4);$("coverageStatus").textContent="Checking "+(done+1)+"–"+(done+batch.length)+" / "+group.length+" …";const states=await Promise.all(batch.map(([code])=>pairAvailability(globalThis.Translator,"en",code)));if(g!==auditEpoch)return;for(let i=0;i<batch.length;i++){const [code,native,name]=batch[i],state=states[i];totals[state]=(totals[state]||0)+1;done++;
 const box=document.createElement("article");box.className="language-item";const title=document.createElement("strong");title.textContent=native+" · "+code;title.dir="auto";const line=document.createElement("span");line.textContent=name+" — "+labels[state];box.append(title,line);$("coverageResults").append(box);
 }}
 if(g===auditEpoch){$("coverageStatus").textContent=done+" pairs checked · "+Object.entries(totals).map(([k,v])=>v+" "+labels[k]).join(" · ");cancelCoverage();}
}
$("checkIndia").onclick=()=>coverage(INDIA);$("checkWorld").onclick=()=>coverage(WORLD);$("stopCoverage").onclick=()=>{cancelCoverage();$("coverageStatus").textContent="Check cancelled. Partial results remain visible.";};window.addEventListener("pagehide",cancelCoverage);
