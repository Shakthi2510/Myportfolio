import test from 'node:test';
import assert from 'node:assert/strict';
import {sanitizeCart,updateCart,cartTotal,demos,MAX_CART_QTY} from '../src/data.js';
import {logoType,logoDataValid,parseStored,namespaceKey,safeEnquiryFields,plainText,MAX_REQUIREMENTS} from '../src/security.js';
import {sanitizeDesign} from '../src/design.js';
const items=demos.find(d=>d.id==='commerce').items, item=items[0][0];
test('tampered cart rejects unknown products, prototype keys, non-integers and oversized values',()=>{
 const raw=JSON.parse('{"__proto__":{"polluted":true},"constructor":1,"Unknown":3}');
 raw[item]=Number.MAX_SAFE_INTEGER;raw[items[1][0]]='5';raw[items[2][0]]=-2;raw[items[3][0]]=1.5;
 assert.deepEqual(sanitizeCart(raw),{[item]:MAX_CART_QTY});
 assert.equal({}.polluted,undefined);
 assert.deepEqual(sanitizeCart(null),{});assert.deepEqual(sanitizeCart([]),{});
 assert.deepEqual(updateCart({},'__proto__',1),{});
 assert.deepEqual(updateCart({[item]:3},item,Infinity),{[item]:3});
 assert.equal(updateCart({[item]:99},item,1)[item],99);
 assert.equal(cartTotal(raw,items),99*items[0][3]);
});
test('malformed or oversized browser storage safely falls back',()=>{
 assert.deepEqual(parseStored('{bad',sanitizeCart,{}),{});
 assert.deepEqual(parseStored(' '.repeat(5000),sanitizeCart,{},4096),{});
 assert.deepEqual(parseStored(JSON.stringify({[item]:2}),sanitizeCart,{}),{[item]:2});
 assert.notEqual(namespaceKey('cart','/project-a/'),namespaceKey('cart','/project-b/'));
 assert.equal(namespaceKey('cart','/project-a/index.html'),namespaceKey('cart','/project-a/'));
});
test('logo allows matching raster signature and rejects SVG, executable and mismatched data',()=>{
 const png=[137,80,78,71,13,10,26,10,0,0,0,0,0,0,0,0,0,0];
 const base=Buffer.from(png).toString('base64');
 assert.equal(logoType(Uint8Array.from(png)),'image/png');
 assert.equal(logoDataValid('data:image/png;base64,'+base),true); // signature check, decoder checks full file on upload
 assert.equal(logoDataValid('data:image/jpeg;base64,'+base),false);
 for(const value of ['javascript:alert(1)','https://example.com/logo.png','data:image/svg+xml;base64,PHN2Zz4=','data:image/png;base64,PHN2Zz4=','data:image/png;base64,'+'A'.repeat(1_500_000)])assert.equal(sanitizeDesign({logo:value}).logo,'');
});
test('design payload ignores prototype keys, CSS injection and malformed settings',()=>{
 const raw=JSON.parse('{"__proto__":{"polluted":true},"copy":{"__proto__":"bad","headline":"<img src=x onerror=alert(1)>"},"custom":{"paper":"url(https://evil.example)","ink":"#aabbcc"},"textStyle":{"body":"red; background:url(x)"},"marks":{"headline":[{"start":0,"end":20000,"color":"#123456"}]}}');
 const s=sanitizeDesign(raw);
 assert.deepEqual(s.custom,{ink:'#aabbcc'});assert.deepEqual(s.textStyle,{});assert.deepEqual(s.marks,{});
 assert.equal(s.copy.headline,'<img src=x onerror=alert(1)>'); // React renders it as text, not HTML.
 assert.equal({}.polluted,undefined);
 assert.deepEqual(sanitizeDesign([]).copy,{});
});
test('enquiry fields are whitelisted and capped with control characters removed',()=>{
 const out=Object.fromEntries(safeEnquiryFields([['Name','A\x00\nB'],['Email','x@example.com'],['Requirements','X'.repeat(MAX_REQUIREMENTS+1)],['Unexpected','value'],['__proto__','no'],['Message','hello\nworld']]));
 assert.equal(out.Name,'AB');assert.equal(out.Requirements.length,MAX_REQUIREMENTS);assert.equal(out.Message,'hello\nworld');assert.equal(Object.hasOwn(out,'Unexpected'),false);assert.equal(Object.hasOwn(out,'__proto__'),false);
 assert.doesNotThrow(()=>encodeURIComponent(plainText('x\uD800',100,true)));
});
import {logoDimensions,logoDimensionsSafe} from '../src/security.js';
test('raster dimensions are bounded before decoding compressed images',()=>{
 const bytes=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);
 bytes.writeUInt32BE(13,8);bytes.write('IHDR',12);
 bytes.writeUInt32BE(512,16);bytes.writeUInt32BE(512,20);
 assert.deepEqual(logoDimensions(bytes),[512,512]);assert.ok(logoDimensionsSafe(logoDimensions(bytes)));
 bytes.writeUInt32BE(100000,16);assert.equal(logoDimensionsSafe(logoDimensions(bytes)),false);
 assert.equal(logoDimensionsSafe([2001,2001]),false);assert.equal(logoDimensionsSafe([0,0]),false);
 assert.equal(logoDimensions(Buffer.alloc(64)),null);
});
