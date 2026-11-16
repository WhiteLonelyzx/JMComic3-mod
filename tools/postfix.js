
const fs=require('fs'), path=require('path');
const OUT='D:\\jm3build\\patched';
const PUB=path.join(OUT,'assets','public');
const RES=path.join(OUT,'res');

// service-worker comment
const swPath=path.join(PUB,'service-worker.js');
let sw=fs.readFileSync(swPath,'utf8');
sw=sw.replace(/\/\/[^\r\n]*http\(s\)/, '// 过滤非 http(s)');
fs.writeFileSync(swPath, sw, 'utf8');

// res locales: zh-rTW / zh-rHK := zh-rCN
const cn=fs.readFileSync(path.join(RES,'values-zh-rCN','strings.xml'),'utf8');
for(const d of ['values-zh-rTW','values-zh-rHK']){
  fs.writeFileSync(path.join(RES,d,'strings.xml'), cn, 'utf8');
}

// index.html: lang -> CN, drop Clarity tracker, force simplified locale + clear ad caches
const idxPath=path.join(PUB,'index.html');
let idx=fs.readFileSync(idxPath,'utf8');
idx=idx.replace('lang="TW"','lang="CN"');
idx=idx.replace(/<script type="text\/javascript">"localhost"[\s\S]*?<\/script>/, '');
const boot='<script type="text/javascript">(function(){try{localStorage.setItem("langCode","1"),localStorage.setItem("lang","CN"),localStorage.removeItem("adsList"),localStorage.removeItem("adsContent"),localStorage.removeItem("oldAdsCache")}catch(e){}})();</script>';
if(!idx.includes('localStorage.setItem("langCode","1")')) idx=idx.replace('<script defer="defer"', boot+'<script defer="defer"');
fs.writeFileSync(idxPath, idx, 'utf8');
console.log('index.html patched:', idx.includes('lang="CN"'), '| clarity gone:', !idx.includes('clarity.ms'), '| bootstrap:', idx.includes('langCode'));

console.log('postfix done');
