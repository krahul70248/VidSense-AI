export const DAY=86400000;
export const SAMPLE=[
{question:"What does TCP do when a packet is lost?",answer:"TCP can retransmit lost data so the receiver gets a reliable, ordered byte stream.",source:"Networking demo · reliability"},
{question:"Explain TCP reliability using the missing-page analogy. What is the limitation of this analogy?",answer:"A missing book page is requested again before reading in order. TCP uses sequence numbers and acknowledgments rather than literal pages.",source:"Networking demo · analogy"},
{question:"Why might a file download need reliable delivery?",answer:"Missing or incorrectly ordered bytes can corrupt a file. A reliable transport helps deliver the complete byte stream in order.",source:"Networking demo · application"}
];
export function makeCard(q,a,source="",now=Date.now(),id=crypto.randomUUID()){
  q=q.trim();a=a.trim();source=source.trim();
  if(!q||!a||q.length>2000||a.length>8000||source.length>8000)throw Error("Enter a question and answer within the character limits.");
  return {id,question:q,answer:a,source,due:now,level:0,reviews:0};
}
export function dueCards(cards,now=Date.now()){return cards.filter(c=>c.due<=now).sort((a,b)=>a.due-b.due);}
export function grade(c,remembered,now=Date.now()){
 const level=remembered?Math.min(5,c.level+1):0;
 const delay=remembered?[0,1,3,7,14,30][level]*DAY:10*60*1000;
 return {...c,level,due:now+delay,reviews:Math.min(Number.MAX_SAFE_INTEGER,c.reviews+1)};
}
export function validCards(raw){
 if(!Array.isArray(raw)||raw.length>500)return [];
 const seen=new Set();
 return raw.filter(c=>{
  if(!c||typeof c.id!=="string"||!c.id.trim()||seen.has(c.id)||
     typeof c.question!=="string"||!c.question.trim()||c.question.length>2000||
     typeof c.answer!=="string"||!c.answer.trim()||c.answer.length>8000||
     typeof c.source!=="string"||c.source.length>8000||
     !Number.isSafeInteger(c.due)||Math.abs(c.due)>8.64e15||
     !Number.isInteger(c.level)||c.level<0||c.level>5||
     !Number.isSafeInteger(c.reviews)||c.reviews<0)return false;
  seen.add(c.id);return true;
 });
}
