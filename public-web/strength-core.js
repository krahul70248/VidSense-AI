// Self-discovery prompts, not a psychological or vocational aptitude test.
export const TRIALS=[
{id:"build",icon:"🛠️",en:"Build & solve",hi:"बनाना और हल करना",prompt:{en:"Design a paper bridge between two books. Change one part and compare how many small objects it holds. Explain what changed.",hi:"दो किताबों के बीच कागज का पुल बनाएँ। एक बदलाव करके देखें कि कितनी छोटी चीजें रख सकते हैं। समझाएँ क्या बदला।"},path:"engineering",next:{en:"Explore engineering and design.",hi:"इंजीनियरिंग और डिजाइन सीखें।"}},
{id:"logic",icon:"🧩",en:"Logic & coding",hi:"तर्क और कोडिंग",prompt:{en:"Write clear step-by-step instructions for making tea or sorting five numbers. Ask someone to follow your instructions. Improve a confusing step.",hi:"चाय बनाने या पाँच संख्याएँ क्रम में रखने के निर्देश लिखें। किसी से उनका पालन करवाएँ। अस्पष्ट निर्देश सुधारें।"},path:"coding",next:{en:"Explore programming and algorithms.",hi:"प्रोग्रामिंग और एल्गोरिदम सीखें।"}},
{id:"care",icon:"🤝",en:"Help & teach",hi:"मदद और सिखाना",prompt:{en:"Choose a simple idea you understand and explain it to someone using an example. Ask what was unclear and explain it another way.",hi:"एक सरल विचार चुनें और किसी को उदाहरण देकर समझाएँ। पूछें क्या स्पष्ट नहीं था और दूसरे तरीके से समझाएँ।"},path:"english",next:{en:"Build communication and teaching skills.",hi:"बातचीत और सिखाने का कौशल बढ़ाएँ।"}},
{id:"enterprise",icon:"💡",en:"Business & initiative",hi:"व्यवसाय और पहल",prompt:{en:"Ask a willing person about a daily frustration. Sketch one possible solution and ask whether it would help. Do not spend money or collect private details.",hi:"किसी इच्छुक व्यक्ति से रोज की एक परेशानी पूछें। समाधान का चित्र बनाएँ और पूछें क्या मदद होगी। पैसे खर्च या निजी जानकारी न लें।"},path:"business",next:{en:"Explore entrepreneurship.",hi:"उद्यमिता सीखें।"}},
{id:"nature",icon:"🌱",en:"Nature & practical science",hi:"प्रकृति और प्रयोग",prompt:{en:"Observe two safe everyday plants or places. Write or draw three differences and one question. Think of how you could check your idea without disturbing nature.",hi:"दो सुरक्षित रोजमर्रा के पौधों या जगहों को देखें। तीन अंतर और एक सवाल लिखें या चित्र बनाएँ। प्रकृति को नुकसान पहुँचाए बिना जाँचने का तरीका सोचें।"},path:"agriculture",next:{en:"Explore agriculture and life science.",hi:"खेती और जीवन विज्ञान सीखें।"}},
{id:"wonder",icon:"🔭",en:"Curiosity & research",hi:"जिज्ञासा और शोध",prompt:{en:"Pick a question about the world. Find two reliable sources. Write one thing they agree on and one thing you still want to understand.",hi:"दुनिया से जुड़ा सवाल चुनें। दो भरोसेमंद स्रोत खोजें। एक बात बताएँ जिस पर दोनों सहमत हैं और एक बात जो अभी समझना चाहते हैं।"},path:"research",next:{en:"Explore research and critical thinking.",hi:"शोध और आलोचनात्मक सोच सीखें।"}},
{id:"create",icon:"🎨",en:"Create & communicate",hi:"रचना और संवाद",prompt:{en:"Draw a three-panel story, create a short poem, or record an original explanation. Make a second version after noticing one improvement you want.",hi:"तीन चित्रों की कहानी, छोटी कविता या अपनी आवाज में व्याख्या बनाएँ। एक सुधार पहचानकर दूसरा संस्करण बनाएँ।"},path:"english",next:{en:"Explore language and effective communication.",hi:"भाषा और प्रभावी संवाद सीखें।"}},
{id:"numbers",icon:"🔢",en:"Numbers & patterns",hi:"संख्याएँ और पैटर्न",prompt:{en:"Count or sort ten everyday objects. Find a pattern and predict the next item. Explain why your prediction might be wrong.",hi:"दस रोजमर्रा की चीजें गिनें या क्रम में रखें। पैटर्न ढूँढें और अगली चीज का अनुमान लगाएँ। बताइए अनुमान गलत क्यों हो सकता है।"},path:"math",next:{en:"Explore everyday math.",hi:"रोजमर्रा का गणित सीखें।"}}
];
export const REFLECTIONS=["enjoyed","learned","again"];
export function getTrial(id){return TRIALS.find(t=>t.id===id)||null}
export function makeEntry(id,signals,note="",date=new Date()){
 if(!getTrial(id)||!Array.isArray(signals))throw Error("Choose a valid activity.");
 const selected=REFLECTIONS.filter(s=>signals.includes(s));return {id,signals:selected,note:String(note).trim().slice(0,600),date:date.toISOString()};
}
export function restoreEntries(raw){
 try{const rows=JSON.parse(raw);if(!Array.isArray(rows))return [];return rows.slice(-50).flatMap(r=>{if(!r||!getTrial(r.id)||!Array.isArray(r.signals)||typeof r.date!=="string"||!Number.isFinite(Date.parse(r.date)))return [];return [{id:r.id,signals:REFLECTIONS.filter(s=>r.signals.includes(s)),note:typeof r.note==="string"?r.note.slice(0,600):"",date:r.date}];});}catch{return []}
}
export function interestSuggestions(entries){
 // Only surface learner-selected interest, never rank capability or diagnose aptitude.
 return [...new Set(entries.filter(r=>r.signals.includes("again")||r.signals.includes("enjoyed")).map(r=>r.id))].map(getTrial).filter(Boolean);
}
