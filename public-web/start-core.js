import {boundedAvailability} from "./translate-core.js";
export const PUBLIC_URL="https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/";
export function deviceType({userAgent="",platform="",maxTouchPoints=0}={}){
 if(/android/i.test(userAgent)||/android/i.test(platform))return "android";
 if(/iphone|ipad|ipod/i.test(userAgent)||/iphone|ipad|ipod/i.test(platform)||(/mac/i.test(platform)&&maxTouchPoints>1))return "ios";
 return "desktop";
}
export function isStandalone({matchMedia,standalone}={}){
 try{return !!standalone||!!matchMedia?.("(display-mode: standalone)")?.matches}catch{return !!standalone}
}
export function interfaceStatus(value){return typeof value?.create==="function"&&typeof value?.availability==="function"?"Interface present · check supported model in the tool":"Not exposed in this browser"}

export async function modelStatus(api,options,label,timeoutMs=5000){
 if(typeof api?.create!=="function"||typeof api?.availability!=="function")return "Not exposed in this browser";
 try{const a=await boundedAvailability(api,options,{timeoutMs});return ({available:"Model available",downloadable:"Model download needed",downloading:"Model downloading",unavailable:"Model unavailable on this device"}[a]||"Availability uncertain")+" · "+label;}catch{return "Could not verify model · "+label}
}
