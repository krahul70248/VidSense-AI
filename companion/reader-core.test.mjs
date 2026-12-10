import test from "node:test";
import assert from "node:assert/strict";
import {sections,findSections,endpointOrigin,selectionText} from "./reader-core.js";
test("Unicode passages and search",()=>{let p=sections("नमस्ते दुनिया\n\n日本語の説明\n\nمرحبا بالعالم");assert.equal(p.length,3);assert.deepEqual(findSections(p,"日本語"),[1]);assert.deepEqual(findSections(p,"दुनिया"),[0]);});
test("bounded sections preserve Unicode",()=>{let p=sections("😀".repeat(1401));assert.equal(Array.from(p[0]).length,1400);assert.equal(p[1],"😀");assert.throws(()=>sections(" "));});
test("origin validation, no credentials or path",()=>{assert.equal(endpointOrigin("https://example.com",true,"").origin,"https://example.com");assert.throws(()=>endpointOrigin("https://example.com/x",true,""));assert.throws(()=>endpointOrigin("http://example.com",true,""));assert.throws(()=>endpointOrigin("https://example.com",false,"https://another.com"));});
test("selection limited to explicit highlighted text",()=>{globalThis.window={getSelection:()=>({toString:()=>" selected "})};assert.equal(selectionText(),"selected");});
