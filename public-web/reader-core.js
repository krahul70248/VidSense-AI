export const READER_DEMO = "A computer sends information across a network in small packets. TCP is a transport protocol that helps the receiver get bytes in the correct order. If a packet is lost, TCP can retransmit it.\n\nThink of a book delivered one page at a time. If page 7 is missing, the receiver asks for it again before reading the complete chapter. This analogy helps explain reliability, although real TCP uses sequence numbers and acknowledgments.\n\nTry explaining the idea back: why might an application need reliability instead of simply accepting whatever packets arrive?";
export function sections(text){
  if(typeof text!=="string"||!text.trim())throw Error("Add some readable text first.");
  if(new TextEncoder().encode(text).length>2_000_000)throw Error("Text must be under 2 MB.");
  const parts=[];
  for(const paragraph of text.trim().replace(/\r\n?/g,"\n").split(/\n\s*\n/)){
    const chars=Array.from(paragraph.trim());
    for(let i=0;i<chars.length;i+=1400){const item=chars.slice(i,i+1400).join("").trim();if(item)parts.push(item);}
  }
  if(!parts.length)throw Error("No readable text found.");
  return parts;
}
export function findSections(parts,query){
  const q=query.trim().normalize("NFC").toLocaleLowerCase();
  if(!q)return [];
  return parts.map((text,index)=>({text,index})).filter(x=>x.text.normalize("NFC").toLocaleLowerCase().includes(q)).map(x=>x.index);
}
export function selectionText(){return String(window.getSelection()?.toString()||"").trim().slice(0,20000);}
export function endpointOrigin(value,extension,current){
  const url=new URL(value);
  if(url.username||url.password||url.search||url.hash||url.pathname!=="/"||
     !(url.protocol==="https:"||(url.protocol==="http:"&&["localhost","127.0.0.1"].includes(url.hostname))))throw Error("Use an HTTPS server origin (localhost is allowed).");
  if(!extension && url.origin!==current)throw Error("Mobile web app requires the same server origin.");
  return url;
}
