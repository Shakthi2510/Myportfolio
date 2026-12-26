// Apply only to production HTML; Vite development and HMR remain functional.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,relative} from 'node:path';
const out=resolve('dist'),index=resolve(out,'index.html');
let html=await readFile(index,'utf8');
const policy=[
 "default-src 'none'", "script-src 'self'", "script-src-attr 'none'",
 "style-src 'self' 'unsafe-inline'", // React and motion use inline CSS properties.
 "img-src 'self' data:", "font-src 'self'", "connect-src 'none'",
 "frame-src 'self'", "object-src 'none'", "base-uri 'none'",
 "form-action 'none'", "worker-src 'none'", "media-src 'none'", "manifest-src 'self'"
].join('; ');
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="referrer" content="no-referrer">');
let count=0;
for(const m of [...html.matchAll(/<(?:script|link)\b[^>]+(?:src|href)="(\.\/assets\/[^"]+)"[^>]*>/g)]){
 const file=resolve(out,m[1]);if(relative(out,file).startsWith('..'))throw new Error('Invalid build asset');
 const bytes=await readFile(file),integrity='sha384-'+createHash('sha384').update(bytes).digest('base64');
 html=html.replace(m[0],m[0].replace(/>$/,' integrity="'+integrity+'">'));count++;
}
if(count<2||!html.includes('Content-Security-Policy'))throw new Error('Production hardening failed');
await writeFile(index,html);
console.log('Production CSP, referrer policy and integrity hashes added to '+count+' assets.');
