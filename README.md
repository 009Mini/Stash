<div align="center">

<h1>Stash 自用配置</h1>

<p>Stash 覆写配置与独立规则集，配套 Prokept 资源库。</p>

![Client](https://img.shields.io/badge/Client-Stash-6f42c1?style=flat-square)
![Type](https://img.shields.io/badge/Type-Override-2ea44f?style=flat-square)
![Updated](https://img.shields.io/badge/Updated-2026--12--30-lightgrey?style=flat-square)

[快速导入](#快速导入) · [内容](#内容) · [目录结构](#目录结构) · [使用说明](#使用说明)

</div>

## 快速导入

| 项目 | 文件 | 链接 | 说明 |
| --- | --- | --- | --- |
| 覆写配置 | `stoverride/stash-config-switcher.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/stash-config-switcher.stoverride) | Stash → 配置 → 覆写，从 URL 添加 |
| WeTalk 获取登录状态 | `stoverride/WeTalk-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/WeTalk-Capture.stoverride) | 登录后抓取一次访问凭据，成功即可关闭 MITM 与抓取覆写 |
| WeTalk 签到与视频奖励 | `stoverride/WeTalk-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/WeTalk-Checkin.stoverride) | 每天 08:55 定时运行，不声明 MITM；参数可在覆写详情中调整 |
| PingMe 获取登录状态 | `stoverride/PingMe-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/PingMe-Capture.stoverride) | 临时抓取登录状态与邀请码，完成后关闭 |
| PingMe 签到与视频奖励 | `stoverride/PingMe-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/PingMe-Checkin.stoverride) | 每天 08:25 定时运行，参数可调整 |
| 中国移动获取登录状态 | `stoverride/CMCC-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/CMCC-Capture.stoverride) | 临时保存中国移动 App 与活动页登录状态 |
| 中国移动签到 | `stoverride/CMCC-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/CMCC-Checkin.stoverride) | 每天 08:05 定时运行，不声明 MITM |
| 中国联通获取登录状态 | `stoverride/Unicom-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Unicom-Capture.stoverride) | 临时保存中国联通 App 与活动页登录凭证，完成后关闭 |
| 中国联通签到 | `stoverride/Unicom-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Unicom-Checkin.stoverride) | 默认每天 08:15 运行，Cron 可在覆写参数中修改；不声明 MITM |
| 美的服务获取登录状态 | `stoverride/Midea-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Midea-Capture.stoverride) | 从小程序响应与请求中保存登录状态 |
| 美的服务签到 | `stoverride/Midea-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Midea-Checkin.stoverride) | 每天 09:10 定时运行，不声明 MITM |
| 拼多多获取登录状态 | `stoverride/Pdd-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Pdd-Capture.stoverride) | 保存网页与 App 请求中的 Cookie、token 和风控字段 |
| 拼多多打卡 | `stoverride/Pdd-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Pdd-Checkin.stoverride) | 每天 08:18 定时运行，不声明 MITM |
| 拼多多百亿补贴 Cookie | `stoverride/Pdd-Cookie-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Pdd-Cookie-Capture.stoverride) | 保存 Paperclip 百亿补贴打卡脚本使用的 `pinduoduo_cookie` |
| QQ 音乐获取登录状态 | `stoverride/QQMusic-Capture.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/QQMusic-Capture.stoverride) | 进入金币签到页时保存登录材料 |
| QQ 音乐签到 | `stoverride/QQMusic-Checkin.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/QQMusic-Checkin.stoverride) | 每 5 分钟运行一次，只领取已可领取的奖励 |
| 中国移动 App 净化 | `stoverride/CMCC-Ad-Clean.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/CMCC-Ad-Clean.stoverride) | 原生 URL Rewrite 配合独立响应脚本，精简首页、导航与提示 |
| 中国联通净化 | `stoverride/Unicom.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Unicom.stoverride) | 原生规则、URL Rewrite 与图片 Mock 配合仓库内脚本；完整开关使用 App 内“净化设置” |
| 滴滴出行净化 | `stoverride/Didi-Clean.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Didi-Clean.stoverride) | 完全使用 Stash 原生规则、URL Rewrite 与 response-jq，无脚本 |
| 阿里巴巴去广告 | `stoverride/1688.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/1688.stoverride) | 原生规则与 Header Rewrite，配合仓库内响应脚本；仅保留一个首页频道开关 |
| 沃尔玛去广告 | `stoverride/Walmart.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Walmart.stoverride) | 原生规则与 Header Rewrite，配合仓库内响应脚本；保留两个原有开关 |
| 菜鸟去广告 | `stoverride/Cainiao.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Cainiao.stoverride) | 原生规则与 Header Rewrite，配合仓库内脚本；不设置冗余参数 |
| 得物去广告 | `stoverride/Poizon.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Poizon.stoverride) | 原生 URL Rewrite 配合仓库内响应脚本 |
| 大众点评去广告 | `stoverride/Dianping.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Dianping.stoverride) | 原生规则、URL Rewrite 与 Header Rewrite，配合仓库内二进制响应脚本 |
| 航旅纵横去广告 | `stoverride/Umetrip.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Umetrip.stoverride) | 原生规则与 URL Rewrite，配合仓库内二进制响应脚本 |
| 淘宝去广告 | `stoverride/Taobao.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Taobao.stoverride) | 原生规则、Header Rewrite 与 Mock，配合仓库内响应脚本；仅保留一个首页图标栏开关 |
| 知乎去广告 | `stoverride/Zhihu.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Zhihu.stoverride) | 原生规则配合仓库内请求与响应脚本；细分开关继续使用知乎 App 内面板 |
| 闲鱼去广告 | `stoverride/Xianyu.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/Xianyu.stoverride) | 保守拦截广告统计，配合 Mock 与仓库内脚本；保留五个可视化净化开关 |
| 波点音乐 | `stoverride/bodian-music.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/bodian-music.stoverride) | 波点音乐会员调试、去广告、下载等 |
| Spotify | `stoverride/Spotify.stoverride` | Worker 分发 | Spotify 去广告与 Premium 响应改写；实际覆写由部署者管理的 Worker 提供 |
| 云闪付去广告 | `rules/domain/unionpay-ads.list` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/rules/domain/unionpay-ads.list) | 独立规则集，按需引用 |
| Spotify IP | `rules/ipcidr/spotify.list` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/rules/ipcidr/spotify.list) | 独立 IP-CIDR 规则集，按需引用 |

> 这个仓库没有完整的 Stash 主配置，只有覆写和规则集。使用前请先准备可用的订阅或主配置。

## 资源库网页

`docs/` 是 **Prokept** 的静态资源网站，可部署到 GitHub Pages。首页、搜索、分类和资源详情只依赖本目录，不需要构建工具。可在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1 --directory docs`，然后打开 `http://127.0.0.1:8000/` 预览。

目录以 `docs/resources.json` 为准。`source` 和 `review` 条目仅链接原出处，不展示安装按钮。发布资源前应核对再分发许可、在 Stash TestFlight 上验证，以及确认 `stoverride/` 下的覆写和 `scripts/` 下的独立脚本均可通过 raw URL 读取，然后再把条目标记为 `published`。签到条目的 `files` 分别登记 `capture` 和 `checkin`，净化类登记 `override`；脚本不内联，文件名不加 `.stash`。适配文件保留原作者并加上 `009Mini`，署名只列名字。

## 内容

### 覆写

`stash-config-switcher.stoverride` 包含：

- 代理组：`Manual`、`Final`，以及香港、美国、新加坡、日本、台湾、其他
- 规则提供者：Repcz 的 `Direct`、`Lan`、`Reject`
- DNS：Tailscale 相关 `fake-ip-filter`
- 规则：Tailscale 直连、`Direct` / `Reject` / `Lan`、`GEOIP,CN`、`Final`

> 文件中的 `#!replace` 会整段替换对应字段，不是合并。导入前建议备份现有配置，避免覆盖自定义分组或规则。

`bodian-music.stoverride` 为波点音乐相关覆写，脚本通过仓库内的 `scripts/bdyy.js` 提供；已排除 `play/music/v2/audioUrl` 与 `checkRight` 的匹配，避免正常歌曲地址被替换为提示音。

`Spotify.stoverride` 记录 Spotify 覆写结构，将指定 `spclient` 请求改写到 Cloudflare Worker。广告接口由 Stash 本地 `reject-200`；配置与账户属性、Home、Search、Scroll 响应由 Worker 在云端改写。实际 Worker 地址及可导入的完整覆写由部署者管理的 Worker 分发，公开文档不记录具体地址。

`1688.stoverride`、`Walmart.stoverride`、`Cainiao.stoverride`、`Poizon.stoverride`、`Dianping.stoverride`、`Umetrip.stoverride`、`Taobao.stoverride`、`Zhihu.stoverride` 由 XinG9 对应模块适配为 Stash 当前语法：规则、URL Rewrite、Header Rewrite、Mock 和二进制模式尽量使用 Stash 原生能力，复杂动态改写统一由 `scripts/` 下的仓内脚本处理。覆写不包含内联 JavaScript，也不在运行时引用 XinG9 仓库地址；仅保留确有实际选择价值的少量可视化参数。

`Xianyu.stoverride` 由 Hey-sayiwanna 的 Hey 闲鱼模块适配为 Stash 当前语法：只对需要 MITM 的 `acs.m.goofish.com`、`g-acs.m.goofish.com` 与 `h5.m.goofish.com` 强制标准 TLS，保留明确的广告统计域名规则；AMDC、HTTPDNS、私有协议单点 IP 与全局 QUIC 拦截保持关闭，以免影响登录。Mock、Header Rewrite 与复杂请求/响应改写由 `scripts/xianyu.js` 处理。覆写不包含内联 JavaScript，也不在运行时引用上游脚本地址；核心净化项已映射为 Stash 可视化参数。

`Unicom.stoverride` 由 Tag36 的中国联通模块适配为 Stash 当前语法：原生规则、URL Rewrite 与四张本地图片 Mock 配合 `scripts/unicom.js`，完整开关继续使用 App 内“我的 → 净化设置”，因此不重复添加覆写参数。签到能力拆为 `Unicom-Capture.stoverride` 与 `Unicom-Checkin.stoverride`，共用 `scripts/unicom_sign.js`。

`Pdd-Cookie-Capture.stoverride` 仅负责保存 Paperclip 百亿补贴打卡脚本使用的 `pinduoduo_cookie`，与现有 `Pdd-Capture.stoverride` 的登录状态分开，不包含定时任务。

### 脚本

| 文件 | 内容 |
| --- | --- |
| `scripts/wetalk.js` | WeTalk 登录状态采集、签到、邀请码与视频奖励脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/pingme.js` | PingMe 登录状态采集、签到、邀请码与视频奖励脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/cmcc_sign.js` | 中国移动登录状态采集、签到与自动刷新脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/midea.js` | 美的服务登录状态采集、刷新与签到脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/pdddk.js` | 拼多多登录状态采集、打卡与任务脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/pinduoduo_cookie.js` | 拼多多百亿补贴 Cookie 获取脚本，原作者 `MaYIHEI`，适配署名 `009Mini` |
| `scripts/qqmusic.js` | QQ 音乐登录状态采集、金币签到与领奖脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/cmcc-ad-clean.js` | 中国移动 App 响应体净化脚本，作者 `TG@ZenMoFiShi`、`009Mini` |
| `scripts/unicom.js` | 中国联通 App 响应体净化与内置设置面板脚本，作者 `Tag36`、`009Mini` |
| `scripts/unicom_sign.js` | 中国联通登录凭证采集与每日多账号签到脚本，作者 `Tag36`、`009Mini` |
| `scripts/bdyy.js` | 波点音乐响应脚本，来源于 [WeiGiegie/666](https://github.com/WeiGiegie/666) |
| `scripts/1688.js` | 阿里巴巴去广告响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/walmart.js` | 沃尔玛去广告响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/cainiao.js` | 菜鸟去广告请求与响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/poizon.js` | 得物去广告响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/dianping.js` | 大众点评去广告响应脚本，原作者杏九、SummerSun，适配署名 `009Mini` |
| `scripts/umetrip.js` | 航旅纵横去广告二进制响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/taobao.js` | 淘宝去广告请求与响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/zhihu.js` | 知乎去广告请求与响应脚本，原作者杏九，适配署名 `009Mini` |
| `scripts/xianyu.js` | 闲鱼去广告设置页与响应脚本，原作者 Hey-sayiwanna，适配署名 `009Mini` |

### Cloudflare Worker

`workers/spotify-hono/` 是 Spotify 后端源码，采用 Hono，入口为 `src/index.ts`，共享 App 为 `src/hono.ts`。Worker 只允许白名单中的 Spotify `spclient` 主机和固定接口，不会成为任意网站的开放代理。部署与验证方式见该目录的 `README.md`。

### 规则集

| 文件 | 内容 |
| --- | --- |
| `rules/domain/unionpay-ads.list` | 云闪付相关广告域名 |
| `rules/ipcidr/spotify.list` | Spotify 相关 IP CIDR |

> 这两个规则集目前没有被覆写文件直接引用，属于独立资源，需要在主配置中按需添加 `rule-providers` 或规则。

## 目录结构

```text
Stash/
├── README.md
├── docs/
│   ├── index.html
│   ├── resources.json
│   ├── site.css
│   └── site.js
├── rules/
│   ├── domain/
│   │   └── unionpay-ads.list
│   └── ipcidr/
│       └── spotify.list
├── scripts/
│   ├── 1688.js
│   ├── bdyy.js
│   ├── cainiao.js
│   ├── cmcc-ad-clean.js
│   ├── cmcc_sign.js
│   ├── dianping.js
│   ├── midea.js
│   ├── pdddk.js
│   ├── pinduoduo_cookie.js
│   ├── pingme.js
│   ├── poizon.js
│   ├── qqmusic.js
│   ├── taobao.js
│   ├── umetrip.js
│   ├── unicom.js
│   ├── unicom_sign.js
│   ├── walmart.js
│   ├── wetalk.js
│   ├── xianyu.js
│   └── zhihu.js
├── workers/
│   └── spotify-hono/
│       ├── src/
│       │   ├── hono.ts
│       │   └── index.ts
│       └── README.md
└── stoverride/
    ├── 1688.stoverride
    ├── CMCC-Ad-Clean.stoverride
    ├── CMCC-Capture.stoverride
    ├── CMCC-Checkin.stoverride
    ├── Unicom-Capture.stoverride
    ├── Unicom-Checkin.stoverride
    ├── Cainiao.stoverride
    ├── Dianping.stoverride
    ├── Didi-Clean.stoverride
    ├── Midea-Capture.stoverride
    ├── Midea-Checkin.stoverride
    ├── Pdd-Capture.stoverride
    ├── Pdd-Checkin.stoverride
    ├── Pdd-Cookie-Capture.stoverride
    ├── PingMe-Capture.stoverride
    ├── PingMe-Checkin.stoverride
    ├── Poizon.stoverride
    ├── QQMusic-Capture.stoverride
    ├── QQMusic-Checkin.stoverride
    ├── Spotify.stoverride
    ├── Taobao.stoverride
    ├── Umetrip.stoverride
    ├── Unicom.stoverride
    ├── Walmart.stoverride
    ├── WeTalk-Capture.stoverride
    ├── WeTalk-Checkin.stoverride
    ├── Xianyu.stoverride
    ├── Zhihu.stoverride
    ├── bodian-music.stoverride
    └── stash-config-switcher.stoverride
```

## 使用说明

1. 先备份当前 Stash 配置，尤其是自定义的代理组和规则。
2. 签到资源先安装并临时启用对应的「获取登录状态」覆写，正常进入 App 完成保存后即可关闭或移除；不要长期开启这些 MITM。
3. 日常只安装并启用对应的「每日任务」覆写。它只包含 cron，不监听 App 流量；视频次数、通知、出口策略与超时可在覆写参数中修改。
4. 净化资源可直接安装。滴滴完全使用 Stash 原生规则、URL Rewrite 与 response-jq；其他应用净化覆写采用原生规则、URL Rewrite 或 Mock 与仓库内外部脚本配合的方式，不包含内联 JavaScript。
5. 将普通覆写或 Spotify 的 Worker 分发地址添加到 Stash「配置 → 覆写」，并检查合并后的代理组、规则与 DNS 是否符合当前配置。

## 更新记录

| 日期 | 内容 |
| --- | --- |
| 2026-12-30 | Prokept 站点导航加入品牌标识并统一图标样式，刷新 iOS 主屏幕图标缓存 |
| 2026-12-29 | 拼多多打卡将签到与消费券点亮结果合并为单条通知，Capture 仍即时发送 |
| 2026-12-29 | 新增拼多多百亿补贴 Cookie 获取覆写与仓内脚本；中国联通签到增加 Cron 可视化参数 |
| 2026-12-28 | 全量复核覆写规范：修正 Capture 绑定名与缺失的 `name`，移除不稳定的 HTTP 参数展开、无意义的 `max-size` 和正则负向前瞻，同步网页更新时间 |
| 2026-12-28 | 拼多多脚本改用 Stash 原生存储、通知与网络接口；抓取使用 Pdd.capture 绑定，并移除不稳定的参数展开 |
| 2026-12-28 | 新增中国联通净化、凭证抓取与每日签到覆写；脚本迁入仓库，完整开关保留在 App 内设置面板 |
| 2026-12-28 | 统一更新全部覆写的图标与元数据日期；同步 Prokept 资源更新时间 |
| 2026-12-26 | 新增 1688、沃尔玛、菜鸟、得物、大众点评、航旅纵横、淘宝、知乎八项净化覆写与独立脚本；更新 Prokept 资源目录 |
| 2026-12-24 | 新增 Prokept 资源网站；六项签到拆分为采集与每日任务覆写，另加两项净化 |
| 2026-12-22 | 新增 Spotify 覆写与 Hono Cloudflare Worker 后端；公开文档改为仅说明 Worker 分发方式 |
| 2026-12-19 | 新增波点音乐覆写 `bodian-music.stoverride` 与脚本 `scripts/bdyy.js` |
| 2026-12-11 | 补全 README；修正作者署名为 `@009Mini`；验证外部资源链接 |

## 免责声明

本仓库资源仅供个人学习与交流使用，请勿用于商业用途或违反相关服务条款的场景。
