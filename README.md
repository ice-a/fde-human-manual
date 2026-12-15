# 生活小抄 · Life Notes

> 第一次也没关系，翻一翻就有底。

一份免费开放的生活指南，陪你走过每个第一次。当前收录 **16 册、2522 条**，简体中文与英文双语，无需注册。纯静态站点，可部署到 Vercel、Cloudflare Pages、GitHub Pages 或任意静态托管。

- 在线站点：<https://guide.020417.xyz/>
- 源码仓库：<https://github.com/ice-a/fde-human-manual>

## 页面预览

| 首页 | 指南页 |
| --- | --- |
| ![首页](docs/images/home-desktop.png) | ![指南页](docs/images/guide-page.png) |

| 我的站点 | 关于与赞赏 |
| --- | --- |
| ![站点导航](docs/images/sites-page.png) | ![关于页](docs/images/about-support.png) |

![移动端首页](docs/images/home-mobile.png)

## 站点结构

- 首页按标题、章节、标签和摘要跨册检索。点击搜索结果直接打开对应条目。网格、列表和收藏偏好保存在当前浏览器。
- 指南页支持本册正文检索、章节跳转、展开与收起。单条链接格式为 `#/guide/<slug>/<id>`。
- 关于页保留参考项目和自愿赞赏。首页提供反馈入口。
- 桌面使用顶部导航，手机使用底部导航。支持深色模式和减少动态效果。

### 维护「我的站点」

在 `#/sites` 按分类、域名或 GitHub Pages 筛选网站。在 `#/sites/repos` 按用途浏览 GitHub 仓库，筛选非 Fork 仓库、精选 Fork 或有网站的项目。搜索支持中文、英文、网址、仓库名和 Fork 来源，多个关键词以空格分隔。

主目录是仓库根目录的 `sites.json`。只收录准备公开的网址，不要放入后台、个人存储或带访问凭据的链接。仓库按 [ice-a 的公开项目](https://github.com/ice-a?tab=repositories) 整理，手动维护。添加网站或仓库时，在对应的 `groups[].items` 中增加一项：

```json
{
  "name": "生活小抄",
  "nameEn": "Life Notes",
  "url": "https://guide.020417.xyz/",
  "desc": "日常生活指南",
  "descEn": "Everyday guides",
  "icon": "book",
  "repo": "ice-a/fde-human-manual",
  "pages": "https://ice-a.github.io/fde-human-manual/"
}
```

- `name` 必填。`url`（HTTPS 地址）和 `repo`（`ice-a/仓库名`）至少填一个。两者都填的项目会出现在两个视图中，不用重复录入。Fork 另填 `forkOf`，格式为 `上游作者/仓库名`。
- `icon` 对应 `src/pages/Sites.tsx` 的图标名，省略时显示地球图标。Pages 已绑定自定义域名时，把正式地址放在 `url`，原地址放在 `pages`。
- 网站失效但仓库仍公开时，删除 `url` 和 `pages`，保留 `repo`。没有仓库时移除整条记录，并清理空分组。
- [公开 Gist](https://gist.github.com/ice-a/0160c8ccd7781e3c88d33ed7bcbe6dc5) 中的 `sites.json` 只补充新网址。加载失败时仍显示本地目录。网址、Pages 别名或仓库重复时保留本地条目。删除站点时同步清理 Gist；暂时不能同步的旧地址放在 `src/data/sites.ts` 的 `retired` 中。

反馈配置见 `poll.json`。`issueUrl` 是新建 Issue 的地址，`formUrl` 可填金山文档收集表链接。

### 统一内容格式

导读精选固定五个字段：标题 / 核心 / 做法 / 记住 / 标签。

全量条目统一为：

```json
{ "id": "...", "title": "...", "core": "...", "body": ["..."], "tags": ["..."] }
```

按册懒加载：中文源为 `src/data/content/<slug>.zh-CN.json`，英文为 `<slug>.en.json`，条目数与章节数记录在 `manifest.json`。每条都带以「案例：」开头的具体场景。

### 已收录内容

| 册 | 来源 | 条目 | 许可 | 方式 |
| --- | --- | --- | --- | --- |
| 防骗与信息安全 | 人间防骗指南 | 405 | CC BY-NC-SA 4.0 | 全文 |
| 高性价比生活 | 高性价比人生指南 | 772 | CC BY 4.0 | 全文 |
| 人情世故 | 人情世故指南 | 77 | 自定义非商业许可 | 主题改写 |
| 健康与延寿 | 程序员延寿指南 | 64 | Unlicense | 全文 |
| 厨房与做饭 | 做饭指南 | 393 | Unlicense | 全文 |
| 投资入门 | 投资指南 | 75 | 专有内容许可 | 主题改写 |
| 恋爱与关系 | 恋爱指南 | 43 | MIT | 全文 |
| 人生进阶 | 人生进阶指南 | 110 | CC BY-NC 4.0 | 全文 |
| 法律与权益 | 本站整理 | 75 | — | 原创 |
| 应急与安全 | 本站整理 | 72 | — | 原创 |
| 情绪与心理 | 本站整理 | 72 | — | 原创 |
| 效率与工具 | 本站整理 | 72 | — | 原创 |
| 育儿与家庭 | 本站整理 | 72 | — | 原创 |
| 出行与旅行 | 本站整理 | 72 | — | 原创 |
| 社恐生存指南 | 本站独立编写 | 100 | — | 原创 |
| 第一次生活指南 | 本站整理 | 48 | — | 原创 |

「社恐生存指南」涵盖见面、接话、聚会、职场、个人边界、陪诊等十类场景。[知乎链接](https://zhuanlan.zhihu.com/p/237530546) 是选题线索，未引用其正文。「第一次生活指南」面向中国大陆常见场景，包括初次乘机、地铁、高铁、租住、就医和日常办事。部分条目附官方查询入口。

运行 `npm run check:content` 核对各册的中英文条目编号、章节数和总数，并检查两册新内容的案例与标签。

### 站名与品牌

全部品牌信息集中在 `src/data/references.ts` 的 `site` 对象：

```ts
export const site = {
  name: '生活小抄',
  en: 'Life Notes',
  slogan: '第一次也没关系，翻一翻就有底。',
  sub: '一份免费开放的日常生活指南。',
  repo: 'https://github.com/ice-a/fde-human-manual',
}
```

导航、页脚、首页标题、关于页宣言都会读取这里的值。

## 本地开发

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物在 dist/
npm run preview
```

技术栈：Vite + React + TypeScript，无后端、无数据库。

`vite.config.ts` 设置了 `base: './'`，路由使用 hash（`#/guide/xxx`），因此构建产物放在任意子路径下都能直接打开。

## 内容更新

```bash
bun scripts/extract/<slug>.ts       # 从源项目重新抓取，写入 *.zh-CN.json
bun scripts/seed-rewritten.ts       # 重建人情世故 / 投资两册改写内容
bun scripts/seed-extra.ts           # 重建六个原创主题册
bun scripts/seed-extra-more.ts      # 给新增主题册补充条目
bun scripts/translate-content.ts    # 翻译成 *.en.json（带断点缓存）
bun scripts/generate-locales.ts     # 更新界面文案英文包
```

抓取脚本在 `scripts/extract/`，共用工具在 `scripts/extract/common.ts`。翻译使用免费接口，带磁盘缓存，中断后重跑可继续。

手绘总览图源文件为 `docs/images/hand-drawn-manual.svg`，改文字或配色后用浏览器打开即可查看，PNG 由它渲染生成。

## 部署

### Vercel

Fork 本仓库 → Add New → Project 导入 → Framework 选 Vite → Deploy。`vercel.json` 已写好构建参数。

### Cloudflare Pages

Fork 本仓库 → Workers & Pages → Create → Pages → Connect to Git → 构建命令 `npm run build`，输出目录 `dist`。

### GitHub Pages

Fork 本仓库 → Settings → Pages → Source 选 GitHub Actions。仓库已附带 `.github/workflows/deploy.yml`，Push 到 `main` 即自动发布。

## 线上地址与自定义域名

- 正式域名：https://guide.020417.xyz
- GitHub Pages 默认地址：https://ice-a.github.io/fde-human-manual/

Cloudflare 里只需加一条记录，且必须选 **DNS only（灰云）**：

| 类型 | 名称 | 值 | 代理状态 |
| --- | --- | --- | --- |
| CNAME | guide | ice-a.github.io | DNS only |

根域 `020417.xyz` 不需要动。DNS 生效后在仓库 Settings → Pages 勾选 Enforce HTTPS。

## 多语言

默认简体中文，右上角可切换 English，选择保存在浏览器本地。

- 界面文案原文：`src/data/ui.ts`
- 中文内容：`src/data/content/*.zh-CN.json`
- 英文内容：`src/data/content/*.en.json`
- 界面英文包：`src/data/locales/en.json`

## 发布文章

- 通用版：`docs/文章-生活小抄.md`
- 小红书版：`docs/文章-生活小抄-小红书版.md`
- 配图：`docs/images/`

两篇 Markdown 都用 `raw.githubusercontent.com` 直链引用截图，可直接粘贴到知乎 / CSDN；公众号需把图片下载后逐张上传。

## 参考项目

| 指南 | 地址 |
| --- | --- |
| 人间防骗指南 | https://qerssd.github.io/HowToAvoidScams/ |
| 高性价比人生指南 | https://github.com/eternity4719/howtolivebetter |
| 人情世故指南 | https://github.com/kkk-bot/HowToGetAlong |
| 程序员延寿指南 | https://github.com/geekan/HowToLiveLonger |
| 做饭指南 | https://github.com/Anduin2017/HowToCook |
| 投资指南 | https://github.com/xuchonglang/investing-for-beginners |
| 恋爱指南 | https://github.com/shengjidaguai-china/goutoujunshi |
| 人生进阶指南 | https://github.com/byoungd/up |

本站内容是上述项目的二次整理，版权与许可归各自作者。涉及健康、法律、投资的具体决定，请以原文及专业意见为准。
