import test from 'node:test';
import assert from 'node:assert/strict';
import {demos} from '../src/data.js';
import {defaults,palettes,resolveDesign,sanitizeDesign,contrast,designBrief,snapshotKey} from '../src/design.js';
test('each original demo retains its existing identity, colors and fonts',()=>{
 for(const demo of demos){const r=resolveDesign(demo,defaults());for(const key of ['name','ink','paper','accent','heading','round','on'])assert.equal(r[key],demo[key]);assert.equal(r.colorsChanged,false)}
});
test('ten distinct palettes have readable foregrounds on both modes for all six demos',()=>{
 assert.equal(new Set(palettes.map(p=>p.name)).size,10);
 for(const demo of demos)for(const p of palettes)for(const mode of ['light','dark']){
  const r=resolveDesign(demo,{...defaults(),palette:p.name,mode});
  assert.ok(contrast(r.ink,r.paper)>=4.5);assert.ok(contrast(r.on,r.accent)>=4.5);assert.ok(contrast(r.surfaceInk,r.surface)>=4.5);
 }
});
test('invalid saved settings are rejected; valid settings restore manually',()=>{
 const s=sanitizeDesign({palette:'Forest',mode:'dark',headingScale:500,bodyScale:40,layout:'table',button:'invalid',custom:{ink:'invalid',paper:'#777777'},name:'A'.repeat(80),logo:'javascript:x'});
 assert.equal(s.headingScale,120);assert.equal(s.bodyScale,85);assert.equal(s.button,'original');assert.equal(s.name.length,48);assert.equal(s.logo,'');assert.deepEqual(s.custom,{paper:'#777777'});
 assert.equal(defaults().palette,'original');assert.equal(defaults().layout,'default');assert.notEqual(snapshotKey('corporate'),snapshotKey('commerce'));
 assert.equal(sanitizeDesign(JSON.parse(JSON.stringify(s))).layout,'table');
 assert.ok(designBrief(demos[0],s).includes('Catalogue: table'));
});

import {colourRange,textRuns,contentFields,contentValue} from '../src/design.js';
const exampleMeta={title:'About',description:'Description',points:[['First','Details'],['Second','More'],['Third','Other']]};
test('all six demos expose unique editing fields without altering original catalogue IDs',()=>{
 for(const d of demos){
  const fields=contentFields(d,exampleMeta);
  assert.equal(new Set(fields.map(f=>f[0])).size,fields.length);
  assert.equal(fields.length,12+d.items.length*2);
  const s=sanitizeDesign({copy:{item0Name:'My first item',headline:'My website'}});
  const r=resolveDesign(d,s);
  assert.equal(r.items[0][0],d.items[0][0]);
  assert.equal(contentValue(s,'item0Name',d.items[0][0]),'My first item');
  assert.equal(contentValue(defaults(),'headline',d.headline),d.headline);
 }
});
test('selected letters receive only the specified colour and overlapping selections are replaced',()=>{
 const marks=colourRange([],2,5,'#ff0000');
 assert.deepEqual(textRuns({marks:{headline:marks}},'headline','abcdefg'),[{text:'ab'},{text:'cde',color:'#ff0000'},{text:'fg'}]);
 const overlap=colourRange(marks,3,6,'#0000ff');
 assert.deepEqual(textRuns({marks:{headline:overlap}},'headline','abcdefg'),[{text:'ab'},{text:'c',color:'#ff0000'},{text:'def',color:'#0000ff'},{text:'g'}]);
});
test('edited content and font colours survive explicit restore and appear in enquiry',()=>{
 const s=sanitizeDesign({copy:{headline:'A new brand',invalid:'bad'},marks:{headline:[{start:2,end:5,color:'#aabbcc'},{start:5,end:7,color:'bad'}]},textStyle:{heading:'#123456',body:'#654321'}});
 assert.deepEqual(s.copy,{headline:'A new brand'});
 assert.equal(s.marks.headline.length,1);
 assert.equal(s.textStyle.body,'#654321');
 assert.deepEqual(sanitizeDesign(JSON.parse(JSON.stringify(s))),s);
 const brief=designBrief(demos[0],s,exampleMeta);
 assert.ok(brief.includes('Hero headline: A new brand'));
 assert.ok(brief.includes('Selected text: new — #aabbcc'));
 assert.equal(defaults().copy.headline,undefined);
 assert.deepEqual(defaults().marks,{});
});

test('original demo text and button colours meet 4.5:1 contrast',()=>{
 for(const demo of demos){assert.ok(contrast(demo.ink,demo.paper)>=4.5,demo.id+' body');assert.ok(contrast(demo.on,demo.accent)>=4.5,demo.id+' button')}
});
