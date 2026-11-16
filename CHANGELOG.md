# CHANGELOG

## v1.0 — 2026-11-16（基于官方 JMComic3 v2.1.11 / versionCode 1）

首个改版发布。

### 广告
- `FETCH_ALL_ADS_THUNK` / `FETCH_COVER_ADS_THUNK` 直接返回 `{}`，广告接口不再请求
- GlobalContext 不再从 localStorage 恢复 `adsList` / `adsContent`
- 关闭 OTA 热更新（`fetchRemoteVersion` 固定返回内置版本、`downloadBuildZip` 抛错）
- 移除 index.html 里的 Microsoft Clarity 会话录制脚本

### 限制
- 开屏广告页 SecondCover 挂载即跳过
- 补签（watchAds）取消强制 5 秒倒计时
- 通知广告弹窗关闭按钮不再延迟
- 去掉「此网址无法使用」拦截与每 5 秒一次的 debugger 探测

### 语言
- i18n 默认 `zh-CN`，`langCode` 默认 1
- 37 KB 繁体翻译表整体替换为简体词条
- 561 组繁简字表替换 2061 处硬编码文案（覆盖 61 个 JS chunk）
- `offline.html` 重写、`service-worker.js` 注释、`values-zh-rTW/rHK` 换简体
- 服务端下发内容（漫画标题 / 作者 / 线路名）保持原样

### 会员与等级
- `saveAuthData` / 自动登录 / 冷启动 / 会员页四处注入 `ad_free=true, ad_free_before="永久"`
- 去掉「兑换充能」「开启无敌」「赞助禁漫 / 观看广告」与首页悬浮赞助入口
- `level=99, level_name="LV.99"`；标签屏蔽页去掉 `level<8` 遮罩与禁用
- 网络测速取消每日 30 次上限，文案改「不限次数」

### 体验
- 启动流程（选线路 + 18 岁确认）改存 localStorage，只走一次；设置页连点版本号 5 次可重置
- `authExpiry` 1 小时 → 30 天
- HeaderAds 空容器隐藏（13 个 chunk）、首页空轮播区移除、九宫格恢复常驻
