import {validCards,dueCards} from "./study-core.js";
import {TOPICS,matchTopics,getTopic,selectResources,DAILY_KEY,localDay,dailyHistory,planDaily,DAILY_PROJECTS} from "./discovery-core.js";
import {PERSONAS} from "./knowledge-core.js";
import {registerOffline} from "./offline-register.js";
const $=id=>document.getElementById(id);
const strings={en:{heading:"Learn in the way that feels right.",intro:"Listen, understand, practice, and discover what to learn next. No prior education required.",choose:"Choose what you want to learn",searchLabel:"Search your interest (English or Hindi)",languageLabel:"Lesson language",levelLabel:"Learning level",listenWelcome:"🔊 Listen to instructions",listenLesson:"🔊 Listen to lesson",listenQuestion:"🔊 Listen to question",listenAnswer:"🔊 Listen to answer",stopLesson:"Stop",readLesson:"Open full reader",practiceTitle:"Practice one question",reveal:"Show answer",saveCard:"Save to study cards",resourcesTitle:"What to learn next",resourceNote:"Curated links from the original publishers. Some require internet, sign-in or a separate certificate fee.",otherTitle:"Bring your own content"},hi:{heading:"अपने तरीके से सीखें।",intro:"सुनें, समझें, अभ्यास करें और आगे क्या सीखना है जानें। पढ़ाई का पिछला अनुभव जरूरी नहीं।",choose:"क्या सीखना चाहते हैं?",searchLabel:"अपनी रुचि खोजें (हिन्दी या अंग्रेज़ी)",languageLabel:"पाठ की भाषा",levelLabel:"सीखने का स्तर",listenWelcome:"🔊 निर्देश सुनें",listenLesson:"🔊 पाठ सुनें",listenQuestion:"🔊 सवाल सुनें",listenAnswer:"🔊 जवाब सुनें",stopLesson:"रोकें",readLesson:"रीडर में खोलें",practiceTitle:"एक सवाल का अभ्यास",reveal:"उत्तर देखें",saveCard:"अभ्यास कार्ड सहेजें",resourcesTitle:"आगे क्या सीखें",resourceNote:"मूल प्रकाशकों के चुने हुए संसाधन। कुछ के लिए इंटरनेट, साइन-इन या अलग प्रमाणपत्र शुल्क चाहिए हो सकता है।",otherTitle:"अपनी सामग्री लाएँ"}};
let current=null,voiceEpoch=0,history=[],daily=null;
try{history=dailyHistory(JSON.parse(localStorage.getItem(DAILY_KEY)||"[]"));const interest=localStorage.getItem("vidsense.discovery.interest");if(Object.hasOwn(PERSONAS,interest))$("persona").value=interest;}catch{}
function persistDaily(){try{localStorage.setItem(DAILY_KEY,JSON.stringify(history));return true}catch{return false}}
function renderDaily(){
 const interest=$("persona").value,hi=lang==="hi";
 daily=planDaily({day:localDay(),interest,eligible:PERSONAS[interest],history});if(!daily)return;
 const topic=getTopic(daily.topic);
 $("dailyHeading").textContent=hi?"आज की सीखने की योजना":"Your daily learning plan";
 $("dailySummary").textContent=(daily.complete?(hi?"आज का अभ्यास पूरा: ":"Today's practice complete: "):(hi?"आज सीखें: ":"Learn today: "))+topic[lang]+(hi?" · लगभग 10 मिनट: पढ़ें, अभ्यास करें, आज़माएँ।":" · about 10 minutes: understand, recall, apply.");
 let count=0;try{count=dueCards(validCards(JSON.parse(localStorage.getItem("vidsense.study.v1")||"[]"))).length}catch{}
 $("dailyDue").textContent=hi?count+" कार्ड दोहराने हैं।":count+" saved cards due for review.";
 $("dailyOpen").textContent=hi?"आज का पाठ खोलें":"Start today's lesson";
 $("dailyReview").textContent=hi?"कार्ड दोहराएँ":"Review saved cards";
 renderDailyProject();
}
function renderDailyProject(){
 const hi=lang==="hi",applicable=current&&daily&&current.id===daily.topic;
 $("dailyProject").hidden=!applicable;if(!applicable)return;
 $("dailyProjectTitle").textContent=hi?"असल ज़िंदगी में आज़माएँ":"Try it in real life";
 $("dailyProjectText").textContent=DAILY_PROJECTS[current.id][hi?1:0];
 $("dailyProjectHint").textContent=hi?"अभ्यास करके अपने शब्दों में समझाएँ कि क्या सीखा।":"Try the activity, then explain what you learned in your own words.";
 $("dailyComplete").textContent=hi?"आज का अभ्यास पूरा करें":"Mark today's practice complete";
 $("dailyComplete").disabled=daily.complete;
 $("dailyResearch").textContent=hi?"संबंधित शोध देखें":"Explore related research";
 $("dailyCompleteStatus").textContent=daily.complete?(hi?"आज पूरा किया।":"Completed today."):"";
}
function openDaily(){
 if(!daily)return;
 history=dailyHistory([...history,daily]);persistDaily();$("topicSearch").value="";
 choose(getTopic(daily.topic));renderDaily();
}

let lang="en";try{lang=localStorage.getItem("vidsense.discovery.lang")==="hi"?"hi":"en"}catch{}
$("lessonLanguage").value=lang;
function stop(){voiceEpoch++;window.speechSynthesis?.cancel()}
function speak(text,status){stop();const epoch=voiceEpoch;const output=$(status);if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){output.textContent=lang==="hi"?"यहाँ आवाज़ उपलब्ध नहीं है।":"Device speech is unavailable.";return;}const requested=lang==="hi"?"hi-IN":"en-US";const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith(lang));if(voices.length&&!voice){output.textContent=lang==="hi"?"हिन्दी आवाज़ उपलब्ध नहीं है।":"A matching voice is unavailable.";return;}const u=new SpeechSynthesisUtterance(text);u.lang=requested;if(voice)u.voice=voice;u.rate=.85;u.onend=()=>{if(epoch===voiceEpoch)output.textContent=lang==="hi"?"पूरा हुआ।":"Finished."};u.onerror=()=>{if(epoch===voiceEpoch)output.textContent=lang==="hi"?"आवाज़ उपलब्ध नहीं है।":"Voice unavailable; try another device."};try{speechSynthesis.speak(u);output.textContent=lang==="hi"?"सुन रहे हैं…":"Playing…"}catch{output.textContent="Device voice unavailable."}}
function renderTopics(){const q=$("topicSearch").value.trim();const eligible=PERSONAS[$("persona").value];const matches=(q?matchTopics(q):TOPICS).filter(t=>q||!eligible||eligible.includes(t.id));$("topicGrid").replaceChildren();$("searchStatus").textContent=q&&!matches.length?(lang==="hi"?"यह विषय अभी सूची में नहीं है। अपनी सामग्री रीडर में खोलें।":"No curated topic matches. Bring your own text to the reader below."):"";for(const t of matches){const btn=document.createElement("button");btn.className="topic-button";btn.type="button";btn.setAttribute("aria-pressed",String(current?.id===t.id));const icon=document.createElement("span");icon.textContent=t.icon;icon.setAttribute("aria-hidden","true");btn.append(icon,document.createTextNode(t[lang]));btn.onclick=()=>choose(t);$("topicGrid").append(btn)}}
function renderLesson(){if(!current)return;$("lesson").hidden=false;$("lessonTitle").textContent=current[lang];$("lessonText").textContent=current.lesson[lang];$("practiceQuestion").textContent=current.question[lang];$("answerText").textContent=current.answer[lang];$("practiceAnswer").hidden=true;$("reveal").disabled=false;$("saveStatus").textContent="";$("lessonVoice").textContent="";$("resources").replaceChildren();for(const [type,publisher,title,url,level] of selectResources(current,$("level").value)){const a=document.createElement("article");a.className="resource-card";const tag=document.createElement("p");tag.textContent=type+" · "+publisher;const h=document.createElement("h4");h.textContent=title;const note=document.createElement("p");note.textContent=level==="beginner"?"Start here / शुरुआती":"Go deeper / आगे सीखें";const link=document.createElement("a");link.className="secondary";link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=lang==="hi"?"मूल स्रोत खोलें":"Open original source";a.append(tag,h,note,link);$("resources").append(a)}}
function choose(t){stop();current=t;renderTopics();renderLesson();$("researchTopic").value=t.en;renderDailyProject();$("lesson").scrollIntoView({block:"start"});$("lessonTitle").setAttribute("tabindex","-1");$("lessonTitle").focus({preventScroll:true});}
function localize(){stop();lang=$("lessonLanguage").value;document.documentElement.lang=lang;try{localStorage.setItem("vidsense.discovery.lang",lang)}catch{}$("personaLabel").textContent=lang==="hi"?"रुचि के अनुसार चुनें":"Explore by interest";for(const [id,value] of Object.entries(strings[lang]))$(id).textContent=value;renderTopics();renderLesson();renderDaily();}
$("persona").onchange=()=>{try{localStorage.setItem("vidsense.discovery.interest",$("persona").value)}catch{}renderTopics();renderDaily()};
$("dailyTopic").onclick=openDaily;$("dailyOpen").onclick=openDaily;
$("dailyComplete").onclick=()=>{if(!daily||current?.id!==daily.topic)return;daily={...daily,complete:true};history=dailyHistory([...history,daily]);const saved=persistDaily();renderDaily();if(!saved)$("dailyCompleteStatus").textContent=lang==="hi"?"इस सत्र में पूरा; ब्राउज़र में सहेजा नहीं गया।":"Completed for this session; browser storage unavailable."};
$("lessonLanguage").onchange=localize;$("topicSearch").oninput=renderTopics;$("level").onchange=renderLesson;
$("listenWelcome").onclick=()=>speak(strings[lang].intro+" "+strings[lang].choose,"voiceStatus");
$("listenLesson").onclick=()=>current&&speak(current.lesson[lang],"lessonVoice");$("stopLesson").onclick=()=>{stop();$("lessonVoice").textContent=lang==="hi"?"रोक दिया।":"Stopped."};
$("listenQuestion").onclick=()=>current&&speak(current.question[lang],"lessonVoice");$("listenAnswer").onclick=()=>current&&speak(current.answer[lang],"lessonVoice");
$("reveal").onclick=()=>{$("practiceAnswer").hidden=false;$("reveal").disabled=true;};
$("readLesson").onclick=()=>{if(!current)return;try{sessionStorage.setItem("vidsense.discovery.read",JSON.stringify({id:current.id,lang}));location.href="reader.html#discovery"}catch{$("saveStatus").textContent="Unable to transfer this lesson. Copy the text manually."}};
$("saveCard").onclick=()=>{if(!current)return;try{sessionStorage.setItem("vidsense.study.discovery",JSON.stringify({question:current.question[lang],answer:current.answer[lang],source:current[lang]+" · Original VidSense lesson"}));location.href="study.html"}catch{$("saveStatus").textContent="Unable to transfer to study. Use the text above."}};
window.addEventListener("pagehide",stop);localize();const hash=location.hash.slice(1);if(getTopic(hash))choose(getTopic(hash));registerOffline().catch(()=>{});
