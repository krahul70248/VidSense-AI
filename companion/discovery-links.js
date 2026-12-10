import {matchTopics} from "./discovery-core.js";
export function mountDiscovery(root,getText){
 const button=document.createElement("button");button.className="secondary";button.textContent="Find related learning resources";button.type="button";
 const status=document.createElement("p");status.setAttribute("role","status");const links=document.createElement("div");links.className="actions";root.append(button,status,links);
 button.onclick=()=>{links.replaceChildren();const source=getText().trim();const matches=matchTopics(source.slice(0,20000)).slice(0,3);status.textContent=matches.length?"Related curated learning paths. Open lessons and original publisher references.":source?"No curated match for this source yet. Explore topics manually.":"Load a reading passage or find watched dialogue first.";
 for(const t of matches){const a=document.createElement("a");a.href="discover.html#"+t.id;a.className="button secondary";a.textContent=t.en+" · "+t.hi;links.append(a)}const a=document.createElement("a");a.href="discover.html";a.className="button secondary";a.textContent="Explore all topics";links.append(a);};
}
