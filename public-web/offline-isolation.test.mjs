import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
for(const folder of ["public-web","companion"]){
 test(folder+": offline requests only use their own release cache; missing entries return 503",async()=>{
  const handlers={},opened=[],deleted=[];let keys=[];
  const base=new URL("https://learning.example/"+folder+"/offline.js");
  const cache={match:async key=>String(key).includes("study.html")?new Response("current study"):undefined};
  const context={URL,Response,self:{location:base,clients:{claim:async()=>{}},addEventListener:(name,f)=>handlers[name]=f},caches:{
   open:async name=>{opened.push(name);return cache;},
   match:async()=>new Response("unrelated stale cache"),keys:async()=>keys,delete:async name=>deleted.push(name)
  },fetch:async()=>{throw Error("offline")},importScripts:()=>{},};
  context.self.vidsenseRange=async r=>r;
  vm.runInNewContext(readFileSync(new URL("../"+folder+"/offline.js",import.meta.url),"utf8"),context);
  const request=async path=>{let result;handlers.fetch({request:{method:"GET",url:new URL(path,base).href,headers:new Headers()},respondWith:p=>{result=p}});return result};
  assert.equal(await (await request("study.html")).text(),"current study");
  const missing=await request("reader.html");assert.equal(missing.status,503);
  assert.equal(opened.length,2); assert.equal(opened[0],opened[1]);
  const active=opened[0],old=active.replace(/\d+$/,"1");
  keys=[active,old,"vidsense-public-26","vidsense-companion:https://other.example/:19","other-app"];
  let activation;handlers.activate({waitUntil:p=>{activation=p}});await activation;
  assert.deepEqual(deleted,[old]);
 });
}
