import {mountTutor} from "./tutor-ui.js";
import {mountTranslator} from "./translate-ui.js";
import {studyBridge} from "./study-bridge.js";
const video=!!document.getElementById("results"),sourceEl=document.getElementById(video?"results":"passage");
const getText=()=>video?Array.from(sourceEl.querySelectorAll("article")).map(el=>el.innerText).join("\n\n"):sourceEl.textContent.trim();
mountTutor(document.getElementById("deviceTutor"),sourceEl,{video});
mountTranslator(document.getElementById("inlineTranslator"),{getText,sourceEl:video?sourceEl:undefined});
studyBridge(document.getElementById("studyBridge"),getText,document.getElementById("studyBridgeStatus"));
