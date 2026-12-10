const EXPORT_NAMES=new Set(["vidsense-study-cards.json","vidsense-study-notes.txt"]);
export function createNativeAdapter({Capacitor,Filesystem,Directory,Encoding,Share,Clipboard,CapacitorHttp}){
 const native=Capacitor.isNativePlatform();
 return Object.freeze({native,
  async shareTextFile(name,text){
   if(!native)throw Error("Native sharing unavailable.");
   if(!EXPORT_NAMES.has(name)||typeof text!=="string"||new TextEncoder().encode(text).length>10_000_000)throw Error("Invalid backup file.");
   const result=await Filesystem.writeFile({path:"vidsense-exports/"+name,recursive:true,data:text,directory:Directory.Cache,encoding:Encoding.UTF8});
   if(!result?.uri)throw Error("Could not prepare local backup.");
   await Share.share({title:"VidSense AI backup",files:[result.uri],dialogTitle:"Save or share your backup privately"});
  },
  async requestAI(raw,options){
   if(!native||!CapacitorHttp)throw Error("Native private server unavailable.");
   const u=new URL(raw);
   if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash||!["/api/read","/api/explain"].includes(u.pathname)||options?.method!=="POST")throw Error("Use a trusted HTTPS private server origin.");
   const authorization=String(options.headers?.Authorization||"");
   if(!authorization.startsWith("Bearer ")||authorization.length<31||authorization.length>263)throw Error("Enter a valid private server access token.");
   const body=String(options.body||"");if(new TextEncoder().encode(body).length>32000)throw Error("Request too large.");
   const response=await CapacitorHttp.request({url:u.href,method:"POST",headers:{"Content-Type":"application/json",Authorization:authorization,"Cache-Control":"no-store"},data:JSON.parse(body),connectTimeout:10000,readTimeout:25000,disableRedirects:true,responseType:"json"});
   if(response.status>=300&&response.status<400)throw Error("Server redirected; use the exact HTTPS origin.");
   if(response.url&&new URL(response.url).origin!==u.origin)throw Error("Unexpected server response origin.");
   return {ok:response.status>=200&&response.status<300,json:async()=>typeof response.data==="string"?JSON.parse(response.data):response.data};
  },
  async copyPublicLink(link){if(!native)throw Error("Native clipboard unavailable.");if(link!=="https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/")throw Error("Invalid public link.");await Clipboard.write({string:link});},
  async sharePublicLink(link){if(!native||link!=="https://vidsense-ai-learning-rahul.rahul-kumar-5568.chatgpt.site/")throw Error("Share unavailable.");await Share.share({title:"VidSense AI",text:"Learn without language barriers.",url:link,dialogTitle:"Share VidSense AI"});}
 });
}
