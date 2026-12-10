// Local-only navigation and accessibility preferences. No content or browsing history persisted.
const pages=new Set(["","index","reader","watch","study","languages","discover","strengths","pathways","ask","start","speak"]);
function pageKey(url){const key=url.pathname.split("/").pop().replace(/\.html$/,"");return key==="index"?"":key;}
function knownPath(url){return pages.has(pageKey(url));}
const nav=document.querySelector("#workspaceNav");
if(nav){
 const back=nav.querySelector("#workspaceBack"),home=nav.querySelector("#workspaceHome");
 try{const previous=new URL(document.referrer);if(previous.origin===location.origin&&knownPath(previous)&&pageKey(previous)!==pageKey(location)){
  back.href=previous.pathname+previous.search+previous.hash;
  // Use real history only for a verified in-workspace referrer, so repeated Back
  // actions do not bounce between the same two pages. New tabs retain the href.
  if(history.length>1)back.addEventListener("click",e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();history.back();});
 }}catch{}
 const pref=nav.querySelector("#workspaceLanguage");
 const label=pref.parentElement;for(const n of [...label.childNodes])if(n.nodeType===Node.TEXT_NODE&&n.textContent.trim()){const span=document.createElement("span");span.className="workspace-label";span.textContent="Language";label.replaceChild(span,n);}
 back.hidden=pageKey(location)==="";
 const masthead=nav.closest(".global-header"),menu=nav.closest(".global-menu");
 if(masthead&&menu){
  if(!back.hidden){back.classList.add("masthead-back");masthead.insertBefore(back,menu);}
  menu.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus();}});
  document.addEventListener("pointerdown",e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
  menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>menu.open=false));
 }
 const words={
 "Start / Install":"शुरू करें / इंस्टॉल","VidSense AI home":"मुखपृष्ठ","Language Lab":"भाषा प्रयोगशाला","Knowledge Hub":"ज्ञान केंद्र","Ask freely":"खुलकर पूछें","Read":"पढ़ें","Watch":"वीडियो","Study":"अभ्यास","Languages":"भाषाएँ","Home":"मुखपृष्ठ","Discover":"खोजें","Your potential":"अपनी क्षमता","Path Studio":"अपना रास्ता","Install":"इंस्टॉल करें",
 "Watch Companion":"वीडियो समझें","Read & Learn":"पढ़ें और सीखें","Remember & Apply":"याद करें और प्रयोग करें","1 · Your subtitles":"1 · वीडियो के उपशीर्षक","2 · Viewing position":"2 · वीडियो का समय","3 · Ask about the scene":"3 · दृश्य के बारे में पूछें","Try demo":"नमूना आजमाएँ","Play sample video":"नमूना वीडियो चलाएँ","Resume sample video":"नमूना वीडियो जारी रखें","Open SRT / VTT":"उपशीर्षक फ़ाइल चुनें","Paste subtitles instead":"उपशीर्षक चिपकाएँ","Viewing time (HH:MM:SS)":"वीडियो का समय (HH:MM:SS)","Set time":"समय सेट करें","Play your own local video (optional)":"अपना वीडियो चलाएँ (वैकल्पिक)","Choose an authorized local video":"अनुमति वाला वीडियो चुनें","Follow video clock":"वीडियो के समय से जोड़ें","Question or keyword":"सवाल या शब्द","Find dialogue":"संवाद खोजें","Listen to Hinglish explanation":"हिंग्लिश में सुनें","Read & Learn · books and webpages":"किताबें और वेब पेज पढ़ें","Back to video companion":"वीडियो पर वापस जाएँ",
 "1 · Bring your reading":"1 · पढ़ने की सामग्री लाएँ","2 · Read at your pace":"2 · अपनी गति से पढ़ें","Open sample book chapter":"नमूना अध्याय खोलें","Try networking lesson":"नेटवर्किंग का पाठ आजमाएँ","Resume sample reading":"पिछला नमूना पाठ जारी रखें","Open TXT or Markdown":"TXT या Markdown फ़ाइल खोलें","Paste a passage":"पाठ चिपकाएँ","Load passage":"पाठ खोलें","Find phrase in reading":"पाठ में शब्द खोजें","Find next":"अगला खोजें","Previous":"पिछला","Next":"अगला","Text size":"अक्षर का आकार","Read passage aloud":"पाठ सुनें","Stop voice":"आवाज़ रोकें","Device voice":"डिवाइस की आवाज़","Speech speed":"बोलने की गति","Your note for this passage":"इस पाठ पर अपना नोट","Save passage note":"नोट सहेजें","Export study notes":"नोट डाउनलोड करें",
 "Private device AI tutor":"डिवाइस का निजी AI शिक्षक","Model language":"मॉडल की भाषा","Teaching mode":"समझाने का तरीका","Your question or explanation":"आपका सवाल या व्याख्या","Explain current source with device AI":"डिवाइस AI से समझें","Cancel tutor":"शिक्षक रोकें","Practice recall in Study mode":"अभ्यास में याद करें","Practice without AI":"बिना AI के अभ्यास करें","Remember this idea":"इस विचार को याद रखें","Make a study card":"अभ्यास कार्ड बनाएँ","Open my review queue":"मेरे अभ्यास कार्ड खोलें","Find related learning resources":"संबंधित सीखने के स्रोत खोजें","Open on-device translator":"डिवाइस अनुवाद खोलें","Learn more about this topic":"इस विषय पर अधिक सीखें",
 "Your review queue":"आपके अभ्यास कार्ड","Try 3 networking cards":"3 नेटवर्किंग कार्ड आजमाएँ","Export my cards":"मेरे कार्ड डाउनलोड करें","Restore or merge exported cards (JSON)":"कार्ड वापस लाएँ (JSON)","Recall before revealing":"उत्तर देखने से पहले याद करें","Reveal reference answer":"संदर्भ उत्तर देखें","Make your own learning card":"अपना अभ्यास कार्ड बनाएँ","Question":"सवाल","Reference answer":"संदर्भ उत्तर","Source / evidence (optional)":"स्रोत / प्रमाण (वैकल्पिक)","Add to review queue":"अभ्यास में जोड़ें","Return to reading":"पढ़ने पर लौटें","Return to video":"वीडियो पर लौटें","Continue your lesson":"अपना पाठ जारी रखें",
 "Translate lab":"अनुवाद प्रयोगशाला","Check language support":"भाषा का समर्थन जाँचें","Check all 22 Indian language pairs":"22 भारतीय भाषा जोड़ों की जाँच","Check 12 world language pairs":"12 विश्व भाषा जोड़ों की जाँच","Cancel check":"जाँच रोकें","Source language code":"मूल भाषा का कोड","Target language code":"लक्ष्य भाषा का कोड","Text to translate":"अनुवाद के लिए पाठ","Translate on this device":"डिवाइस पर अनुवाद करें","Listen to translation":"अनुवाद सुनें","Copy translation":"अनुवाद कॉपी करें","Search language name or code":"भाषा का नाम या कोड खोजें","Choose your device":"अपना डिवाइस चुनें","Install VidSense AI":"VidSense AI इंस्टॉल करें","Start reading now":"पढ़ना शुरू करें","Try video demo":"वीडियो का नमूना आजमाएँ","Try study mode":"अभ्यास आजमाएँ","Start here / Install":"यहाँ शुरू करें / इंस्टॉल"
 };
 Object.assign(words,{"Explore":"खोजें","Tools": "सीखने के साधन", "Speaking practice": "बोलने का अभ्यास", "Founder": "संस्थापक", "Welcome language": "स्वागत की भाषा", "🔊 Explore the knowledge hub": "🔊 ज्ञान केंद्र खोलें", "✨ Discover your potential": "✨ अपनी क्षमता खोजें", "🧭 Find your path": "🧭 अपना रास्ता खोजें", "💬 Ask anything": "💬 कुछ भी पूछें", "Try a free guided demo": "मुफ़्त नमूना आजमाएँ", "Open sample chapter": "नमूना अध्याय खोलें", "Open sample video": "नमूना वीडियो खोलें", "Open Language Lab": "भाषा प्रयोगशाला खोलें", "Open a lesson. See the difference.": "पाठ खोलें और अंतर देखें।", "Understand, remember, and apply.": "समझें, याद रखें और प्रयोग करें।", "Read a book chapter": "किताब का अध्याय पढ़ें", "Understand a video scene": "वीडियो का दृश्य समझें", "3 · Make it stick": "3 · याद रखें", "Clear reading and notes": "पाठ और नोट मिटाएँ", "Standard": "सामान्य", "Large": "बड़ा", "Extra large": "बहुत बड़ा", "Slow": "धीमा", "Normal": "सामान्य", "Fast": "तेज़", "System default": "डिवाइस की डिफ़ॉल्ट आवाज़", "Explain simply": "सरल भाषा में समझाएँ", "Use a real-world analogy": "वास्तविक जीवन का उदाहरण दें", "Technical walkthrough": "तकनीकी विवरण", "Check my understanding": "मेरी समझ जाँचें", "Make a recall question": "याद करने का सवाल बनाएँ", "Not yet · review in 10 min": "अभी नहीं · 10 मिनट में अभ्यास", "Got it · review later": "समझ गया · बाद में अभ्यास", "Explore my question": "मेरे सवाल को समझें", "Clear": "साफ़ करें", "Search online sources": "ऑनलाइन स्रोत खोजें", "Search recent research": "हाल के शोध खोजें", "Show answer": "उत्तर देखें", "Save to study cards": "अभ्यास कार्ड सहेजें", "Save my reflection": "मेरा अनुभव सहेजें", "Choose another activity": "दूसरी गतिविधि चुनें", "Export my journal": "मेरी डायरी डाउनलोड करें", "Clear journal": "डायरी साफ़ करें", "Copy public link": "सार्वजनिक लिंक कॉपी करें", "Compare two fields": "दो क्षेत्रों की तुलना करें", "Reset progress": "प्रगति रीसेट करें", "Your progress is yours": "आपकी प्रगति आपकी है", "World-language directory": "विश्व भाषा निर्देशिका", "All registered types": "सभी पंजीकृत प्रकार", "Language type": "भाषा का प्रकार", "Choose what you want to learn": "जो सीखना चाहते हैं उसे चुनें", "Explore your potential / अपनी रुचि खोजें": "अपनी रुचि और क्षमता खोजें", "Search your interest (English or Hindi)": "अपनी रुचि खोजें (अंग्रेज़ी या हिंदी)", "Explore by interest": "रुचि के आधार पर खोजें", "Learning level": "सीखने का स्तर", "Lesson language": "पाठ की भाषा", "No question is too small.": "कोई सवाल छोटा नहीं होता।", "Find evidence for any topic": "किसी भी विषय के प्रमाण खोजें", "Your practice milestones": "आपके अभ्यास के पड़ाव", "I tried this practice": "मैंने यह अभ्यास किया", "Open full reader": "पूरा पाठ खोलें"});
 const saved=new WeakMap();
 const elements="button,a,label,summary,h1,h2,h3,option";
 function translate(){
  const hi=pref.value==="hi";const setText=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};setText(back,hi?"← वापस":"← Back");back.setAttribute("aria-label",hi?"वापस":"Back");setText(home,hi?"⌂ होम":"⌂ Home");setText(nav.querySelector("#workspaceVoice"),hi?"🔊 आवाज़":"🔊 Voice");setText(label.querySelector(".workspace-label"),hi?"भाषा":"Language");
  document.querySelectorAll(elements).forEach(el=>{
   if(nav.contains(el)||el.matches("[data-i18n=read],[data-i18n=watch]")||el.closest("#results,#passage,#answerText,#resources,#topicGrid,#guidance,#relatedLearning"))return;
   for(const n of el.childNodes){if(n.nodeType!==Node.TEXT_NODE)continue;const raw=n.nodeValue,trim=raw.trim();const old=saved.get(n);
    if(pref.value==="hi"&&Object.hasOwn(words,trim)&&(!old||raw!==old.translated)){saved.set(n,{original:raw,translated:raw.replace(trim,words[trim])});n.nodeValue=raw.replace(trim,words[trim]);}
    if(pref.value==="en"&&old&&raw===old.translated){n.nodeValue=old.original;saved.delete(n);}
   }
  });
  const hint=document.querySelector("#workspaceHint");const hintText=pref.value==="hi"?"मुख्य बटन हिंदी में हैं। बाकी पाठ अपनी भाषा के विकल्प से चुनें।":"Main controls in your selected language; individual lessons have their own language options.";
  if(hint.textContent!==hintText)hint.textContent=hintText;
 }
 try{pref.value=localStorage.getItem("vidsense.controlsLang")==="hi"?"hi":"en"}catch{}
 pref.addEventListener("change",()=>{try{localStorage.setItem("vidsense.controlsLang",pref.value)}catch{}translate()});
 translate();
 // Translate controls added after rendering a lesson or opening the tutor.
 let pending=false;
 const observer=new MutationObserver(()=>{if(!pending&&pref.value==="hi"){pending=true;queueMicrotask(()=>{pending=false;translate();});}});
 observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 window.addEventListener("pagehide",e=>{if(!e.persisted)observer.disconnect();});
 // Speech test is user-triggered; speech events cannot establish audible quality.
 const test=nav.querySelector("#workspaceVoice"),status=nav.querySelector("#workspaceVoiceStatus");let active=null,timer=null;
 function stop(){if(timer)clearTimeout(timer);timer=null;active=null;window.speechSynthesis?.cancel();}
 test.addEventListener("click",()=>{
  stop();const hi=pref.value==="hi";const say=(en,hn)=>status.textContent=hi?hn:en;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){say("Voice is unavailable on this device.","इस डिवाइस पर आवाज़ उपलब्ध नहीं है।");return;}
  const u=new SpeechSynthesisUtterance(hi?"नमस्ते। सीखने की शुरुआत करें।":"Hello. Let's start learning.");active=u;u.lang=hi?"hi-IN":"en-US";const voices=speechSynthesis.getVoices();const exact=voices.find(v=>v.lang.toLowerCase().startsWith(hi?"hi":"en"));if(exact)u.voice=exact;
  u.onstart=()=>{if(active===u)say("Voice started. Listen and check the sound.","आवाज़ शुरू हुई। सुनकर जाँचें।");};
  u.onend=()=>{if(active===u){clearTimeout(timer);active=null;say("Speech finished. If you heard nothing, check volume and device voices.","बोलना पूरा। सुनाई न दे तो वॉल्यूम और डिवाइस की आवाज़ जाँचें।");}};
  u.onerror=()=>{if(active===u){clearTimeout(timer);active=null;say("Voice failed. Use text or another device voice.","आवाज़ नहीं चली। पाठ पढ़ें या दूसरी डिवाइस आवाज़ चुनें।");}};
  say("Starting voice test…","आवाज़ की जाँच शुरू…");timer=setTimeout(()=>{if(active===u){stop();say("No speech completion detected. Check voice settings.","आवाज़ पूरी होने की पुष्टि नहीं हुई। सेटिंग जाँचें।");}},12000);
  try{speechSynthesis.speak(u)}catch{stop();say("Voice could not start.","आवाज़ शुरू नहीं हुई।");}
 });
 window.addEventListener("pagehide",stop);
}
