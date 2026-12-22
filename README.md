<div align="center">

<h1>Stash 自用配置</h1>

<p>Stash 覆写配置与独立规则集，当前主线是规则分流、代理组和 DNS 实验。</p>

![Client](https://img.shields.io/badge/Client-Stash-6f42c1?style=flat-square)
![Type](https://img.shields.io/badge/Type-Override-2ea44f?style=flat-square)
![Updated](https://img.shields.io/badge/Updated-2026--12--19-lightgrey?style=flat-square)

[快速导入](#快速导入) · [内容](#内容) · [目录结构](#目录结构) · [使用说明](#使用说明)

</div>

## 快速导入

| 项目 | 文件 | 链接 | 说明 |
| --- | --- | --- | --- |
| 覆写配置 | `stoverride/stash-config-switcher.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/stash-config-switcher.stoverride) | Stash → 配置 → 覆写，从 URL 添加 |
| 波点音乐 | `stoverride/bodian-music.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/bodian-music.stoverride) | 波点音乐会员调试、去广告、下载等 |
| Spotify Dev | `stoverride/spotify-dev.stoverride` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/stoverride/spotify-dev.stoverride) | Spotify 去广告与 Premium 响应改写；需先部署 Worker 并替换地址 |
| 云闪付去广告 | `rules/domain/unionpay-ads.list` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/rules/domain/unionpay-ads.list) | 独立规则集，按需引用 |
| Spotify IP | `rules/ipcidr/spotify.list` | [raw](https://raw.githubusercontent.com/009Mini/Stash/main/rules/ipcidr/spotify.list) | 独立 IP-CIDR 规则集，按需引用 |

> 这个仓库没有完整的 Stash 主配置，只有覆写和规则集。使用前请先准备可用的订阅或主配置。

## 内容

### 覆写

`stash-config-switcher.stoverride` 包含：

- 代理组：`Manual`、`Final`，以及香港、美国、新加坡、日本、台湾、其他
- 规则提供者：Repcz 的 `Direct`、`Lan`、`Reject`
- DNS：Tailscale 相关 `fake-ip-filter`
- 规则：Tailscale 直连、`Direct` / `Reject` / `Lan`、`GEOIP,CN`、`Final`

> 文件中的 `#!replace` 会整段替换对应字段，不是合并。导入前建议备份现有配置，避免覆盖自定义分组或规则。

`bodian-music.stoverride` 为波点音乐相关覆写，脚本通过仓库内的 `scripts/bdyy.js` 提供；已排除 `play/music/v2/audioUrl` 与 `checkRight` 的匹配，避免正常歌曲地址被替换为提示音。

`spotify-dev.stoverride` 将指定 Spotify `spclient` 请求改写到自托管 Cloudflare Worker。广告接口由 Stash 本地 `reject-200`；配置与账户属性、Home、Search、Scroll 响应由 Worker 在云端改写。当前 Worker 地址仍是 `REPLACE_WITH_WORKER` 占位符，部署前不可直接使用。

### 脚本

| 文件 | 内容 |
| --- | --- |
| `scripts/bdyy.js` | 波点音乐响应脚本，来源于 [WeiGiegie/666](https://github.com/WeiGiegie/666) |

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
├── rules/
│   ├── domain/
│   │   └── unionpay-ads.list
│   └── ipcidr/
│       └── spotify.list
├── scripts/
│   └── bdyy.js
├── workers/
│   └── spotify-hono/
│       ├── src/
│       │   ├── hono.ts
│       │   └── index.ts
│       └── README.md
└── stoverride/
    ├── bodian-music.stoverride
    ├── spotify-dev.stoverride
    └── stash-config-switcher.stoverride
```

## 使用说明

1. 先备份当前 Stash 配置，尤其是自定义的代理组和规则。
2. 复制 `stoverride` 的 raw 链接，在 Stash 的「配置 → 覆写」中从 URL 添加。
3. 检查覆写后的 `proxy-groups`、`rule-providers`、`dns` 和 `rules` 是否符合你的订阅节点命名。
4. 如果只想使用规则集，不要导入整个覆写，单独添加对应的规则文件即可。
5. 使用 Tailscale 时，覆写已包含 `tailscaled.exe`、`100.64.0.0/10` 和相关域名的直连规则。

## 更新记录

| 日期 | 内容 |
| --- | --- |
| 2026-12-22 | 新增 Spotify Dev 覆写与 Hono Cloudflare Worker 后端 |
| 2026-12-19 | 新增波点音乐覆写 `bodian-music.stoverride` 与脚本 `scripts/bdyy.js` |
| 2026-12-11 | 补全 README；修正作者署名为 `@009Mini`；验证外部资源链接 |

## 免责声明

本仓库资源仅供个人学习与交流使用，请勿用于商业用途或违反相关服务条款的场景。
