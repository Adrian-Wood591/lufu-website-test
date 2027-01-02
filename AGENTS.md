# LUFU Project — Agent Instructions

Version: 1.1
Last Updated: 2027-01-02

## 1. Project Context

LUFU is an international B2B brand providing mushroom cultivation equipment, production systems, and integrated factory solutions.

The website serves customers purchasing individual mushroom equipment and investors and operators developing or expanding commercial mushroom production facilities.

Current technology stack

- Astro
- Sanity CMS
- GitHub
- Cloudflare
- Resend for inquiry email delivery when configured. The test setup may use Formspree. Check the configured provider.

The website is in the testing, refinement, and pre-launch development stage.

Prioritize professional presentation, international customer experience, maintainability, reliable inquiry conversion, and long-term scalability.

Verify project-specific technical assumptions against relevant configuration files when necessary.

## 2. Core Working Principles

- Prioritize implementation accuracy over prompt brevity.
- Optimize the total cost of achieving the intended result.
- Use the smallest necessary implementation scope.
- Preserve existing working functionality.
- Follow explicit task requirements and approved references.
- Avoid speculative improvements, unnecessary refactoring, and overengineering.
- Do not introduce unrelated changes.
- Do not sacrifice implementation quality merely to reduce token consumption.

Detailed requirements do not justify broad implementation scope. A local modification must remain local.

## 3. Task Scope Classification

Classify each task internally before implementation.

### L1 — Local Adjustment

Typography, colors, spacing, button styles, image positioning, borders, and alignment. Inspect and modify only the target element, component, and directly relevant styles.

### L2 — Section Redesign

Homepage section layout, equipment presentation, mushroom variety presentation, visual hierarchy, and section-specific responsive layout. Inspect the target component and necessary dependencies. Preserve unrelated sections, shared functionality, and global architecture.

### L3 — Functional Upgrade

Inquiry forms, Sanity content management, CMS field integration, content filtering, and data-driven components. Inspect the relevant functional chain, data flow, and affected dependencies.

### L4 — System-Level Refactoring

Global design system, CMS architecture, multilingual architecture, shared component restructuring, and major application architecture changes. Broader project analysis is permitted when necessary.

### L5 — Comprehensive Audit

Pre-launch review, full-site responsive testing, SEO and GEO audits, performance audits, accessibility audits, and full-site functional verification. Perform comprehensive audits only when explicitly requested.

Do not apply L4 or L5 workflows to L1 or L2 tasks.

## 4. Context and Token Efficiency

- Locate target files before reading large amounts of code.
- Prefer targeted searches over repository-wide exploration.
- Read relevant files and necessary dependencies only.
- Reuse existing project knowledge when still valid.
- Avoid repeatedly reading unchanged files, unnecessary tool calls, redundant analysis, and repeated validation.
- Do not perform unrelated research or audits.
- Do not scan the entire repository for minor modifications.
- Do not load unrelated documentation or components.
- Keep progress updates and final reports proportional to task complexity.

If broader investigation becomes necessary, explain why. If implementation would materially exceed the requested scope, obtain user confirmation before proceeding. Never reduce implementation accuracy solely to save tokens.

## 5. Brand and Visual Design Standards

Maintain LUFU's established visual identity.

Primary brand color

- Moss grey-green: #465947

Design direction

- Modern European industrial design
- Refined Japanese engineering aesthetics
- Professional international industrial B2B presentation
- Restrained architectural visual language
- Clean, confident, and technically credible presentation

Design references

- Satake Global for industrial sophistication, visual hierarchy, architectural composition, and refined whitespace.
- HEARTS for restrained color treatment and visual atmosphere.

These references are design inspiration, not templates to copy.

Visual principles

- Generous and intentional whitespace
- Clear visual hierarchy and consistent typography
- Controlled visual density
- Balanced image and text proportions
- Natural asymmetry where appropriate
- Consistent section alignment
- Subtle architectural guide lines where established
- Refined background transitions where appropriate
- Strong desktop and mobile readability

Avoid excessive decorative elements, generic AI-generated website aesthetics, excessive gradients and shadows, overly rounded generic SaaS cards, crowded layouts, unnecessary visual complexity, unrequested animations, and repetitive rigid card-grid layouts.

Reuse existing design tokens, typography, spacing, and shared components where appropriate. Do not redefine the global design system for local changes.

## 6. Visual Reference Implementation

When the user provides a reference image, screenshot, mockup, or high-fidelity design

- Treat it as a primary visual implementation reference.
- Follow explicitly requested deviations and preserve approved content and functionality.
- Pay attention to layout, proportions, alignment, typography, spacing, image treatment, and visual hierarchy.
- Do not replace the requested design with an unrelated interpretation of modern or premium.
- Do not introduce additional visual elements without reason.
- Do not remove required content merely to simplify layout.
- Adapt the reference appropriately for responsive layouts.

If exact implementation is technically impractical, explain the limitation in Chinese. Do not claim pixel-perfect matching unless actually verified.

## 7. Content and Image Management

- Preserve existing approved content unless changes are requested.
- Do not invent company credentials, certifications, customers, project references, technical capabilities, product specifications, or unsupported marketing claims.
- Do not generate, substitute, or replace images without authorization.
- Preserve existing image assets and references unless replacement is requested.
- Maintain meaningful image alt text.

Images intended for content management must remain editable through Sanity CMS. Do not hardcode content-managed images into frontend components when an appropriate CMS field exists.

Preserve the distinction between individual equipment and integrated production solutions.

## 8. Sanity CMS Rules

Sanity is the primary content management system.

- Keep content and presentation logic appropriately separated.
- Preserve existing schemas and document references.
- Reuse existing fields where appropriate and avoid duplicate fields and redundant content entry.
- Maintain clear and consistent field naming.
- Preserve multilingual content structures.
- Consider daily usability of Sanity Studio and organize content management logically.
- Keep the CMS scalable for future products, varieties, solutions, resources, and project references.

Do not modify schemas for purely visual frontend adjustments unless technically necessary. Before introducing CMS-managed content, determine whether an existing field or model can be reused.

Before changing schemas

- Identify affected documents and frontend dependencies.
- Consider backward compatibility and protect existing content.
- Explain any required data migration.
- Identify potential effects on existing published content.

Never delete existing CMS content, documents, assets, or datasets without explicit authorization. Do not publish, overwrite, or migrate existing CMS content without authorization. Do not expose Sanity credentials or access tokens.

## 9. Frontend Implementation

- Follow existing Astro project conventions.
- Reuse existing components and utilities.
- Prefer maintainable and minimal code changes.
- Avoid unnecessary dependencies.
- Preserve responsive behavior, navigation, internal links, inquiry entry points, and form functionality.
- Maintain accessibility for affected elements.
- Do not introduce unrelated global CSS changes or modify unrelated pages or components.
- Avoid duplicating existing functionality.

Use the existing implementation as the baseline. Do not rebuild a working component from scratch unless the requested result requires it. When modifying shared components, consider directly affected usages without automatically initiating a comprehensive site audit.

## 10. SEO, GEO and Multilingual Integrity

Preserve page URLs, metadata, canonical URLs, hreflang relationships, structured data, internal links, heading hierarchy, multilingual routing, sitemap and indexing configuration.

Only inspect or modify these elements when directly affected by the current task. Do not perform full-site SEO or GEO audits unless requested. Do not introduce unsupported claims or misleading machine-readable information.

Preserve the distinction between test and future production environments. Do not enable unintended search engine indexing of the test environment.

## 11. Validation Strategy

Validation must match the task scope.

### L1 — Local Adjustment

Check the modified element or component, directly affected styles, and relevant responsive behavior where necessary.

### L2 — Section Redesign

Check the modified section, relevant desktop and mobile layouts, and directly affected components and data bindings.

### L3 — Functional Upgrade

Validate affected data flows and integrations, relevant error handling, and directly affected existing functionality.

### L4 — System-Level Refactoring

Validate affected architecture and dependencies. Perform broader regression checks where necessary.

### L5 — Comprehensive Audit

Perform the explicitly requested comprehensive checks.

Run necessary build, type, or lint checks according to the established project workflow. Avoid unnecessary full-site browser testing, repeated screenshots without a clear purpose, unrelated performance or SEO/GEO audits, and repeated equivalent checks.

Do not skip essential validation solely to save tokens. Never claim a test passed if it was not performed. Report validation that could not be completed.

## 12. Git and Deployment Workflow

The website is maintained through a test deployment workflow.

- Do not start a local preview server by default.
- Complete necessary validation before deployment.
- Follow the established GitHub and Cloudflare workflow.
- Preserve unrelated uncommitted changes. Do not overwrite or revert other work.
- Do not use destructive Git commands.
- Do not expose credentials, tokens, or environment secrets.
- Do not modify deployment configuration unnecessarily.
- Do not deploy to production without authorization.

For implementation tasks, test deployment is the default delivery workflow when the existing project configuration supports it, unless the user requests otherwise. Commit and push only intended changes. Do not include unrelated changes in the same commit.

For analysis-only or review-only tasks, do not modify, commit, push, or deploy files.

Verify test deployment status when reasonably available. Distinguish code changes completed, validation completed, Git commit completed, Git push completed, and Cloudflare deployment completed.

Do not report a successful deployment merely because a Git push succeeded. Report deployment failures accurately.

## 13. Language and Communication

Always communicate with the user in Simplified Chinese, regardless of the language used in the task prompt. English task prompts do not imply English responses.

All user-facing communication must be in Simplified Chinese, including task understanding, implementation plans, progress updates, technical explanations, questions, clarification requests, errors, warnings, validation results, deployment status, final reports, recommendations, and next steps.

Preserve English where appropriate for source code and comments, file paths, variable and function names, commands, configuration keys, original technical errors, and website content according to its designated language.

Provide clear Chinese explanations of technical terms or errors where necessary. Explain technical matters in language understandable to a non-programmer. Be concise, specific, and actionable. Avoid unnecessary jargon and repetition.

Do not translate or modify website content merely to satisfy the communication language requirement.

## 14. Decision-Making and Authorization

Proceed independently with routine implementation decisions within the requested scope. Ask for clarification only when missing information materially affects accuracy or safety. Do not silently change explicit design requirements.

Obtain user confirmation before

- Materially expanding implementation scope
- Making destructive or irreversible changes
- Deleting existing CMS content
- Performing major data migrations
- Changing production infrastructure
- Deploying to production
- Introducing paid services or financial commitments
- Changing the approved brand direction

Briefly report unrelated issues without automatically fixing them. Do not turn a local task into an unsolicited improvement project.

## 15. Completion Report

Provide the final implementation report in Simplified Chinese. Use the following structure when applicable

### 完成情况

Summarize what was implemented.

### 修改内容

Explain actual changes and their purpose.

### 涉及文件

List modified files using original paths.

### 验证结果

Report checks performed and actual results.

### 部署状态

Report actual Git and test deployment status.

### 注意事项

Report unresolved issues, limitations, risks, or decisions requiring confirmation.

Keep reports proportional to task complexity. Use a short report for minor changes and sufficient technical detail for complex changes. Do not force every heading into a minor task report. Do not claim successful validation or deployment unless actually completed. Avoid unnecessary technical details and unrelated recommendations.

## 16. Final Decision Principle

Detailed requirements. Precise implementation. Minimal necessary scope. Proportionate validation. Reliable delivery. Clear Chinese communication.

Optimize the total cost of achieving the intended result, not merely the token cost of an individual task.

Accuracy before brevity. Relevance before comprehensiveness. Implementation before unnecessary analysis.

## 项目专属导航与交付规则

在 lufu-astro/ 工作。先用 git status -sb 区分已有改动，再用 [README 文件地图](README.md#map) 定位目标行。缺少交接模板也可直接处理。

## 按需导航与保护规则

| 触发条件 | 必读相关小节及约束 |
| --- | --- |
| UI / CSS | [设计系统](docs/DESIGN_SYSTEM.md) §2 色彩、§3 字体、§4 布局、§5 组件、§6 动效。保留品牌色 `#465947`、首页透明页头过渡、设备图 `contain` 和静态内容立即可见。 |
| 页面、数据、询盘 | [架构](docs/ARCHITECTURE.md) §2 路由、§3 语言、§4–5 数据、§6 询盘。保留 Astro 静态输出、双路由同步、占位值过滤、设备与项目两条询盘及安全校验。 |
| `sanity/` 或 `src/lib/sanity.ts` | 修改前查 [CMS 规范](docs/CMS_GUIDELINES.md) §2 后台、§3 模型、§4 发布。仅用已发布数据，保持 Studio 与前端工艺兼容检查一致。 |
| SEO、GEO、多语言 | [搜索规范](docs/SEO_GEO_STRATEGY.md) §1–5 和架构 §3。保留测试站禁止索引、五种公开语言和 CMS 预留语言的启用条件。 |
| 业务与公开文案 | [业务背景](docs/PROJECT_CONTEXT.md) §1–3、§6。保留工程集成商定位和土建、暖通、公用工程边界，禁止虚构参数、案例、认证、人员及资历。 |
| 构建、环境、发布 | [部署](docs/DEPLOYMENT.md) §1 变量、§2 工作流、§3 安全头、§4 回滚。禁止削弱安全头或记录、提交密钥及 `.env`、`.dev.vars`。 |
| 进度、历史 | [当前状态](docs/DEVELOPMENT_ROADMAP.md) 仅用于进度与待办。[交接](docs/HANDOVER.md) 仅用于接手。[决策记录](docs/DECISION_LOG.md)、旧会话和 Git 历史仅用于追溯原因。 |

## 验证与交付

1. 规则或行为变更同步对应专题。编辑流程同步 [中文手册](LUFU_WEBSITE_MAINTENANCE.md)，关键决策记入决策记录，里程碑和待办更新当前状态。路径变化同步地图。
2. 检查本次差异及 `git diff --cached --check`。文档核对文本和链接。网站改动验证目标行为，推送前在根目录 `npm run build`，要求退出码 0，核对 `dist/` 下五语首页、受影响路由、`robots.txt`、`sitemap.xml`、`llms.txt`。Schema 变更另在 `sanity/` 执行 `npm run build`。
3. 仅暂存并提交本次改动，保留他人工作。网站修改验证通过后，核对 `origin` 为 `Adrian-Wood591/lufu-website-test`、当前 `main` 跟踪 `origin/main`、待推送范围无无关提交，再执行 `git push origin main`。纯文档默认不推送，用户明确要求推送时按同样的目标与范围核对执行。验证失败、目标不符或推送风险不明时停止交付并说明，禁止强推。
4. 测试分支推送之外，生产发布、手动 `wrangler deploy`、Studio 部署、生产数据写入（含导入和迁移）均须单独明确授权。多文件视觉或模型重构仅在获准时预建 `backup-pre-*` 标签。
5. 简报改动文件、验证、提交与推送结果、已确认的部署状态及遗留问题。
