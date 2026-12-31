# Instant 与 Codex 交接

仅在首次接手或环境迁移时使用。日常任务按 [开发入口](../AGENTS.md) 和 [文件地图](../README.md#map) 定位，不要求整包文档、历史聊天或启动构建。

## 最小任务卡

- Instant 交付目标页面或组件、期望变化、保持不变的范围和验收条件。有必要时附截图或复现步骤。
- 示例：只调整首页首屏标题的移动端行距，桌面端和其他页面保持原样，五种语言均不得截字。
- Codex 根据实际影响分级。跨会话只传已确认决定、涉及路径、验证结果及未决事项。进度见 [路线图](DEVELOPMENT_ROADMAP.md)。
- 工作目录为 `lufu-astro/`。同级 `site/` 原型和 `5LUFU_Brand_Production_Delivery_Pack_465947/` 品牌档案只读。
- 新环境遇到构建问题时按目标包的 `package.json`、锁文件和 [构建说明](../README.md) 核对依赖。

## Antigravity 交接时未核实的信息（历史快照）

To ensure zero hallucination across agent handovers, the following items were **not locally accessible or not yet finalized** at handover time (`2026-12-31`) and must **not** be guessed:

1. **Sibling Antigravity Session Transcripts (Dec 22–30, 2026)**:
   - While Dec 21–22 prototype logs exist in the original handover context, separate Antigravity conversation directories created between Dec 22 and Dec 30 are isolated by OS/sandbox permissions. All engineering decisions from Dec 22–30 were audited directly from `lufu-astro`'s complete 67-commit Git history, 5 milestone Git tags, source code, `DESIGN_SYSTEM.md`, and `LUFU_WEBSITE_MAINTENANCE.md`.
2. **Live Cloudflare Dashboard Runtime Secrets & Subdomain URL**:
   - The exact Cloudflare account ID, full `lufu-website-test.<account-subdomain>.workers.dev` URL, and which live secret values (`FORMSPREE_ENDPOINT` vs `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) are currently set in the remote Cloudflare dashboard cannot be inspected offline without Cloudflare authentication.
3. **Live Sanity Production Dataset Snapshot (`s91vrqab` / `production`)**:
   - Because no `.env` file is stored locally and Sanity production data was strictly protected from mutation during handover, exact live document counts/fields currently published in Sanity beyond what is recorded in `LUFU_WEBSITE_MAINTENANCE.md` and `sanity/*.mjs` scripts were not queried live during documentation authoring.
4. **Unfinalized Business Launch Credentials**:
   - LUFU's final production custom domain name, official sales email address, official WhatsApp/phone number, physical address, verified factory machine specs for `EQ-01..03`, and GA4/GSC IDs are pending business confirmation from the project owner.
5. **Remote GitHub Repository Settings**:
   - Remote GitHub branch protection rules, deploy keys, or Cloudflare Git integration webhooks on `https://github.com/Adrian-Wood591/lufu-website-test.git` cannot be verified from local `.git` metadata alone.
