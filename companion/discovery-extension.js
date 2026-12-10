import {mountDiscovery} from "./discovery-links.js";
const root=document.getElementById("relatedLearning");if(root)mountDiscovery(root,()=>document.getElementById("passage")?.textContent||Array.from(document.querySelectorAll("#results article")).map(x=>x.textContent).join("\n"));
