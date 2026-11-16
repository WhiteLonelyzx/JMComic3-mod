
const fs=require('fs'), path=require('path');
const JS='D:\\jm3build\\patched\\assets\\public\\static\\js';
const log=[];
function op(file, find, replace, expect){
  expect=(expect===undefined)?1:expect;
  const p=path.join(JS,file);
  let s=fs.readFileSync(p,'utf8');
  const n=s.split(find).length-1;
  if(expect!==-1 && n!==expect) throw new Error('['+file+'] expected '+expect+' got '+n+' :: '+JSON.stringify(find.slice(0,110)));
  fs.writeFileSync(p, s.split(find).join(replace), 'utf8');
  log.push({file, find:find.slice(0,70), n});
}
const MAIN='main.9a45a3ff.js', MEMBER='3626.7b881acc.chunk.js';
const VIP='{ad_free:!0,ad_free_before:"\u6c38\u4e45"}';

// ===== L1 本地把等级抬到最高（客户端所有 level 门槛直接放行）=====
op(MAIN, VIP, VIP.slice(0,-1)+',level:99,level_name:"LV.99"}', -1);
op(MEMBER, VIP, VIP.slice(0,-1)+',level:99,level_name:"LV.99"}', -1);

// ===== L2 标签屏蔽：去掉「等级 8 开放使用」遮罩与禁用=====
op(MEMBER, 'className:o.level<8?"pointer-events-none select-none":""', 'className:""', 1);
op(MEMBER, 'o.level<8&&(0,j.jsx)("div",{className:"absolute inset-0 flex items-center justify-center rounded-lg bg-black/60',
           '!1&&(0,j.jsx)("div",{className:"absolute inset-0 flex items-center justify-center rounded-lg bg-black/60', 1);

// ===== L3 网络测速：取消每日次数上限（保留 10 秒间隔）=====
op(MEMBER, 'N=m.count>=30', 'N=!1', 1);
op(MEMBER, 'N?l("member.speed_test_limit_reached_hint",{limit:30}):l("member.speed_test_remaining_hint",{remaining:30-m.count})',
           'l("member.speed_test_remaining_hint",{remaining:""})', 1);
// 文案改成「不限次数」（两套语言表都是同一份简体，全局替换）
op(MAIN, '\\u4eca\\u65e5\\u5269\\u4f59 {{remaining}} \\u6b21\\uff08\\u6bcf\\u6b21\\u95f4\\u9694\\u9700 10 \\u79d2\\u4ee5\\u4e0a\\uff09',
           '\\u4e0d\\u9650\\u6b21\\u6570\\uff08\\u6bcf\\u6b21\\u95f4\\u9694\\u9700 10 \\u79d2\\u4ee5\\u4e0a\\uff09', -1);

console.log(JSON.stringify(log,null,1));
console.log('LEVEL/SPEED OPS OK:', log.length);
