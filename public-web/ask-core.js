import {matchTopics} from "./discovery-core.js";
const B=(en,hi)=>({en,hi});
const ANSWERS=[
{keys:["why is the sky blue","why sky is blue","आसमान नीला क्यों","आकाश नीला क्यों"],answer:B("Sunlight contains many colours. Air molecules scatter shorter wavelengths such as blue more strongly than red, so the sky often looks blue. At sunrise or sunset, light travels through more atmosphere, changing the colours we see.","सूर्य के प्रकाश में कई रंग होते हैं। हवा के अणु छोटी तरंगदैर्घ्य वाली नीली रोशनी को लाल से ज्यादा बिखेरते हैं। इसलिए आसमान अक्सर नीला दिखता है। सूर्योदय या सूर्यास्त में प्रकाश वातावरण में ज्यादा दूरी तय करता है, इसलिए रंग बदलते हैं।"),topic:"space"},
{keys:["what is a qubit","what is qubit","क्यूबिट क्या है"],answer:B("A qubit is a quantum system used as a unit of information. Its state can be a superposition of two basis states. Measuring in that basis gives one of two outcomes with probabilities determined by the state.","क्यूबिट क्वांटम सूचना की इकाई है। इसकी अवस्था दो आधार अवस्थाओं का सुपरपोजिशन हो सकती है। उस आधार में मापन करने पर अवस्था से निर्धारित संभावना के साथ दो परिणामों में से एक मिलता है।"),topic:"quantum"},
{keys:["what is tcp","tcp क्या है","टीसीपी क्या है"],answer:B("TCP is a transport protocol that provides an ordered, reliable byte stream between applications. It can retransmit lost data and control how much data is sent at once.","टीसीपी एक ट्रांसपोर्ट प्रोटोकॉल है जो अनुप्रयोगों के बीच क्रमबद्ध, भरोसेमंद बाइट स्ट्रीम देता है। यह खोया डेटा फिर भेज सकता है और भेजे जाने वाले डेटा की मात्रा नियंत्रित करता है।"),topic:"internet"},
{keys:["what is artificial intelligence","what is ai","एआई क्या है","कृत्रिम बुद्धिमत्ता क्या है"],answer:B("Artificial intelligence is a broad field of computer systems designed to perform tasks that may require human-like reasoning, perception or language. Some systems learn patterns from examples; others use rules or search. Their outputs can be wrong and should be checked.","कृत्रिम बुद्धिमत्ता ऐसे कंप्यूटर सिस्टम का व्यापक क्षेत्र है जो तर्क, पहचान या भाषा जैसे काम करते हैं। कुछ उदाहरणों से पैटर्न सीखते हैं, कुछ नियम या खोज इस्तेमाल करते हैं। इनके उत्तर गलत भी हो सकते हैं, इसलिए जाँच जरूरी है।"),topic:"ai"},
{keys:["how to choose a career","how do i choose my career","करियर कैसे चुनें","अपना रास्ता कैसे खोजें"],answer:B("Explore rather than label yourself. Try small activities in two or three fields, record what interests you, learn a little more and seek feedback from someone you trust. Difficulty in one subject is not a verdict on your ability. Do not make a major course or job decision based only on an app.","खुद पर ठप्पा लगाने की जगह खोजें। दो या तीन क्षेत्रों में छोटे अभ्यास करें, रुचि लिखें, थोड़ा और सीखें और भरोसेमंद व्यक्ति से प्रतिक्रिया लें। किसी विषय में कठिनाई आपकी क्षमता का फैसला नहीं है। बड़े पढ़ाई या नौकरी के निर्णय केवल ऐप पर आधारित न करें।"),path:"pathways.html"},
{keys:["what is business administration","business administration क्या है","व्यवसाय प्रशासन क्या है"],answer:B("Business administration is the study and practice of organizing people, resources, processes and decisions to achieve an organization's goals. It includes management, operations, marketing, finance and communication. You can explore it through a small project without abandoning your current studies.","व्यवसाय प्रशासन संगठन के लक्ष्य पूरे करने के लिए लोगों, संसाधनों, प्रक्रियाओं और निर्णयों का प्रबंधन है। इसमें प्रबंधन, संचालन, विपणन, वित्त और संवाद शामिल हैं। मौजूदा पढ़ाई छोड़े बिना छोटे प्रोजेक्ट से इसे आजमा सकते हैं।"),path:"pathways.html#management"}
];
const normal=s=>String(s||"").normalize("NFC").toLocaleLowerCase().trim().replace(/[?？！।.!]+$/u,"").trim();
export function localQuestion(question){const q=normal(question);const known=ANSWERS.find(a=>a.keys.some(k=>normal(k)===q));return {known:known||null,topics:matchTopics(question).slice(0,3)}}
export function wikiUrl(query,lang){const q=String(query||"").trim();if(!q||q.length>220)throw Error("Enter a search phrase of 1–220 characters.");if(!["en","hi"].includes(lang))throw Error("Unsupported source language.");const u=new URL("https://"+lang+".wikipedia.org/w/api.php");u.search=new URLSearchParams({action:"query",generator:"search",gsrsearch:q,gsrnamespace:"0",gsrlimit:"4",prop:"extracts|info",exintro:"1",explaintext:"1",exchars:"600",exlimit:"max",inprop:"url",format:"json",formatversion:"2",origin:"*"});return u.toString()}
export function normalizeWiki(data,lang){
 if(!["en","hi"].includes(lang))throw Error("Unsupported source language.");
 if(data?.error)throw Error("Source service returned an error.");
 const pages=data?.query?.pages;
 if(!pages)return [];
 if(!Array.isArray(pages))throw Error("Invalid source response.");
 const rank=p=>Number.isFinite(p.index)?p.index:Number.POSITIVE_INFINITY;
 const valid=pages.filter(p=>p&&Number.isSafeInteger(p.pageid)&&p.pageid>0&&
   typeof p.title==="string"&&p.title.trim()&&typeof p.extract==="string"&&p.extract.trim())
   .sort((a,b)=>rank(a)-rank(b));
 const seen=new Set(), results=[];
 for(const p of valid){
  if(seen.has(p.pageid))continue;
  seen.add(p.pageid);
  results.push({title:p.title.trim().slice(0,180),extract:p.extract.slice(0,650),url:"https://"+lang+".wikipedia.org/?curid="+p.pageid});
  if(results.length===4)break;
 }
 return results;
}
