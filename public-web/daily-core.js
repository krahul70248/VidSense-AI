export const GOALS = {
  explore: [
    ["strengths.html","Try a new activity","नई गतिविधि आजमाएँ","Try one challenge and reflect on what felt interesting.","एक चुनौती आजमाएँ और सोचें कि क्या दिलचस्प लगा।"],
    ["pathways.html","Explore a practical path","अभ्यास का रास्ता खोजें","Compare two fields and choose one small project.","दो क्षेत्रों की तुलना करें और एक छोटा प्रोजेक्ट चुनें।"],
    ["discover.html","Learn something unexpected","कुछ नया सीखें","Read a topic you have never explored before.","एक ऐसा विषय पढ़ें जिसे पहले नहीं खोजा।"]
  ],
  language: [
    ["speak.html","Practice speaking","बोलने का अभ्यास","Choose a language and repeat a short phrase aloud.","भाषा चुनें और एक छोटा वाक्य बोलें।"],
    ["languages.html","Understand a new phrase","नया वाक्य समझें","Check language support and try a short translation.","भाषा समर्थन जाँचें और छोटा अनुवाद आजमाएँ।"],
    ["speak.html","Use it in a sentence","वाक्य में प्रयोग करें","Practice introducing yourself in the language you chose.","चुनी हुई भाषा में अपना परिचय देने का अभ्यास करें।"]
  ],
  knowledge: [
    ["reader.html#demo","Read a short lesson","छोटा पाठ पढ़ें","Read one passage and explain it in your own words.","एक अनुच्छेद पढ़ें और अपने शब्दों में समझाएँ।"],
    ["study.html","Recall what you know","जो सीखा उसे याद करें","Review a card or create a question from yesterday's learning.","एक कार्ड दोहराएँ या कल की सीख से सवाल बनाएँ।"],
    ["ask.html","Investigate a question","एक सवाल खोजें","Ask a question and check the available sources.","सवाल पूछें और उपलब्ध स्रोत जाँचें।"]
  ]
};
export function localDay(d=new Date()) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function normalize(raw) {
  const goal=Object.hasOwn(GOALS,raw?.goal)?raw.goal:"explore";
  const done=Array.isArray(raw?.done)?[...new Set(raw.done.filter(x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}:(explore|language|knowledge):[0-2]$/.test(x)))].sort().slice(-270):[];
  return {goal,done};
}
export function plan(goal, day, done=[]) {
  goal=Object.hasOwn(GOALS,goal)?goal:"explore";
  return GOALS[goal].map((task,i)=>{
    const id=day+":"+goal+":"+i;
    return {id,task,complete:done.includes(id)};
  });
}
