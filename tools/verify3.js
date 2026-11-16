
const fs=require('fs'), path=require('path');
const ROOT='D:\\jm3build';
const DEC=path.join(ROOT,'decoded'), OUT=path.join(ROOT,'patched');
const s0=fs.readFileSync(path.join(DEC,'assets','public','static','js','main.9a45a3ff.js'),'utf8');
const re=/JSON\.parse\('/g; let m,found=[];
while((m=re.exec(s0))){const start=m.index+m[0].length;let i=start,esc=false;
 while(i<s0.length){const c=s0[i];if(esc){esc=false;i++;continue;}if(c==='\\'){esc=true;i++;continue;}if(c==="'")break;i++;}
 if(i-start>20000)found.push({start,end:i});}
const twO=JSON.parse(s0.slice(found[0].start,found[0].end));
const cnO=JSON.parse(s0.slice(found[1].start,found[1].end));
const han=/[\u3400-\u9fff]/;
function collect(o,set){const walk=v=>{if(typeof v==='string'){for(const ch of v) if(han.test(ch))set.add(ch);}
 else if(Array.isArray(v))v.forEach(walk); else if(v&&typeof v==='object')Object.values(v).forEach(walk);};walk(o);return set;}
const twC=collect(twO,new Set()), cnC=collect(cnO,new Set());
const tradOnly=new Set([...twC].filter(c=>!cnC.has(c)));
// chars in CN block that are trad-only  => 翻译遗漏
const cnLeaks=[...cnC].filter(c=>tradOnly.has(c));
console.log('CN-block traditional leftovers:', cnLeaks.length, cnLeaks.join(''));
// chars in patched app that are trad-only
function walk(dir,out=[]){for(const f of fs.readdirSync(dir)){const p=path.join(dir,f);const st=fs.statSync(p);
 if(st.isDirectory())walk(p,out);else out.push(p);}return out;}
const files=walk(OUT).filter(p=>/\.(js|json|html|xml|css)$/i.test(p) && !/values-ja|values-ko/.test(p));
const appChars=new Set();
for(const p of files){const txt=fs.readFileSync(p,'utf8');
 const dec=txt.replace(/\\u([0-9a-fA-F]{4})/g,(mm,h)=>String.fromCharCode(parseInt(h,16)));
 for(const ch of dec) if(han.test(ch)) appChars.add(ch);}
const still=[...appChars].filter(c=>tradOnly.has(c));
console.log('app chars that look traditional:', still.length, still.join(''));
