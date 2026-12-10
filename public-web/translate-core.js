export const INDIA=[["as","অসমীয়া","Assamese"],["bn","বাংলা","Bengali"],["brx","बड़ो","Bodo"],["doi","डोगरी","Dogri"],["gu","ગુજરાતી","Gujarati"],["hi","हिन्दी","Hindi"],["kn","ಕನ್ನಡ","Kannada"],["ks","کٲشُر","Kashmiri"],["kok","कोंकणी","Konkani"],["mai","मैथिली","Maithili"],["ml","മലയാളം","Malayalam"],["mni","মৈতৈলোন্","Manipuri (Meitei)"],["mr","मराठी","Marathi"],["ne","नेपाली","Nepali"],["or","ଓଡ଼ିଆ","Odia"],["pa","ਪੰਜਾਬੀ","Punjabi"],["sa","संस्कृतम्","Sanskrit"],["sat","ᱥᱟᱱᱛᱟᱲᱤ","Santali"],["sd","سنڌي","Sindhi"],["ta","தமிழ்","Tamil"],["te","తెలుగు","Telugu"],["ur","اردو","Urdu"]];
export function validCode(value){const text=value.trim();try{return Intl.getCanonicalLocales(text)[0]||""}catch{return ""}}
const nativeAliases=[...INDIA.map(([code,native])=>[code,native]),["hi","हिंदी"],["bho","भोजपुरी"],["en","English"],["ar","العربية"],["zh","中文"],["ja","日本語"],["ko","한국어"],["ru","Русский"],["es","Español"],["fr","Français"],["de","Deutsch"],["pt","Português"],["sw","Kiswahili"]];
const normalized=value=>String(value??"").normalize("NFC").trim().toLocaleLowerCase();
export function findLanguages(rows,query,type=""){const q=normalized(query),filtered=rows.filter(r=>!type||r[3]===type);if(!q)return filtered;const alias=nativeAliases.find(([,native])=>normalized(native)===q)?.[0];const code=alias||q;const exact=filtered.filter(r=>normalized(r[0])===code||normalized(r[2])===code);if(exact.length)return exact;return filtered.filter(r=>normalized(r[1]).includes(q));}
export async function pairAvailability(api,source,target,timeoutMs=2000){
 source=validCode(source);target=validCode(target);
 if(!source||!target)return "invalid";
 if(source===target)return "same";
 if(!api||typeof api.availability!=="function"||typeof api.create!=="function")return "no-api";
 let timer;try{const state=await Promise.race([Promise.resolve().then(()=>api.availability({sourceLanguage:source,targetLanguage:target})),new Promise(resolve=>{timer=setTimeout(()=>resolve("unknown"),timeoutMs)})]);return ["available","downloadable","downloading","unavailable"].includes(state)?state:"unknown";}catch{return "unknown";}finally{clearTimeout(timer);}
}
export function codeLabel(rows,code){const lower=code.toLowerCase();return rows.find(r=>r[0].toLowerCase()===lower||r[2].toLowerCase()===lower)?.[1]||code}
// Bound each provider call even if the browser ignores cancellation.
export function boundedModelCall(run,{signal,timeoutMs=30000,onLateValue=()=>{}}={}){
 return new Promise((resolve,reject)=>{
  let settled=false,timer;
  const finish=(error,value)=>{if(settled)return false;settled=true;clearTimeout(timer);signal?.removeEventListener("abort",abort);error?reject(error):resolve(value);return true;};
  const abort=()=>finish(new DOMException("Cancelled","AbortError"));
  if(signal?.aborted){abort();return;}
  signal?.addEventListener("abort",abort,{once:true});
  timer=setTimeout(()=>finish(Error("Device model took too long. Try again or use local practice.")),timeoutMs);
  Promise.resolve().then(()=>{if(settled)return;return run();}).then(value=>{if(!finish(null,value)&&value!=null){try{onLateValue(value)}catch{}}},error=>finish(error));
 });
}
export async function deviceTranslate({api,text,source,target,onProgress=()=>{},signal,timeoutMs=30000}){
  if(!text.trim())throw Error("Enter text to translate.");
  if(Array.from(text).length>4000)throw Error("Translate up to 4,000 characters at a time.");
  source=validCode(source);target=validCode(target);
  if(!source||!target)throw Error("Select valid source and target language codes.");
  if(source===target)return {text,kind:"same"};
  if(!api||typeof api.create!=="function")throw Error("On-device translation is not available in this browser. Try a supported desktop Chrome version; your original text remains available.");
  const options={sourceLanguage:source,targetLanguage:target};
  const availability=await boundedModelCall(()=>api.availability(options),{signal,timeoutMs:Math.min(timeoutMs,5000)});
  if(availability==="unavailable")throw Error("This language pair is not supported by your device model. Your source text has not been changed.");
  if(signal?.aborted)throw new DOMException("Cancelled","AbortError");
  let translator;
  try{
    translator=await boundedModelCall(()=>api.create({...options,signal,monitor(m){m.addEventListener("downloadprogress",e=>onProgress(Math.round(e.loaded*100)))}}),{signal,timeoutMs,onLateValue:v=>v?.destroy?.()});
    if(signal?.aborted)throw new DOMException("Cancelled","AbortError");
    const translated=await boundedModelCall(()=>translator.translate(text,{signal}),{signal,timeoutMs});
    if(typeof translated!=="string"||!translated.trim())throw Error("The model returned no translation.");
    return {text:translated,kind:"model"};
  }finally{translator?.destroy?.();}
}
