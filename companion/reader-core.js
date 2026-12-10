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


// Runs only in the authorized active tab when the user presses Read this page.
// It deliberately reads visible article text, not fields, cookies, hidden content or frames.
export function visibleReading(){
  if(!/^https?:$/.test(location.protocol))throw Error("This browser page cannot be read.");
  const blocked="nav,footer,aside,form,input,textarea,select,button,script,style,noscript,[hidden],[aria-hidden=true],[contenteditable],dialog,[role=dialog],[role=navigation],[role=menu]";
  const visibility=el=>{
    for(let node=el;node&&node!==document.documentElement;node=node.parentElement){
      if(node.matches(blocked))return false;
      const style=getComputedStyle(node);
      if(style.display==="none"||style.visibility==="hidden"||style.visibility==="collapse"||style.opacity==="0")return false;
    }
    return !!el.getClientRects().length;
  };
  const roots=[...document.querySelectorAll("article,main,[role=main]")].filter(visibility);
  const root=roots.sort((a,b)=>b.innerText.length-a.innerText.length)[0]||document.body;
  if(!root)return {title:"",language:"",text:"",truncated:false};
  const pieces=[];let size=0,truncated=false;
  const elements=root.querySelectorAll("h1,h2,h3,h4,p,li,pre,blockquote,td,th");
  for(const el of elements){
    if(!visibility(el)||el.querySelector("h1,h2,h3,h4,p,li,pre,blockquote,td,th"))continue;
    // Read text nodes only after checking descendant visibility; no hidden labels.
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let node,parts=[];
    while((node=walker.nextNode()))if(node.parentElement&&visibility(node.parentElement))parts.push(node.nodeValue);
    const text=parts.join(" ").replace(/\s+/g," ").trim();
    if(!text)continue;
    const remaining=20000-size;
    if(text.length>remaining){if(remaining>0)pieces.push(text.slice(0,remaining));truncated=true;break;}
    pieces.push(text);size+=text.length+2;
    if(size>=20000){truncated=true;break;}
  }
  return {title:String(document.title||"Web reading").slice(0,200),language:String(document.documentElement.lang||"").slice(0,35),text:pieces.join("\n\n"),truncated};
}
