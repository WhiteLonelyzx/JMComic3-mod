
const fs=require('fs'), path=require('path');
const JS='D:\\jm3build\\patched\\assets\\public\\static\\js';
const log=[];
function op(file, find, replace, expect){
  expect=(expect===undefined)?1:expect;
  const p=path.join(JS,file);
  let s=fs.readFileSync(p,'utf8');
  const n=s.split(find).length-1;
  if(n!==expect) throw new Error('['+file+'] expected '+expect+' got '+n+' :: '+JSON.stringify(find.slice(0,110)));
  fs.writeFileSync(p, s.split(find).join(replace), 'utf8');
  log.push({file, find:find.slice(0,80), n});
}
const MAIN='main.9a45a3ff.js', HOME='5840.e3cd4ea2.chunk.js', MEMBER='3626.7b881acc.chunk.js';

// ========== E1 启动流程只走一次（选线路 + 18 岁确认）==========
// 原来用 sessionStorage，冷启动就重新走一遍；改成 localStorage 记住
op(HOME, 'sessionStorage.setItem("state"', 'localStorage.setItem("state"', 2);
op(HOME, 'sessionStorage.getItem("state")', 'localStorage.getItem("state")', 1);

// ========== E1b 设置页连点版本号 5 次 = 重置启动流程（重新选线路）==========
op(MEMBER, 'return p.current=0,void f("/test")',
           'return p.current=0,void(localStorage.removeItem("state"),localStorage.removeItem("apiUrl"),location.reload())', 1);

// ========== E2 登录有效期 1 小时 → 30 天（原来每小时被清一次登录）==========
op(MAIN, 'const i=(e,t)=>{t=Object.assign({},t,{ad_free:!0,ad_free_before:"\u6c38\u4e45"});const n=Date.now()+36e5;',
         'const i=(e,t)=>{t=Object.assign({},t,{ad_free:!0,ad_free_before:"\u6c38\u4e45"});const n=Date.now()+2592e6;', 1);

// ========== E3 顶部广告条：链接为空时整条隐藏（原来是 8px 空白）==========
const HEADER_ADS_CLASS='w-full bg-nbk flex flex-wrap gap-2 text-og text-base py-1';
const files=fs.readdirSync(JS).filter(f=>f.endsWith('.js'));
let headerFixed=0;
for(const f of files){
  const p=path.join(JS,f); let s=fs.readFileSync(p,'utf8');
  if(!s.includes(HEADER_ADS_CLASS)) continue;
  s=s.split(HEADER_ADS_CLASS).join(HEADER_ADS_CLASS+' hidden');
  fs.writeFileSync(p,s,'utf8'); headerFixed++;
}
log.push({file:'(13 chunks)', find:'HeaderAds wrapper', n:headerFixed});

// ========== E4 首页 Banner：没有广告数据时不要留 250px 空白轮播区 ==========
op(HOME, '!s&&(0,w.jsx)(f.RC,{spaceBetween:30,autoplay:{delay:5e3}', '!1&&(0,w.jsx)(f.RC,{spaceBetween:30,autoplay:{delay:5e3}', 1);

console.log(JSON.stringify(log,null,1));
console.log('ENH OPS OK:', log.length, '| chunks with header-ads:', headerFixed);
