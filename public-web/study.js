import {SAMPLE,makeCard,dueCards,grade,validCards,filterCards} from "./study-core.js";
const $=id=>document.getElementById(id),key="vidsense.study.v1";
let cards=[],current=null,revealed=false,storage=true;
try{cards=validCards(JSON.parse(localStorage.getItem(key)||"[]"));}catch{storage=false;$("storageStatus").textContent="Browser storage is unavailable. Export your cards to keep them.";}
function persist(){try{localStorage.setItem(key,JSON.stringify(cards));storage=true;}catch{storage=false;}if(!storage)$("storageStatus").textContent="Cards are only in this session. Export before leaving.";}
function renderDeck(){
 const rows=filterCards(cards,$("deckSearch").value);$("deckStatus").textContent=rows.length+" of "+cards.length+" cards";
 $("deckList").replaceChildren();
 for(const card of rows){
  const item=document.createElement("details");item.className="cue";
  const summary=document.createElement("summary");summary.textContent=card.question;
  const answer=document.createElement("p");answer.textContent=card.answer;
  const source=document.createElement("p");source.textContent=card.source;
  const due=document.createElement("p");due.textContent="Next review: "+new Date(card.due).toLocaleString();
  const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="Remove card";
  remove.onclick=()=>{
   if(!window.confirm("Remove this card from your browser? Export a backup first if needed."))return;
   cards=cards.filter(c=>c.id!==card.id);persist();render();if(storage)$("storageStatus").textContent="Card removed.";
  };
  item.append(summary,answer,source,due,remove);$("deckList").append(item);
 }
}
$("deckSearch").addEventListener("input",renderDeck);
function render(){
 const due=dueCards(cards);$("metrics").textContent=cards.length+" cards · "+due.length+" due now · "+cards.reduce((n,c)=>n+c.reviews,0)+" completed reviews";
 current=due[0]||null;revealed=false;$("review").hidden=!current;$("empty").hidden=!!current;$("revealed").hidden=true;$("reveal").hidden=false;$("attempt").value="";
 if(current){$("question").textContent=current.question;$("answer").textContent=current.answer;$("source").textContent=current.source?"Reference: "+current.source:"";}
 else $("emptyText").textContent=cards.length?"You're caught up. Next review: "+new Date(Math.min(...cards.map(c=>c.due))).toLocaleString()+".":"Try the sample or create a card below.";
 $("export").disabled=!cards.length;renderDeck();
}
$("sample").onclick=()=>{const remaining=SAMPLE.filter(s=>!cards.some(c=>c.question===s.question&&c.source===s.source));if(cards.length+remaining.length>500){$("storageStatus").textContent="Card limit reached (500).";return;}for(const s of remaining)cards.push(makeCard(s.question,s.answer,s.source));persist();render();if(storage)$("storageStatus").textContent=remaining.length?"Sample cards added.":"Sample cards already in your deck.";};
$("add").onsubmit=e=>{e.preventDefault();try{if(cards.length>=500)throw Error("Card limit reached (500).");cards.push(makeCard($("q").value,$("a").value,$("ref").value));persist();e.target.reset();$("addStatus").textContent="Card added to review queue.";render();}catch(err){$("addStatus").textContent=err.message;}};
$("reveal").onclick=()=>{if(!current)return;revealed=true;$("revealed").hidden=false;$("reveal").hidden=true;$("again").focus();};
function rate(remembered){if(!current||!revealed)return;cards=cards.map(c=>c.id===current.id?grade(c,remembered):c);persist();render();}
$("again").onclick=()=>rate(false);$("remembered").onclick=()=>rate(true);
$("export").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(cards,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="vidsense-study-cards.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
try{const draft=sessionStorage.getItem("vidsense.study.draft");if(draft){$("ref").value=draft.slice(0,8000);sessionStorage.removeItem("vidsense.study.draft");$("addStatus").textContent="Source imported. Write your question and answer, then add the card.";}}catch{}
try{const raw=sessionStorage.getItem("vidsense.study.discovery");if(raw){sessionStorage.removeItem("vidsense.study.discovery");const d=JSON.parse(raw);$("q").value=d.question.slice(0,2000);$("a").value=d.answer.slice(0,8000);$("ref").value=d.source.slice(0,8000);$("addStatus").textContent="Learning card ready. Review it and select Add to review queue.";}}catch{}
render();

$("import").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>10_000_000)throw Error("Backup is too large.");const raw=JSON.parse(await f.text()),incoming=validCards(raw);if(!Array.isArray(raw)||!incoming.length||incoming.length!==raw.length)throw Error("Invalid or empty VidSense backup.");const seen=new Set(cards.map(c=>c.id));const added=incoming.filter(c=>{if(seen.has(c.id))return false;seen.add(c.id);return true;});if(cards.length+added.length>500)throw Error("Card limit exceeded (500).");cards.push(...added);persist();render();if(storage)$("storageStatus").textContent=added.length+" cards imported; existing cards were preserved.";}catch(err){$("storageStatus").textContent=err.message;}finally{e.target.value="";}};
window.addEventListener("storage",event=>{if(event.key!==key&&event.key!==null)return;try{cards=validCards(JSON.parse(event.newValue||"[]"));render();}catch{}});
setInterval(()=>{if(!current&&dueCards(cards).length)render();},30000);

try{const target=sessionStorage.getItem("vidsense.study.return");sessionStorage.removeItem("vidsense.study.return");if(["reader.html","watch.html","index.html","discover.html"].includes(target)){const a=$("returnLink");a.href=target;a.textContent="Return to "+(target==="reader.html"?"reading":target==="discover.html"?"knowledge hub":target==="index.html"?"home":"video");$("returnSource").hidden=false;const from=new URL(document.referrer||location.href);if(from.origin===location.origin&&from.pathname.split("/").pop().replace(/\.html$/,"")===target.replace(/\.html$/,""))a.onclick=e=>{if(history.length>1){e.preventDefault();history.back();}};}}catch{}
