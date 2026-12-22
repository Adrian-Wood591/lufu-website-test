# LUFU 国际 B2B 官网（Astro + Sanity CMS + Cloudflare Pages + Resend）

本工程是 LUFU 官网的生产级架构版本，完整保留了原有视觉设计（森林绿 + 薄荷绿通透配色、悬浮胶囊导航、国旗切换器与插画首屏），并将全站升级为**真正独立的静态 SEO 页面**。

## 核心特性
- **首批 5 国精翻上线**：英语（`/`）、泰语（`/th/`）、印地语（`/hi/`）、越南语（`/vi/`）、西班牙语（`/es/`），含 100% 完整正文、详情页、FAQ 与表单翻译；Sanity 后台预置 14 语种结构，后续翻译完可一键开启。
- **极致性能与 SEO**：每个页面均为 ~20 KB 独立预渲染静态 HTML（告别旧版 220 KB 重复单页壳），3 张核心插画已压缩瘦身 83%（仅 382 KB），内置自动生成的多语种 `sitemap.xml`、`robots.txt`、`hreflang` 及 `Product`/`Article`/`FAQPage`/`BreadcrumbList` JSON-LD。
- **可视化内容后台（Sanity CMS）**：`sanity/` 目录已内置中文友好字段模型（站点全局配置、产品设备、菌种方案、项目案例、行业文章、FAQ），未配置 Sanity ID 时自动使用本地 5 语种数据无缝构建。
- **安全询盘发信（Cloudflare Pages + Resend）**：`functions/api/inquiry.js` 支持 Resend 业务发信、自动向买家发送确认回执、蜜罐防机器人及可选 Cloudflare Turnstile 人机验证。

## 常用本地命令
```bash
npm install      # 安装依赖
npm run dev      # 启动本地开发预览（http://localhost:4321）
npm run build    # 构建生产静态站点到 dist/ 目录
```

## 上线 4 步走（GitHub + Cloudflare Pages + Resend）
1. **推送到 GitHub**：将整个 `lufu-astro/` 文件夹作为根目录推送到私有 GitHub 仓库。
2. **连接 Cloudflare Pages**：在 Cloudflare 控制台选择 **Workers & Pages → Connect to Git**：
   - **Framework preset**：`Astro`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - （Cloudflare 会自动识别根目录下的 `functions/api/inquiry.js`、`dist/_redirects` 和 `dist/_headers`）
3. **配置环境变量（Cloudflare 控制台 Settings → Environment variables）**：
   - `SITE_URL`：你的正式域名（如 `https://www.lufumachinery.com`）
   - `RESEND_API_KEY`：Resend 发信密钥
   - `INQUIRY_TO_EMAIL`：接收询盘的 LUFU 业务邮箱
   - `INQUIRY_FROM_EMAIL`：`LUFU Website <inquiry@yourdomain.com>`
   - （可选）`SANITY_PROJECT_ID`、`SANITY_DATASET=production`、`PUBLIC_GA4_ID`、`PUBLIC_GSC_VERIFICATION`、`PUBLIC_TURNSTILE_SITE_KEY`
4. **绑定域名与提交收录**：在 Cloudflare Pages 添加自定义域名（自动免费签发 HTTPS），随后在 Google Search Console 提交 `https://你的域名/sitemap.xml`。
