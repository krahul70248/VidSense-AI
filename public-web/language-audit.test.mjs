import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";import {INDIA,findLanguages,validCode,pairAvailability,deviceTranslate} from "./translate-core.js";
const rows=JSON.parse(await readFile(new URL("languages.json",import.meta.url)));
test("all 7910 registry entries have unique canonical identifiers, valid codes and known types",()=>{
 assert.equal(rows.length,7910);assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);assert.equal(new Set(rows.map(r=>r[2])).size,rows.length);
 for(const [code,name,iso,type] of rows){assert.ok(validCode(code),code);assert.ok(/^[a-z]{3}$/.test(iso),iso);assert.ok(name.trim());assert.ok(["L","A","E","H","C","S"].includes(type));}
});
test("all 22 scheduled language native-script names and exact codes return correct language",()=>{
 for(const [code,native] of INDIA){for(const term of [code,code.toUpperCase(),native]){const found=findLanguages(rows,term);assert.equal(found.length,1,term);assert.equal(found[0][0],code,term);}}
 assert.equal(findLanguages(rows,"हिंदी")[0][0],"hi");assert.equal(findLanguages(rows,"भोजपुरी")[0][0],"bho");assert.equal(findLanguages(rows,"日本語")[0][0],"ja");
});
test("pair availability is checked without creating or downloading a model",async()=>{
 let count=0;const api={availability:async opts=>{assert.equal(opts.sourceLanguage,"en");count++;return "unavailable"},create(){throw Error("must not create");}};
 for(const [code] of INDIA)assert.equal(await pairAvailability(api,"en",code),"unavailable");
 assert.equal(count,22);assert.equal(await pairAvailability(null,"en","hi"),"no-api");assert.equal(await pairAvailability(api,"en","en"),"same");assert.equal(await pairAvailability(api,"!","hi"),"invalid");assert.equal(await pairAvailability({create(){},availability(){throw Error("bad pair")}},"en","hi"),"unknown");
});
test("same language and unsupported pair preserve Unicode source and never invent translation",async()=>{
 const text="नमस्ते 世界 مرحبا ᱥᱟᱱᱛᱟᱲᱤ";assert.deepEqual(await deviceTranslate({text,source:"hi",target:"hi"}),{text,kind:"same"});
 await assert.rejects(deviceTranslate({text,source:"en",target:"sat",api:{availability:async()=>"unavailable",create(){throw Error("must not run")}}}),/not supported/);
});

test("a stalled availability check times out rather than hanging the UI",async()=>{assert.equal(await pairAvailability({create(){},availability:()=>new Promise(()=>{})},"en","hi",10),"unknown")});
