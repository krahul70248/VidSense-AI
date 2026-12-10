// Original introductory lessons; external resources are attributed links, not republished content.
import {EXPLORE_TOPICS} from "./knowledge-core.js";
export const TOPICS=[
{id:"internet",icon:"🌐",en:"Internet & networking",hi:"इंटरनेट और नेटवर्क",keys:["internet","network","networking","tcp","packet","wifi","इंटरनेट","नेटवर्क","पैकेट"],lesson:{en:"Imagine sending a letter in several small envelopes. On a network, information travels in small pieces called packets. TCP helps deliver bytes reliably and in order. If data is lost, TCP can send it again.",hi:"सोचिए कि आप एक चिट्ठी को छोटे लिफाफों में भेज रहे हैं। इंटरनेट पर जानकारी छोटे हिस्सों में जाती है, जिन्हें पैकेट कहते हैं। टी सी पी जानकारी सही क्रम में पहुँचाने में मदद करता है। खोया डेटा फिर भेजा जा सकता है।"},question:{en:"Why might a missing piece need to be sent again?",hi:"खोया हुआ हिस्सा फिर क्यों भेजना पड़ सकता है?"},answer:{en:"So the receiver can reconstruct the complete information reliably.",hi:"ताकि पाने वाले को पूरी जानकारी सही तरीके से मिल सके।"},resources:[["Start here","Khan Academy","How the Internet works","https://www.khanacademy.org/computing/code-org/computers-and-the-internet/internet-works","beginner"],["Explore further","Khan Academy","The Internet — AP Computer Science Principles","https://www.khanacademy.org/computing/ap-computer-science-principles/the-internet?open=1","deeper"]]},
{id:"coding",icon:"💻",en:"Programming & problem solving",hi:"प्रोग्रामिंग और समस्या हल करना",keys:["programming","python","coding","algorithm","code","computer science","प्रोग्रामिंग","कोड","पायथन"],lesson:{en:"A program is a list of instructions a computer can follow. An algorithm is a way to solve a problem step by step. Start with a small task, test the result, and improve the instructions.",hi:"प्रोग्राम कंप्यूटर के लिए निर्देशों की सूची है। एल्गोरिदम किसी समस्या को कदम दर कदम हल करने का तरीका है। एक छोटे काम से शुरू करें, परिणाम जाँचें और निर्देश सुधारें।"},question:{en:"What should you do after writing a small program?",hi:"छोटा प्रोग्राम लिखने के बाद क्या करना चाहिए?"},answer:{en:"Test its result and improve the instructions if needed.",hi:"परिणाम जाँचें और जरूरत हो तो निर्देश सुधारें।"},resources:[["Book","OpenStax","Introduction to Python Programming","https://openstax.org/details/books/introduction-python-programming","beginner"],["Video course","Harvard CS50","CS50x — Week 0: Scratch","https://cs50.harvard.edu/x/weeks/0/","beginner"],["Full course","Harvard CS50","Introduction to Computer Science","https://cs50.harvard.edu/x/","deeper"],["University lectures","MIT OpenCourseWare","Introduction to CS and programming using Python","https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/video_galleries/lecture-videos/","beginner"]]},
{id:"math",icon:"🔢",en:"Everyday math",hi:"रोज़मर्रा का गणित",keys:["math","mathematics","arithmetic","fraction","fractions","numbers","addition","गणित","संख्या","जोड़","भिन्न"],lesson:{en:"Math helps with shopping, time and sharing. If four friends share eight oranges equally, each gets two. Division means finding equal groups or equal shares. Try this with objects you can count.",hi:"गणित खरीदारी, समय और चीजें बाँटने में मदद करता है। अगर चार दोस्तों में आठ संतरे बराबर बाँटें, तो हर दोस्त को दो संतरे मिलेंगे। भाग देने का मतलब बराबर समूह या हिस्सा बनाना है। गिनने वाली चीजों से अभ्यास करें।"},question:{en:"If 12 apples are shared equally by 3 people, how many each?",hi:"तीन लोगों में बारह सेब बराबर बाँटें तो हर एक को कितने मिलेंगे?"},answer:{en:"4 apples each.",hi:"हर व्यक्ति को चार सेब।"},resources:[["Practice & video","Khan Academy","Arithmetic","https://www.khanacademy.org/math/arithmetic","beginner"],["Book","OpenStax","Prealgebra 2e","https://openstax.org/details/books/prealgebra-2e","deeper"]]},
{id:"english",icon:"💬",en:"Everyday English",hi:"रोज़मर्रा की अंग्रेज़ी",keys:["english","language learning","conversation","speaking","listening","अंग्रेजी","अंग्रेज़ी","बोलना"],lesson:{en:"Start with useful phrases. Hello means a greeting. Thank you means expressing gratitude. Speak slowly, listen, and repeat. You don't need perfect grammar to begin communicating.",hi:"उपयोगी वाक्यों से शुरुआत करें। हेलो का मतलब नमस्ते है। थैंक यू का मतलब धन्यवाद है। धीरे बोलें, सुनें और दोहराएँ। बातचीत शुरू करने के लिए पूरी व्याकरण आना जरूरी नहीं है।"},question:{en:"What phrase can you use to express gratitude?",hi:"आभार जताने के लिए अंग्रेज़ी में क्या कह सकते हैं?"},answer:{en:"Thank you.",hi:"थैंक यू।"},resources:[["Audio lessons","British Council","A1 beginner listening","https://learnenglish.britishcouncil.org/free-resources/listening/a1","beginner"]]},
{id:"science",icon:"🌱",en:"Life science",hi:"जीवन विज्ञान",keys:["science","biology","cell","cells","plant","organism","विज्ञान","जीव","कोशिका","पौधा"],lesson:{en:"Living things are made of cells. Some organisms have one cell; others have many. Different cells can perform different jobs. A plant's leaves help it produce sugars using light, water and carbon dioxide.",hi:"जीवित चीजें कोशिकाओं से बनी होती हैं। कुछ जीवों में एक कोशिका होती है और कुछ में कई। अलग कोशिकाएँ अलग काम करती हैं। पौधे के पत्ते प्रकाश, पानी और कार्बन डाइऑक्साइड की मदद से शर्करा बनाते हैं।"},question:{en:"What are living things made of?",hi:"जीवित चीजें किससे बनी होती हैं?"},answer:{en:"Cells.",hi:"कोशिकाओं से।"},resources:[["Course","Khan Academy","Biology","https://www.khanacademy.org/science/biology","beginner"],["Book","OpenStax","Biology 2e","https://openstax.org/details/books/biology-2e","deeper"]]},
{id:"safety",icon:"🛡️",en:"Digital confidence",hi:"डिजिटल सुरक्षा",keys:["online safety","phishing","scam","password","otp","fraud","digital safety","ऑनलाइन सुरक्षा","धोखा","पासवर्ड","ओटीपी"],lesson:{en:"A surprising message may ask you to click a link or share a password. Pause. Verify through the service's official app or website instead. Never share a one-time password with an unexpected caller.",hi:"अचानक आया संदेश आपको लिंक खोलने या पासवर्ड देने को कह सकता है। पहले रुकें। सेवा के आधिकारिक ऐप या वेबसाइट से जाँचें। अनजान फोन करने वाले को वन टाइम पासवर्ड न दें।"},question:{en:"What can you do before opening a surprising link?",hi:"अचानक आए लिंक को खोलने से पहले क्या कर सकते हैं?"},answer:{en:"Verify the request using the official service independently.",hi:"आधिकारिक सेवा से अलग से अनुरोध की जाँच करें।"},resources:[["Reference","US Federal Trade Commission","Recognize and avoid phishing","https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams","beginner"],["Learning course","Khan Academy / Code.org","Computers, AI and online security","https://www.khanacademy.org/computing/code-org","deeper"]]}
,...EXPLORE_TOPICS];
const normal=s=>String(s||"").normalize("NFC").toLocaleLowerCase();
export function matchTopics(text,topics=TOPICS){
 const source=normal(text);if(!source.trim())return [];
 const words=new Set(source.match(/[\p{L}\p{M}\p{N}]+/gu)||[]);
 return topics.map(topic=>({topic,score:topic.keys.reduce((sum,key)=>sum+(key.includes(" ")?source.includes(normal(key)):words.has(normal(key))?true:false),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.topic.id.localeCompare(b.topic.id)).map(x=>x.topic);
}
export function getTopic(id){return TOPICS.find(t=>t.id===id)||null}
export function selectResources(topic,level){if(!topic)return [];return level==="deeper"?[...topic.resources].sort((a,b)=>Number(b[4]==="deeper")-Number(a[4]==="deeper")):[...topic.resources].sort((a,b)=>Number(b[4]==="beginner")-Number(a[4]==="beginner"))}

// Local, learner-controlled daily practice. Not an assessment or AI-generated recommendation.
export const DAILY_KEY="vidsense.daily.learning.v1";
export function localDay(date=new Date()){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
export function dailyHistory(raw){
 if(!Array.isArray(raw))return [];
 const byDay=new Map();
 for(const item of raw.slice(-180)){
  if(!item||typeof item.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(item.day)||!getTopic(item.topic)||!["all","curious","student","business","farming"].includes(item.interest))continue;
  byDay.set(item.day+"|"+item.interest,{day:item.day,topic:item.topic,interest:item.interest,complete:item.complete===true});
 }
 return [...byDay.values()].slice(-180);
}
export function planDaily({day,interest="all",eligible=null,history=[]}){
 const choices=TOPICS.filter(t=>!eligible||eligible.includes(t.id));if(!choices.length)return null;
 const rows=dailyHistory(history);const existing=rows.find(r=>r.day===day&&r.interest===interest&&choices.some(t=>t.id===r.topic));if(existing)return existing;
 const lastSeen=id=>rows.filter(r=>r.topic===id&&r.day<day&&r.complete).map(r=>r.day).sort().at(-1)||"";
 const order=eligible||TOPICS.map(t=>t.id);
 const pick=[...choices].sort((a,b)=>lastSeen(a.id).localeCompare(lastSeen(b.id))||order.indexOf(a.id)-order.indexOf(b.id))[0];
 return {day,topic:pick.id,interest,complete:false};
}
export const DAILY_PROJECTS={
 internet:["Draw a journey from your phone to a website; mark where lost data might be resent.","फ़ोन से वेबसाइट तक डेटा का रास्ता बनाइए; खोया डेटा कहाँ फिर भेजा जा सकता है, दिखाइए।"],
 coding:["Write steps for sorting five numbers, then test with another set.","पाँच संख्याएँ क्रम में लगाने के निर्देश लिखें और दूसरे उदाहरण पर जाँचें।"],
 math:["Compare the unit price of two imaginary shop packs and explain your calculation.","दुकान के दो काल्पनिक पैकेटों की प्रति इकाई कीमत निकालें और समझाएँ।"],
 english:["Write a three-line introduction, then say it aloud if you feel comfortable.","तीन पंक्तियों में परिचय लिखें और सहज हों तो बोलें।"],
 science:["Compare two everyday plants; write three observations and one question.","दो सामान्य पौधों की तुलना करें; तीन अवलोकन और एक सवाल लिखें।"],
 safety:["Invent a suspicious message and identify three warning signs without opening any links.","एक काल्पनिक संदिग्ध संदेश बनाकर तीन चेतावनी संकेत पहचानें; लिंक न खोलें।"],
 business:["Choose a daily problem and sketch a solution; ask a willing person whether it would help.","रोज़ की समस्या चुनकर समाधान बनाएँ; इच्छुक व्यक्ति से पूछें क्या उपयोगी होगा।"],
 ai:["Choose a small prediction task; list useful examples and cases where predictions might fail.","एक छोटा अनुमान कार्य चुनें; उपयोगी उदाहरण और गलत अनुमान के मामले लिखें।"],
 quantum:["Draw a comparison of a classical bit and a qubit; label what the comparison cannot explain.","बिट और क्यूबिट की तुलना के चित्र बनाएँ और उसकी सीमाएँ लिखें।"],
 agriculture:["Compare two hypothetical watering plans and list what measurements would help you decide.","सिंचाई की दो काल्पनिक योजनाएँ तुलना करें और निर्णय के लिए ज़रूरी माप लिखें।"],
 space:["Draw the Earth–Moon system and list one question to check against an official science source.","पृथ्वी–चंद्रमा प्रणाली का चित्र बनाकर आधिकारिक विज्ञान स्रोत से जाँचने का सवाल लिखें।"],
 engineering:["Build a paper bridge and compare two designs using small objects.","कागज़ का पुल बनाकर छोटी चीज़ों से दो डिज़ाइन की तुलना करें।"],
 economy:["Create a fictional household budget and discuss one trade-off.","एक काल्पनिक घरेलू बजट बनाएँ और किसी एक समझौते पर विचार करें।"],
 research:["Compare two original sources; note one agreement and one remaining question.","दो मूल स्रोतों की तुलना करें; एक सहमति और एक बाकी सवाल लिखें।"]
};
