// Serve range requests from a full, small cached demo media response offline.
(function(root){
 root.vidsenseRange=async function(response,range){
  if(!range)return response;
  const blob=await response.blob(),size=blob.size;
  const invalid=()=>new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size,"Accept-Ranges":"bytes"}});
  const m=/^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if(!m||!size||(!m[1]&&!m[2]))return invalid();
  const first=m[1]?Number(m[1]):null,last=m[2]?Number(m[2]):null;
  if((first!==null&&!Number.isSafeInteger(first))||(last!==null&&!Number.isSafeInteger(last)))return invalid();
  const start=first===null?Math.max(0,size-last):first;
  const end=first===null?size-1:last===null?size-1:Math.min(last,size-1);
  if(start>=size||start>end)return invalid();
  const headers=new Headers(response.headers);
  headers.delete("Content-Encoding");headers.delete("Transfer-Encoding");
  headers.set("Content-Length",String(end-start+1));
  headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
  headers.set("Accept-Ranges","bytes");
  return new Response(blob.slice(start,end+1),{status:206,headers});
 };
})(globalThis);
