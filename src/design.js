import {isRecord,logoDataValid,plainText} from './security.js';
// Transient design settings. Saved snapshots are restored only on explicit request.
export const palettes=[
 ['Ocean','#eff5fa','#152d46','#2468a6','#ffffff','#132638','#edf6ff','#7eb8f2','#203b53'],
 ['Forest','#edf4ed','#1e3a2c','#3b6c50','#ffffff','#14271e','#e8f4ec','#91c7a1','#263c30'],
 ['Gold','#f5f0e6','#30281f','#89642c','#fffaf0','#242019','#f5e9d0','#d8b36d','#393025'],
 ['Burgundy','#f6eef2','#39222e','#88435f','#ffffff','#291d26','#f7eaf1','#d8a7c1','#402e3d'],
 ['Terracotta','#f9efe7','#492a22','#a94f38','#fffaf5','#321e19','#fce9db','#eaa184','#4b3027'],
 ['Slate','#eef1f4','#222b37','#475c74','#ffffff','#181f28','#eaf0f7','#9bb4d1','#2a3542'],
 ['Indigo','#f0eef9','#28234a','#5947b7','#ffffff','#211c36','#f2edff','#baa9ff','#343052'],
 ['Teal','#e9f5f3','#123b39','#16746d','#ffffff','#102c2c','#e2f5f2','#78d2c1','#204141'],
 ['Rose','#fbefef','#492b35','#ac506e','#fffafa','#341f29','#fbe9ee','#f2a4bb','#4b303c'],
 ['Mono','#f5f5f5','#202020','#353535','#ffffff','#191919','#f4f4f4','#bcbcbc','#2d2d2d'],
].map(([name,paper,ink,accent,surface,darkPaper,darkInk,darkAccent,darkSurface])=>({name,light:{paper,ink,accent,surface},dark:{paper:darkPaper,ink:darkInk,accent:darkAccent,surface:darkSurface}}));
export const fontOptions={original:'Original',inter:'Inter',dm:'DM Sans',serif:'Georgia',minimal:'Arial',editorial:'Times New Roman'};
const fonts={inter:'"Inter Local", Arial, sans-serif',dm:'"DM Sans Studio", Arial, sans-serif',serif:'Georgia, serif',minimal:'Arial, sans-serif',editorial:'"Times New Roman", serif'};
export const defaults=()=>({palette:'original',mode:'original',custom:{},font:'original',headingScale:100,bodyScale:100,layout:'default',button:'original',spacing:'original',name:'',logo:'',device:'desktop',copy:{},marks:{},textStyle:{}});
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
function rgb(v){if(v==='#fff')v='#ffffff';if(v==='#000')v='#000000';return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)}
export function luminance(v){return rgb(v).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0)}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function readable(ink,bg){return contrast(ink,bg)>=4.5?ink:contrast('#ffffff',bg)>=contrast('#000000',bg)?'#ffffff':'#000000'}
const full=v=>v==='#fff'?'#ffffff':v==='#000'?'#000000':v;
export function resolveDesign(d,s){
 const original={paper:full(d.paper),ink:full(d.ink),accent:full(d.accent),surface:luminance(d.paper)>.35?'#ffffff':'#302b25'};
 const p=palettes.find(x=>x.name===s.palette);
 const mode=s.mode==='original'?(luminance(d.paper)<.35?'dark':'light'):s.mode;
 let base=p?p[mode]:s.mode==='original'?original:mode==='dark'?{paper:'#1c1e25',ink:'#f3f4f8',accent:d.accent,surface:'#2b2e37'}:{paper:'#f8f9fa',ink:'#20242a',accent:d.accent,surface:'#ffffff'};
 base={...base,...s.custom};
 const colorsChanged=!!p||s.mode!=='original'||Object.keys(s.custom).length>0;
 const ink=colorsChanged?readable(base.ink,base.paper):d.ink;
 const surfaceInk=readable(ink,base.surface);
 const on=colorsChanged?readable('#ffffff',base.accent):d.on;
 const accentText=readable(base.accent,base.paper);
 const round={sharp:'0px',soft:'7px',rounded:'100px'}[s.button]||d.round;
 return {...d,name:s.name.trim()||d.name,logo:s.logo,paper:base.paper,ink,accent:base.accent,on,heading:fonts[s.font]||d.heading,bodyFont:fonts[s.font]||'Arial, Helvetica, sans-serif',round,surface:base.surface,surfaceInk,accentText,mode,colorsChanged,adjusted:colorsChanged&&ink!==base.ink,requestedInk:base.ink,designCopy:s.copy||{},designMarks:s.marks||{},textStyle:s.textStyle||{}};
}
export function sanitizeDesign(raw){
 const s=defaults();if(!isRecord(raw))return s;
 const allowed={palette:['original',...palettes.map(x=>x.name)],mode:['original','light','dark'],font:Object.keys(fontOptions),layout:['default','grid','list','table','horizontal'],button:['original','sharp','soft','rounded'],spacing:['original','compact','balanced','spacious'],device:['desktop','tablet','mobile']};
 for(const [k,values] of Object.entries(allowed))if(values.includes(raw[k]))s[k]=raw[k];
 for(const k of ['headingScale','bodyScale'])if(Number.isFinite(raw[k]))s[k]=Math.max(85,Math.min(120,Math.round(raw[k])));
 if(typeof raw.name==='string')s.name=plainText(raw.name,48);
 if(logoDataValid(raw.logo))s.logo=raw.logo;
 for(const k of ['paper','ink','accent','surface'])if(hex(raw.custom?.[k]))s.custom[k]=raw.custom[k];
 for(const [k,v] of Object.entries(isRecord(raw.copy)?raw.copy:{}))if(validField(k)&&typeof v==='string')s.copy[k]=plainText(v,300,true);
 for(const k of ['heading','body'])if(hex(raw.textStyle?.[k]))s.textStyle[k]=raw.textStyle[k];
 for(const [k,rs] of Object.entries(isRecord(raw.marks)?raw.marks:{})){if(!validField(k)||!Array.isArray(rs))continue;let ranges=[];for(const r of rs.slice(0,300))if(r&&typeof r==='object')ranges=colourRange(ranges,r.start,r.end,r.color);if(ranges.length)s.marks[k]=ranges;}
 return s;
}
export const snapshotKey=id=>'shakthi-demo-design-v1:'+id;
export function designBrief(d,s,meta){
 const r=resolveDesign(d,s);
 return ['Website design preferences','Demo: '+d.name,'Business name: '+r.name,'Palette: '+(s.palette==='original'?'Original':s.palette),'Theme: '+s.mode,'Background: '+r.paper,'Text: '+r.ink,'Accent: '+r.accent,'Surface: '+r.surface,'Font: '+fontOptions[s.font],'Heading size: '+s.headingScale+'%','Body size: '+s.bodyScale+'%','Catalogue: '+s.layout,'Buttons: '+s.button,'Spacing: '+s.spacing,'Logo: '+(s.logo?'Custom logo preview (attach separately)':'Default'),'Heading colour: '+(s.textStyle?.heading||'Theme default'),'Body colour: '+(s.textStyle?.body||'Theme default'),...(meta?contentFields(d,meta).filter(([key])=>key in (s.copy||{})||s.marks?.[key]?.length).flatMap(([key,label,original])=>[label+': '+contentValue(s,key,original),...(s.marks?.[key]||[]).map(r=>'  Selected text: '+contentValue(s,key,original).slice(r.start,r.end)+' — '+r.color)]):[])].join('\n');
}

// Each editable text field has a stable key, independent of catalogue/cart IDs.
export const heroActions={corporate:'Discuss your project',commerce:'Shop the collection',restaurant:'Reserve a table',realestate:'View homes',education:'Find your course',creative:'View the work'};
export function itemBody(d,i){return ['realestate','education'].includes(d.id)?i[1].split(' · ')[0]:i[1]}
export function contentFields(d,meta){
 const fields=[['headline','Hero headline',d.headline,'home'],['intro','Hero description',d.intro,'home'],['heroAction','Main button',heroActions[d.id],'home'],['section','Catalogue heading',d.section,'catalogue'],['aboutTitle','About heading',meta.title,'about'],['aboutDescription','About description',meta.description,'about']];
 d.items.forEach((i,n)=>{fields.push(['item'+n+'Name','Item '+(n+1)+' — name',i[0],'catalogue'],['item'+n+'Body','Item '+(n+1)+' — '+(d.id==='realestate'?'location':'description'),itemBody(d,i),'catalogue'])});
 meta.points.forEach(([title,body],n)=>fields.push(['point'+n+'Name','About point '+(n+1)+' — heading',title,'about'],['point'+n+'Body','About point '+(n+1)+' — description',body,'about']));
 return fields;
}
const validField=k=>/^(headline|intro|heroAction|section|aboutTitle|aboutDescription|item[0-5](Name|Body)|point[0-2](Name|Body))$/.test(k);
export const contentValue=(s,k,fallback)=>typeof s?.copy?.[k]==='string'?s.copy[k]:fallback;
export function colourRange(ranges,start,end,color){
 if(!hex(color)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>300)return ranges;
 const next=[]; for(const r of ranges){if(r.end<=start||r.start>=end)next.push(r);else{if(r.start<start)next.push({...r,end:start});if(r.end>end)next.push({...r,start:end})}}
 next.push({start,end,color});return next.sort((a,b)=>a.start-b.start).reduce((out,r)=>{const prev=out.at(-1);if(prev?.end===r.start&&prev.color===r.color)prev.end=r.end;else out.push({...r});return out},[]);
}
export function textRuns(s,key,fallback){
 const value=contentValue(s,key,fallback), ranges=s?.marks?.[key]||[];
 const out=[];let cursor=0;for(const r of ranges){const start=Math.max(cursor,Math.min(value.length,r.start)),end=Math.min(value.length,r.end);if(end<=start)continue;if(start>cursor)out.push({text:value.slice(cursor,start)});out.push({text:value.slice(start,end),color:r.color});cursor=end}
 if(cursor<value.length)out.push({text:value.slice(cursor)});return out;
}
