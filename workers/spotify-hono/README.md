# Spotify Hono Workers Backend

这是一个用于替代旧 `Spotify.Dev.stoverride` 中第三方 Cloudflare Worker 的自托管后端。
它使用 Hono，运行在 Cloudflare Workers 上，并保持“覆写把指定 Spotify 请求改写为 Worker URL，
Worker 转发到 Spotify 后修改响应”的整体写法。

本目录是 `009Mini/Stash` 仓库中的 Hono Worker 源码；Cloudflare 尚未部署，也没有配置线上域名或密钥。

## 运行入口

- `src/hono.ts` 创建并导出完整的 Hono App，包含中间件、路由、代理和响应改写。
- `src/index.ts` 只导入这个 App 并执行 `export default app`，作为 Cloudflare Workers 入口。

因此同一份 Hono App 也可以由其他 Fetch API 适配器调用 `app.fetch(request)`；
Cloudflare Workers 则原生支持默认导出的 Hono App，不需要 `$request` 或 `$done` 包装。

## 功能

覆写会把以下 Spotify 请求转发到 Worker：

- `bootstrap/v1/bootstrap`
- `user-customization-service/v1/customize`
- `nebula/v1/configuration/attributes`
- `remote-config-resolver/v3/configuration`
- `browsita/v1/browse`
- `casita/v1/feeds`
- `casita/v1/home/default`
- `scrollsita/v1/scroll/spotify:track:<id>`

Worker 会：

- 把请求代理到原始 Spotify `spclient` 主机，并保留 `Authorization`、`client-token` 等请求头。
- 重写 Premium 配置与账户属性，包括 `streaming=true`、`ads=false`、
  `player-license=premium` 和 `player-license-v2=premium`。
- 移除 Home、Search 和 Scroll protobuf 响应中的广告区块。
- 对未知 protobuf 布局或异常响应安全透传，不尝试猜测结构。
- 在 Worker 端移除 `If-None-Match` 与 `If-Modified-Since`，避免 Spotify 返回 `304`
  后客户端继续使用旧缓存。

广告、`capping-api`、`gabo-receiver-service`、`net-fortune` 和 `pendragon`
请求由覆写直接 `reject-200`，不会到达 Worker。

## 与旧 Worker 的差异

- 旧 Worker 可以代理任意 host，是开放反代；本项目只允许 Spotify `spclient` host 和固定接口。
- 旧 Worker 源码不可见；本项目把代理、protobuf 改写和广告清理逻辑全部放在可审查源码中。
- 请求令牌只发送给用户自己部署的 Worker，再由 Worker 转发到官方 Spotify 主机。Worker 日志不记录请求头。
- 如果 Spotify 忽略 `Accept-Encoding: identity` 仍返回压缩体，Worker 原样透传，避免错误移除
  `Content-Encoding` 导致响应损坏。

## 本地审查

需要 Node.js 22。

```powershell
npm install
npm test
npm run typecheck
npm run bundle
```

`npm run bundle` 使用 Wrangler `--dry-run`，只生成打包结果，不会上传或部署。

## 部署后的两步操作

1. 在 Cloudflare 部署 Hono Worker，记录实际 `workers.dev` 主机名。
2. 把仓库根目录 `stoverride/spotify-dev.stoverride` 中的 `REPLACE_WITH_WORKER` 替换成该主机名。

对应命令如下，当前未执行：

```powershell
npx wrangler login
npx wrangler deploy
```

部署完成后，在 Stash 中订阅或本地导入仓库根目录的 `stoverride/spotify-dev.stoverride`。
该文件中的远程地址必须是部署后的实际 Worker 地址。

## 配置

`wrangler.jsonc` 默认不设置额外变量。可选变量：

- `HIDE_PODCAST_RECOMMENDATIONS=true`：隐藏 `casita/v1/home/default` 中的播客推荐；
  默认关闭，保持与 001ProMax 的主要行为一致。

## 目录结构

- `src/hono.ts`：共享 Hono App、路由、上游代理、请求头和响应处理。
- `src/index.ts`：只负责导出 Cloudflare Workers 入口。
- `src/spotify/proto.js`：配置与账户属性 protobuf 改写，含 `streaming=true`。
- `src/spotify/strip/`：Home、Search、Scroll 广告区块清理。
- `../../stoverride/spotify-dev.stoverride`：仓库根目录下的 Stash 覆写模板。
- `test/spotify.test.ts`：protobuf、广告清理、Hono 代理和覆写规则的本地测试。
- `vendor/loon-plugins/`：上游 MIT 源码副本，便于逐项审查改动。

## 限制

- 这是根据公开源码和旧 Worker 抓包行为重建的实现，不是旧 Worker 私有源码。
- Spotify 更新 protobuf 结构后，未识别的布局会透传；需要根据新抓包更新解析器。
- 本项目不包含 DualSubs、歌词翻译或 PreferencePanes 配置页面。
- 当前覆写文件保留占位 `.workers.dev` 主机名，上传前必须替换。

第三方代码来源与许可证见 `THIRD_PARTY_NOTICES.md` 和
`LICENSE.devchristian1337`。
