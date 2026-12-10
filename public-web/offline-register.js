export async function registerOffline(){
 if(!("serviceWorker" in navigator)||!globalThis.isSecureContext||location.protocol==="chrome-extension:")return null;
 try{return await navigator.serviceWorker.register("./offline.js")}catch{return null}
}
