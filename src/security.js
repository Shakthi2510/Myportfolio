// Small, bounded browser-side inputs. No client-side validation is an authorization boundary.
export const MAX_LOGO_BYTES=1_000_000;
export const MAX_LOGO_PIXELS=4_000_000;
export const MAX_SNAPSHOT_CHARS=1_550_000;
export const MAX_REQUIREMENTS=24_000;
export const MAX_NAME=100;
export const MAX_EMAIL=254;
export const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
export function parseStored(raw,validate,fallback,max=MAX_SNAPSHOT_CHARS){
 if(typeof raw!=='string'||raw.length>max)return fallback;
 try{return validate(JSON.parse(raw));}catch{return fallback;}
}
export function namespaceKey(key,pathname='/'){
 return 'shakthi-portfolio:'+pathname.replace(/index\.html$/,'').replace(/\/?$/,'/')+':'+key;
}
export function plainText(value,max,multiline=false){
 if(typeof value!=='string')return '';
 // Preserve ordinary Unicode and multiline requirements, but strip invisible control characters.
 const text=value.replace(multiline?/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g:/[\x00-\x1f\x7f]/g,'').slice(0,max);
 return typeof text.toWellFormed==='function'?text.toWellFormed():Array.from(text,c=>c.length===1&&/[\uD800-\uDFFF]/.test(c)?'\uFFFD':c).join('');
}
export function logoType(bytes){
 if(bytes.length<12)return '';
 if([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return 'image/png';
 if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
 if(String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')return 'image/webp';
 return '';
}
// Read raster dimensions before decoding to reject compressed oversized images.
export function logoDimensions(bytes){
 const type=logoType(bytes),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(o)=>String.fromCharCode(...bytes.slice(o,o+4));
 if(type==='image/png'&&bytes.length>=24&&v.getUint32(8)===13&&tag(12)==='IHDR')return [v.getUint32(16),v.getUint32(20)];
 if(type==='image/jpeg'){
  for(let i=2;i+4<bytes.length;){
   if(bytes[i++]!==255)return null;
   while(bytes[i]===255)i++;
   const marker=bytes[i++];if(marker===0xda||marker===0xd9)return null;
   if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
   if(i+2>bytes.length)return null;
   const size=v.getUint16(i);if(size<2||i+size>bytes.length)return null;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&size>=7)return [v.getUint16(i+5),v.getUint16(i+3)];
   i+=size;
  }
 }
 if(type==='image/webp'&&bytes.length>=30){
  if(tag(12)==='VP8X')return [1+bytes[24]+256*bytes[25]+65536*bytes[26],1+bytes[27]+256*bytes[28]+65536*bytes[29]];
  if(tag(12)==='VP8L'&&bytes[20]===0x2f){const bits=v.getUint32(21,true);return [1+(bits&0x3fff),1+((bits>>>14)&0x3fff)];}
  if(tag(12)==='VP8 '&&bytes[23]===0x9d&&bytes[24]===1&&bytes[25]===0x2a)return [v.getUint16(26,true)&0x3fff,v.getUint16(28,true)&0x3fff];
 }
 return null;
}
export function logoDimensionsSafe(dimensions){
 return Array.isArray(dimensions)&&dimensions.length===2&&dimensions.every(n=>Number.isSafeInteger(n)&&n>0&&n<=4096)&&dimensions[0]*dimensions[1]<=MAX_LOGO_PIXELS;
}
export function logoDataValid(value){
 if(typeof value!=='string'||value.length>1_400_000)return false;
 const m=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
 if(!m||m[2].length%4!==0)return false;
 try{return logoType(Uint8Array.from(atob(m[2].slice(0,24)),c=>c.charCodeAt(0)))===m[1];}catch{return false;}
}
export function safeEnquiryFields(entries){
 const allowed={Name:MAX_NAME,Email:MAX_EMAIL,Industry:60,Requirements:MAX_REQUIREMENTS,Budget:80,Date:10,Time:5,Guests:2,Delivery:80,Message:2000};
 return [...entries].filter(([key])=>Object.hasOwn(allowed,key)).map(([key,value])=>[key,plainText(value,allowed[key],key==='Requirements'||key==='Message').trim()]);
}
