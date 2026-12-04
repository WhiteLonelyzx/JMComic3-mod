## 下载

两个下载源，任选其一：

- **GitHub**：https://github.com/WhiteLonelyzx/JMComic3-mod/releases
- **备用（自建）**：https://lonixbox.xyz/mods/root/jmcomic3/

> 两处内容一致；GitHub 打不开时走备用。

# JMComic3-mod

在官方 **JMComic3 v2.1.11**（`com.a7m3p9xv.t6qk2z8.app`）APK 上做的客户端改版补丁：去广告、全简体、本地会员状态。

> 本仓库只保存**补丁脚本与文档**，不包含官方 App 的任何原始源码、资源或签名证书。

## 下载

| 内容 | 地址 |
| --- | --- |
| 安装包（改版 APK） | https://lonixbox.xyz/mods/root/jmcomic3/ |
| 文件校验值 | https://lonixbox.xyz/mods/root/jmcomic3/05-%E6%A0%A1%E9%AA%8C%E5%80%BC/%E6%96%87%E4%BB%B6%E6%A0%A1%E9%AA%8C%E5%80%BC.txt |
| Release | https://git.lonixbox.xyz/lonix/JMComic3-mod/releases |

安装前必须**卸载官方版**（签名不同，无法覆盖安装；卸载会清空 App 本地数据）。

## 改了什么

- **广告**：切断 `ad_content_all` / `advertise_all` 两个广告接口，30+ 广告位不再渲染；关闭 OTA 热更新（否则补丁会被云端包覆盖）
- **语言**：i18n 默认 `zh-CN`，37 KB 繁体翻译表整体简体化，561 组繁简字表替换 2061 处硬编码文案
- **会员**：`memberInfo` 注入 `ad_free=true`，显示「超级JM人 / 永久」；去掉兑换充能、开启无敌、赞助入口
- **等级**：本地 `level=99 / LV.99`，标签屏蔽（原「等级 8 开放使用」）直接可用
- **测速**：取消每日 30 次上限，保留 10 秒间隔
- **体验**：启动流程只走一次（选线路 + 18 岁确认）、登录 30 天、空广告条与空轮播移除、九宫格恢复常驻
- **限制**：跳过开屏广告页、补签免广告、去掉「此网址无法使用」与 debugger 探测

完整清单见 [docs/修改说明.md](docs/修改说明.md)（32 项）。

## 构建

```bash
java -jar apktool_2.11.1.jar d -f -o decoded JMComic3.apk
node tools/pipeline_final.js    # 结构补丁 + 繁简转换 + 翻译表
node tools/vip_patch.js         # 本地会员 + 去购买入口 + 九宫格
node tools/enh_patch.js         # 启动流程 / 登录时长 / 空广告条
node tools/lv_patch.js          # 等级 99 / 标签屏蔽 / 测速不限次
node tools/postfix.js           # index.html / res / service-worker
java -jar apktool_2.11.1.jar b -f -o out/unsigned.apk patched
zipalign -p -f 4 out/unsigned.apk out/aligned.apk
apksigner sign --ks <你的证书> --out out/signed.apk out/aligned.apk
```

脚本里的路径写死为 `D:\jm3build`（apktool / aapt2 在中文路径下会失败，构建目录必须纯英文）。

## 说明

- 仅客户端改动；服务端计费的章节 / 金币由服务器判定，不受影响。
- 仅供本人设备使用，请勿二次分发。
- 与原版签名不同，依赖应用签名的第三方登录若被站点绑定会失效（本 App 用站点账号登录，一般无影响）。
