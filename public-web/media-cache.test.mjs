import test from "node:test";
import assert from "node:assert/strict";
import "./media-cache.js";
const response=()=>new Response("0123456789",{headers:{"Content-Type":"video/webm","Content-Length":"10"}});
test("offline demo supports regular and suffix byte ranges",async()=>{
 for(const [range,expected,header] of [["bytes=2-5","2345","bytes 2-5/10"],["bytes=7-","789","bytes 7-9/10"],["bytes=-3","789","bytes 7-9/10"],["bytes=8-100","89","bytes 8-9/10"]]){
 const r=await globalThis.vidsenseRange(response(),range);
 assert.equal(r.status,206);assert.equal(await r.text(),expected);assert.equal(r.headers.get("Content-Range"),header);assert.equal(r.headers.get("Content-Length"),String(expected.length)); }
 assert.equal(await (await globalThis.vidsenseRange(response(),null)).text(),"0123456789");
});
test("invalid or unsatisfiable offline media range returns 416",async()=>{
 for(const range of ["bytes=10-","bytes=5-2","bytes=-0","bytes=0-1,3-4","bytes=-","bytes=9999999999999999999999-"]){
 const r=await globalThis.vidsenseRange(response(),range);
 assert.equal(r.status,416);assert.equal(r.headers.get("Content-Range"),"bytes */10");
 }
});
