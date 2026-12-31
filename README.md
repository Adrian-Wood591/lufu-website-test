# LUFU 国际 B2B 官网

LUFU 为商业食用菌生产提供设备及整厂工程集成服务。站点使用 Astro 5 静态构建、Sanity Studio v3 和 Cloudflare Workers，兼容 Pages。
AI 协作从 [AGENTS.md](AGENTS.md) 开始。项目进度见 [开发路线图](docs/DEVELOPMENT_ROADMAP.md)。

<a id="map"></a>
## 项目文件地图

查目标所在行即可。页面内容优先看 View，路由参数看 [架构 §2](docs/ARCHITECTURE.md)。
英文入口在 `src/pages/`，其余语言在 `src/pages/[lang]/`。下表文件名均相对于 `src/views/`。

| 页面 | View 文件 |
| --- | --- |
| 首页、关于 | `HomeView.astro`、`AboutView.astro` |
| 设备列表与详情 | `ProductsView.astro`、`ProductDetailView.astro` |
| 菌种方案列表与详情、整厂工程 | `SolutionsView.astro`、`SolutionDetailView.astro`、`TurnkeyView.astro` |
| 案例列表与详情 | `ProjectsView.astro`、`ProjectDetailView.astro` |
| 资源列表与文章、常见问题 | `ResourcesView.astro`、`ArticleDetailView.astro`、`FaqsView.astro` |
| 联系、三项法律页面 | `ContactView.astro`、`LegalView.astro` |
| 独立错误页 | `src/pages/404.astro`（仓库根目录起算） |

| 模块 | 从仓库根目录定位 |
| --- | --- |
| 全站外壳、页头与页脚 | `src/layouts/BaseLayout.astro`、`src/components/Header.astro`、`src/components/Footer.astro` |
| 内页复用组件 | `src/components/` 下的 `InnerPageHero.astro`、`Breadcrumbs.astro`、`InnerCtaBand.astro`、`ProductSvg.astro` |
| 样式 | 局部先查组件或 View 的 `<style>`，共享变量 `src/styles/design-tokens.css`，内页 `src/styles/inner-pages.css`，基础层 `public/assets/base.css`、`public/assets/theme.css` |
| 品牌与图像 | `public/assets/` 存放 Logo、图标和首页素材，`public/images/` 存放背景光效 SVG |
| 询盘 | `src/components/InquiryForm.astro` → `/api/inquiry` → `worker/index.js` → `worker/inquiry.js`，Pages 适配 `functions/api/inquiry.js` |
| 语言与回退文案 | `src/lib/i18n.ts`、`src/lib/locales/`、`src/lib/content.ts` |
| CMS 数据与渲染 | `src/lib/sanity.ts`、`src/lib/types.ts`、`src/lib/format.ts`、`src/lib/portableText.ts` |
| Studio | `sanity/sanity.config.ts`、`sanity/structure.ts`、`sanity/schemas/index.ts` 及同目录模型 |
| SEO / GEO | 全站外壳及 `src/pages/` 下的 `robots.txt.ts`、`sitemap.xml.ts`、`llms.txt.ts` |
| 构建与部署 | `package.json`、`astro.config.mjs`、`wrangler.jsonc`、`public/_headers`、`public/_redirects`、`.env.example` |

## 常用操作

- 新环境缺依赖时可在目标包目录运行 `npm ci`。根目录 `npm run build` 生成 `dist/`，未配置 Sanity 时使用本地五语回退数据。
- Studio 独立构建在 `sanity/` 运行 `npm run build`。内容编辑见 [中文维护手册](LUFU_WEBSITE_MAINTENANCE.md)。
- [部署手册](docs/DEPLOYMENT.md) 维护测试仓库、Workers 与 Pages、Resend / Formspree、Turnstile 和回滚说明。正式域名切换见路线图 §3。
- [当前设计规范](docs/DESIGN_SYSTEM.md) 用于开发，根目录 [设计快照](DESIGN_SYSTEM.md) 保留 Phase 1–3 历史。
