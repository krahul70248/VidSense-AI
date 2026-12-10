import {INDIA,findLanguages} from "./translate-core.js";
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
