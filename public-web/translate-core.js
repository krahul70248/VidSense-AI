export const INDIA=[["as","অসমীয়া","Assamese"],["bn","বাংলা","Bengali"],["brx","बड़ो","Bodo"],["doi","डोगरी","Dogri"],["gu","ગુજરાતી","Gujarati"],["hi","हिन्दी","Hindi"],["kn","ಕನ್ನಡ","Kannada"],["ks","کٲشُر","Kashmiri"],["kok","कोंकणी","Konkani"],["mai","मैथिली","Maithili"],["ml","മലയാളം","Malayalam"],["mni","মৈতৈলোন্","Manipuri (Meitei)"],["mr","मराठी","Marathi"],["ne","नेपाली","Nepali"],["or","ଓଡ଼ିଆ","Odia"],["pa","ਪੰਜਾਬੀ","Punjabi"],["sa","संस्कृतम्","Sanskrit"],["sat","ᱥᱟᱱᱛᱟᱲᱤ","Santali"],["sd","سنڌي","Sindhi"],["ta","தமிழ்","Tamil"],["te","తెలుగు","Telugu"],["ur","اردو","Urdu"]];
export function validCode(value){const text=value.trim();try{return Intl.getCanonicalLocales(text)[0]||""}catch{return ""}}
const nativeAliases=[...INDIA.map(([code,native])=>[code,native]),["hi","हिंदी"],["bho","भोजपुरी"],["en","English"],["ar","العربية"],["zh","中文"],["ja","日本語"],["ko","한국어"],["ru","Русский"],["es","Español"],["fr","Français"],["de","Deutsch"],["pt","Português"],["sw","Kiswahili"]];
const normalized=value=>String(value??"").normalize("NFC").trim().toLocaleLowerCase();
export function findLanguages(rows,query,type=""){const q=normalized(query),filtered=rows.filter(r=>!type||r[3]===type);if(!q)return filtered;const alias=nativeAliases.find(([,native])=>normalized(native)===q)?.[0];const code=alias||q;const exact=filtered.filter(r=>normalized(r[0])===code||normalized(r[2])===code);if(exact.length)return exact;return filtered.filter(r=>normalized(r[1]).includes(q));}
// Built-in model availability APIs are not guaranteed to settle promptly and do not
// accept an AbortSignal. Bound the check without creating/downloading a model.
export async function boundedAvailability(api,options,{signal,timeoutMs=5000}={}){
 const cancelled=()=>new DOMException("Cancelled","AbortError");
 if(signal?.aborted)throw cancelled();
 let timer,abort;
 try{
  const stop=new Promise((_,reject)=>{
   abort=()=>reject(cancelled());
   signal?.addEventListener("abort",abort,{once:true});
   timer=setTimeout(()=>reject(new Error("Device model availability check timed out. Please retry.")),timeoutMs);
  });
  return await Promise.race([stop,Promise.resolve().then(()=>{
   if(signal?.aborted)throw cancelled();
   return api.availability(options);
  })]);
 }finally{clearTimeout(timer);if(abort)signal?.removeEventListener("abort",abort);}
}
export async function pairAvailability(api,source,target,timeoutMs=2000){
 source=validCode(source);target=validCode(target);
 if(!source||!target)return "invalid";
 if(source===target)return "same";
 if(!api||typeof api.availability!=="function"||typeof api.create!=="function")return "no-api";
 try{const state=await boundedAvailability(api,{sourceLanguage:source,targetLanguage:target},{timeoutMs});return ["available","downloadable","downloading","unavailable"].includes(state)?state:"unknown";}catch{return "unknown";}
}
export function codeLabel(rows,code){const lower=code.toLowerCase();return rows.find(r=>r[0].toLowerCase()===lower||r[2].toLowerCase()===lower)?.[1]||code}
export async function deviceTranslate({api,text,source,target,onProgress=()=>{},signal,availabilityTimeoutMs=5000}){
  if(signal?.aborted)throw new DOMException("Cancelled","AbortError");
  if(!text.trim())throw Error("Enter text to translate.");
  if(Array.from(text).length>4000)throw Error("Translate up to 4,000 characters at a time.");
  source=validCode(source);target=validCode(target);
  if(!source||!target)throw Error("Select valid source and target language codes.");
  if(source===target)return {text,kind:"same"};
  if(!api||typeof api.create!=="function"||typeof api.availability!=="function")throw Error("On-device translation is not available in this browser. Try a supported desktop Chrome version; your original text remains available.");
  const options={sourceLanguage:source,targetLanguage:target};
  const availability=await boundedAvailability(api,options,{signal,timeoutMs:availabilityTimeoutMs});
  if(availability==="unavailable")throw Error("This language pair is not supported by your device model. Your source text has not been changed.");
  if(signal?.aborted)throw new DOMException("Cancelled","AbortError");
  let translator;
  try{
    translator=await api.create({...options,signal,monitor(m){m.addEventListener("downloadprogress",e=>onProgress(Math.round(e.loaded*100)))}});
    if(signal?.aborted)throw new DOMException("Cancelled","AbortError");
    const translated=await translator.translate(text,{signal});
    if(typeof translated!=="string"||!translated.trim())throw Error("The model returned no translation.");
    return {text:translated,kind:"model"};
  }finally{translator?.destroy?.();}
}
