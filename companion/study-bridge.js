export function studyBridge(button,getSource,status){
 button.addEventListener("click",()=>{const text=getSource().trim();if(!text){status.textContent="Load a passage or find watched dialogue first.";return;}try{sessionStorage.setItem("vidsense.study.draft",text.slice(0,8000));location.href="study.html";}catch{status.textContent="Could not transfer the source. Copy it manually into Study mode.";}});
}
