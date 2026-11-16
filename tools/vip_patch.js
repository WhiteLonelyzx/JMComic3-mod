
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
const MAIN='main.9a45a3ff.js', MEMBER='3626.7b881acc.chunk.js', HOME='5840.e3cd4ea2.chunk.js';
const VIP='{ad_free:!0,ad_free_before:"\u6c38\u4e45"}';

// ============ A. 本地 VIP 状态（只影响客户端显示与去广告判定） ============
// A1 saveAuthData：登录成功后写入 localStorage 与 authUpdated 的 memberInfo 都带 VIP 标记
op(MAIN, 'const i=(e,t)=>{const n=Date.now()+36e5;',
        'const i=(e,t)=>{t=Object.assign({},t,'+VIP+');const n=Date.now()+36e5;');
// A2 GlobalContext 自动登录：登录接口返回后写入的 memberInfo 也带 VIP
op(MAIN, 'memberInfo:e.data', 'memberInfo:Object.assign({},e.data,'+VIP+')');
// A3 GlobalContext 初始值（从 localStorage 恢复）
op(MAIN, 't=JSON.parse(localStorage.getItem("memberInfo"))||f.memberInfo',
        't=Object.assign({},JSON.parse(localStorage.getItem("memberInfo"))||f.memberInfo,'+VIP+')');
// A4 会员卡状态文案：恒显示「超级JM人」
op(MEMBER, 'l.ad_free?a("member_card.super_JM_person"):a("member_card.JM_person")',
            '!0?a("member_card.super_JM_person"):a("member_card.JM_person")');
// A5 去广告到期：显示「永久」
op(MEMBER, 'children:l.ad_free_before', 'children:"\u6c38\u4e45"');
// A6 会员页自身从 localStorage 读的 memberInfo 同样带 VIP（影响通知弹窗等判定）
op(MEMBER, 'te=JSON.parse(localStorage.getItem("memberInfo"))',
            'te=((x)=>x?Object.assign({},x,'+VIP+'):x)(JSON.parse(localStorage.getItem("memberInfo")))');

// ============ B. 去掉 VIP 购买入口 ============
// B1 会员卡「兑换充能」按钮
op(MEMBER, '(0,j.jsx)("button",{className:"rounded-md bg-og text-white p-1 px-2",onClick:()=>i&&c((0,h.A)((0,h.A)({},d),{},{charge:!0})),children:a("member_card.promote_charging")}),', '');
// B2 会员卡「开启无敌」按钮
op(MEMBER, '(0,j.jsx)("button",{className:"rounded-md bg-og text-white p-1 px-2 ml-2",onClick:()=>i&&c((0,h.A)((0,h.A)({},d),{},{invincible:!0})),children:a("member_card.activate_invincibility")}),', '');
// B3 设置页「赞助禁漫 / 观看广告」整组（保留数组位置，避免索引错位）
const sponsorFind='{sponsor:[{title:(0,o.t)("setting.donate"),name:(0,o.t)("setting.donate"),link:"http://google.com"},{title:"",name:(0,o.t)("setting.watch_ads"),link:"http://google.com"}]}';
for(const f of ['3665.dc731682.chunk.js','5116.4f0b4c65.chunk.js','7152.91759535.chunk.js']) op(f, sponsorFind, '{sponsor:[]}');
// B4 首页悬浮「赞助」按钮
op(HOME, '(0,w.jsx)("button",{className:"w-14 h-14 rounded-full fixed bottom-[18rem] right-3 bg-og text-white z-40",children:(0,w.jsx)(r.N_,{to:"/pay?utm_source=platform&utm_medium=app_coffeicon",children:(0,w.jsx)($.A,{})})}),', '');
// B5 首页九宫格「赞助」入口
op(HOME, ',{icon:(0,w.jsx)("img",{src:"/images/coin.png",alt:"coin",className:"w-6 h-6"}),label:i("banner.sponsor"),link:"/pay?utm_source=platform&utm_medium=app_icon"}', '');


// B6 首页九宫格（最新/分类/游戏/小电影/小说…）原本和顶部广告轮播绑在同一个 Banner 里，
//    广告数据清空后整块不渲染 → 这里让 Banner 常驻（轮播本身受 adFreeStatus 控制，VIP 下自动隐藏）
op(HOME, 'D&&(null===(F=D.app_home_top)||void 0===F||null===(z=F.advs)||void 0===z?void 0:z.length)>0&&', '');

console.log(JSON.stringify(log,null,1));
console.log('VIP OPS OK:', log.length);
