
const fs=require('fs'), path=require('path');
const ROOT='D:\\jm3build';
const DEC=path.join(ROOT,'decoded');
const OUT=path.join(ROOT,'patched');

if(fs.existsSync(OUT)) fs.rmSync(OUT,{recursive:true,force:true});
fs.cpSync(DEC,OUT,{recursive:true});
const JS=path.join(OUT,'assets','public','static','js');
const MAIN='main.9a45a3ff.js';
const report={structural:[],chars:0,words:0,jsonSwap:null};

const rd=p=>fs.readFileSync(p,'utf8');
const wr=(p,s)=>fs.writeFileSync(p,s,'utf8');
function scanBalanced(s,openIdx){const open=s[openIdx];const close={'{':'}','(':')','[':']'}[open];if(!close)throw new Error('bad open');
 let d=0,inStr=null;for(let i=openIdx;i<s.length;i++){const ch=s[i];
  if(inStr){if(ch==='\\'){i++;continue;}if(ch===inStr)inStr=null;continue;}
  if(ch==='"'||ch==="'"){inStr=ch;continue;} if(ch==='\u0060'){inStr='\u0060';continue;}
  if(ch===open)d++;else if(ch===close){d--;if(d===0)return i;}}return -1;}
function opLiteral(file,find,replace,expect){expect=(expect===undefined)?1:expect;
 const p=path.join(JS,file);let s=rd(p);const c=s.split(find).length-1;
 if(c!==expect)throw new Error('['+file+'] expected '+expect+' got '+c+' :: '+JSON.stringify(find.slice(0,110)));
 wr(p,s.split(find).join(replace));report.structural.push({file,find:find.slice(0,80),n:c});}
function sliceOf(file,a,b){const s=rd(path.join(JS,file));const i=s.indexOf(a);
 if(i<0)throw new Error('start not found '+a); if(s.indexOf(a,i+1)>=0)throw new Error('start not unique '+a);
 const j=s.indexOf(b,i); if(j<0)throw new Error('end not found '+b); return s.slice(i,j+b.length);}
function opFnBodyByToken(file,innerToken,newBody){const p=path.join(JS,file);let s=rd(p);
 const t=s.indexOf(innerToken); if(t<0)throw new Error('token not found '+innerToken);
 const head=s.slice(0,t); const re=/(?:async )?function\s*[A-Za-z_$][\w$]*\s*\(\s*\)/g; let m,last=null; while((m=re.exec(head)))last=m;
 if(!last)throw new Error('enclosing fn not found'); let k=last.index+last[0].length; while(s[k]!=='{')k++;
 const end=scanBalanced(s,k); wr(p,s.slice(0,k+1)+newBody+s.slice(end)); report.structural.push({file,fn:innerToken});}

// ---- structural ----
opLiteral(MAIN, sliceOf(MAIN,'try{const e=(0,o.G6)("API_ADVERTISE_CONTENT_COVER");','.data}'), 'try{return{}}');
opLiteral(MAIN, sliceOf(MAIN,'try{const e=(0,o.G6)("API_ADVERTISE_ALL");','.data}'), 'try{return{}}');
opFnBodyByToken(MAIN,'static/jmapp3apk/version.json?t=','return p');
opFnBodyByToken(MAIN,'static/jmapp3apk/build.enc?v=','throw new Error("OTA disabled")');
opLiteral(MAIN,'alert("\\u6b64\\u7f51\\u5740\\u65e0\\u6cd5\\u4f7f\\u7528\\uff0c\\u8bf7\\u53bb\\u5b98\\u65b9\\u7f51\\u7ad9\\u4e0b\\u8f7dApp"),window.location.href="/blocked"','0');
opLiteral(MAIN,'alert("\\u6b64\\u7f51\\u5740\\u65e0\\u6cd5\\u4f7f\\u7528\\uff0c\\u8bf7\\u53bb\\u5b98\\u65b9\\u7f51\\u7ad9\\u4e0b\\u8f7dApp"),window.location.replace("/blocked")','0');
opLiteral(MAIN,'lng:"zh-TW",fallbackLng:"zh-TW"','lng:"zh-CN",fallbackLng:"zh-CN"');
opLiteral(MAIN,'langCode:"0",lang:"TW"','langCode:"1",lang:"CN"');
opLiteral(MAIN,'localStorage.setItem("langCode","0")','localStorage.setItem("langCode","1")');
opLiteral(MAIN,'s=JSON.parse(localStorage.getItem("adsList"))||{},l=JSON.parse(localStorage.getItem("adsContent"))||{}','s={},l={}');
opLiteral('7044.34d24731.chunk.js','const Ne=()=>{re&&!fe||(','const Ne=()=>{0&&!fe||(');
opLiteral('7044.34d24731.chunk.js','be=(0,T.S0)(3e3)','be=!0');
opLiteral('6695.c978d81b.chunk.js','ee&&(se?B(!0):P((0,a.A)((0,a.A)({},E),{},{watchAds:!0})))','ee&&B(!0)');

opLiteral('5840.e3cd4ea2.chunk.js','G=e=>{const{onNext:t}=e,{t:s}=(0,n.Bd)(),i=(0,X.S0)(3e3);return','G=e=>{const{onNext:t}=e,{t:s}=(0,n.Bd)();(0,a.useEffect)((()=>{t()}),[]);if(1)return null;const i=(0,X.S0)(3e3);return');
// ---- char conversion ----
const charMap=JSON.parse(fs.readFileSync(path.join(ROOT,'char_map_curated.json'),'utf8'));
const wordFixes=[['\\u7f51\\u8def','\\u7f51\\u7edc'],['\\u5feb\\u53d6','\\u7f13\\u5b58']]; // 网路->网络, 快取->缓存 (after char conv)
function applyChars(s){
  let n=0;
  s=s.replace(/\\u([0-9a-fA-F]{4})/g,(m,h)=>{const ch=String.fromCharCode(parseInt(h,16));const to=charMap[ch];
    if(to){n++;return '\\u'+to.charCodeAt(0).toString(16).padStart(4,'0');} return m;});
  let res='';for(const ch of s){const to=charMap[ch];if(to){n++;res+=to;}else res+=ch;}
  return {text:res,n};
}
for(const f of fs.readdirSync(JS).filter(f=>f.endsWith('.js'))){
  const p=path.join(JS,f); const {text,n}=applyChars(rd(p));
  if(n>0){ wr(p,text); report.chars+=n; }
}
// word fixes
for(const f of fs.readdirSync(JS).filter(f=>f.endsWith('.js'))){
  const p=path.join(JS,f); let s=rd(p); let touched=0;
  for(const [a,b] of wordFixes){ const c=s.split(a).length-1; if(c>0){ s=s.split(a).join(b); touched+=c; } }
  if(touched){ wr(p,s); report.words+=touched; }
}

// ---- TW translation block := CN block ----
{
  let s=rd(path.join(JS,MAIN));
  const re=/JSON\.parse\('/g; let m,found=[];
  while((m=re.exec(s))){const start=m.index+m[0].length;let i=start,esc=false;
    while(i<s.length){const c=s[i];if(esc){esc=false;i++;continue;}if(c==='\\'){esc=true;i++;continue;}if(c==="'")break;i++;}
    if(i-start>20000)found.push({start,end:i});}
  const twO=JSON.parse(s.slice(found[0].start,found[0].end));
  const cnO=JSON.parse(s.slice(found[1].start,found[1].end));
  const mc=str=>{let o='';for(const ch of str)o+=charMap[ch]||ch;return o;};
  function merge(a,b){
    if(Array.isArray(a)&&Array.isArray(b))return b.map((v,i)=>i<a.length?merge(a[i],v):v);
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      const out={};for(const k of Object.keys(a)){out[k]=(k in b)?merge(a[k],b[k]):(typeof a[k]==='string'?mc(a[k]):a[k]);}
      for(const k of Object.keys(b))if(!(k in out))out[k]=b[k];
      return out;}
    if(typeof b==='undefined')return typeof a==='string'?mc(a):a;
    return b;}
  const merged=merge(twO,cnO);
  let json=JSON.stringify(merged).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  let lit='';
  for(const ch of json){const cp=ch.codePointAt(0);
    if(cp>=0x20&&cp<=0x7e)lit+=ch;
    else if(cp<=0xffff)lit+='\\u'+cp.toString(16).padStart(4,'0');
    else{const hi=Math.floor((cp-0x10000)/0x400)+0xD800,lo=(cp-0x10000)%0x400+0xDC00;lit+='\\u'+hi.toString(16)+'\\u'+lo.toString(16);}}
  wr(path.join(JS,MAIN), s.slice(0,found[0].start)+lit+s.slice(found[0].end));
  report.jsonSwap={oldLen:found[0].end-found[0].start,newLen:lit.length};
}
fs.writeFileSync(path.join(ROOT,'patch_report.json'),JSON.stringify(report,null,1),'utf8');
console.log(JSON.stringify(report,null,1));
