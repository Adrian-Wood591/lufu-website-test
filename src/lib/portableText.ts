import { localePath, type LangCode } from "./i18n";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function slugifyHeading(text: string, idx: number): string {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return ascii ? `sec-${ascii}-${idx}` : `sec-${idx}`;
}

function resolveVideoEmbed(url: string): { kind: "iframe" | "video" | "link"; src: string } {
  const clean = (url || "").trim();
  if (!clean) return { kind: "link", src: "" };
  const ytMatch = clean.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0` };
  }
  const vimeoMatch = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  if (/\.(mp4|webm)(\?.*)?$/i.test(clean)) {
    return { kind: "video", src: clean };
  }
  return { kind: "link", src: clean };
}

function renderSpans(children: any[], markDefs: any[], lang: LangCode): string {
  const defMap = new Map<string, any>();
  if (Array.isArray(markDefs)) {
    for (const d of markDefs) {
      if (d?._key) defMap.set(d._key, d);
    }
  }
  return (children || [])
    .map((span: any) => {
      if (!span || span._type !== "span") return "";
      let out = escapeHtml(span.text || "");
      const marks: string[] = Array.isArray(span.marks) ? span.marks : [];
      for (const m of marks) {
        if (m === "strong") out = `<strong>${out}</strong>`;
        else if (m === "em") out = `<em>${out}</em>`;
        else if (m === "code") out = `<code>${out}</code>`;
        else if (defMap.has(m)) {
          const def = defMap.get(m);
          if (def._type === "link" && def.href) {
            const target = def.blank !== false ? ` target="_blank" rel="noopener noreferrer"` : "";
            out = `<a href="${escapeHtml(def.href)}"${target}>${out}</a>`;
          } else if (def._type === "internalLink" && def.refSlug) {
            const basePath =
              def.refType === "product"
                ? `/products/${def.refSlug}/`
                : def.refType === "solution"
                  ? `/solutions/${def.refSlug}/`
                  : `/resources/${def.refSlug}/`;
            const targetLang = (def.refLang || lang) as LangCode;
            const href = localePath(targetLang, basePath);
            out = `<a href="${escapeHtml(href)}">${out}</a>`;
          }
        }
      }
      return out;
    })
    .join("");
}

export function renderPortableText(blocks: any[] | undefined, lang: LangCode): { html: string; toc: TocHeading[] } {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return { html: "", toc: [] };
  }

  const toc: TocHeading[] = [];
  const parts: string[] = [];
  let openList: "bullet" | "number" | null = null;
  let headingIdx = 0;

  const closeList = () => {
    if (openList === "bullet") parts.push("</ul>");
    else if (openList === "number") parts.push("</ol>");
    openList = null;
  };

  for (const b of blocks) {
    if (!b || typeof b !== "object") continue;

    if (b._type === "block") {
      const textPlain = (b.children || []).map((c: any) => c?.text || "").join("").trim();
      const inner = renderSpans(b.children || [], b.markDefs || [], lang);

      if (b.listItem === "bullet" || b.listItem === "number") {
        if (openList !== b.listItem) {
          closeList();
          openList = b.listItem;
          parts.push(openList === "bullet" ? `<ul class="pt-list">` : `<ol class="pt-list">`);
        }
        parts.push(`<li>${inner}</li>`);
        continue;
      }

      closeList();
      if (!textPlain) continue;

      if (b.style === "h2" || b.style === "h3") {
        headingIdx += 1;
        const level = b.style === "h2" ? 2 : 3;
        const id = slugifyHeading(textPlain, headingIdx);
        toc.push({ id, text: textPlain, level });
        parts.push(`<h${level} id="${id}" class="pt-h${level}">${inner}</h${level}>`);
      } else if (b.style === "blockquote") {
        parts.push(`<blockquote class="pt-quote">${inner}</blockquote>`);
      } else {
        parts.push(`<p class="pt-p">${inner}</p>`);
      }
      continue;
    }

    closeList();

    if ((b._type === "articleImage" || b._type === "mediaImage") && b.url) {
      const alt = escapeHtml(typeof b.alt === "string" ? b.alt : b.alt?.en || "");
      const caption = b.caption ? escapeHtml(b.caption) : "";
      parts.push(
        `<figure class="pt-fig"><img src="${escapeHtml(b.url)}?auto=format&w=1200&q=84" alt="${alt}" loading="lazy" />${
          caption ? `<figcaption>${caption}</figcaption>` : ""
        }</figure>`
      );
    } else if (b._type === "articleTable" && Array.isArray(b.headers) && b.headers.length > 0) {
      const cls = b.tableType === "comparison" ? "pt-table pt-table--cmp" : "pt-table";
      const titleHtml = b.title ? `<div class="pt-table-title">${escapeHtml(b.title)}</div>` : "";
      const thead = `<thead><tr>${b.headers.map((h: string) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>`;
      const rows = Array.isArray(b.rows) ? b.rows : [];
      const tbody = `<tbody>${rows
        .map((r: any) => {
          const cells = Array.isArray(r?.cells) ? r.cells : [];
          return `<tr>${b.headers.map((_: string, i: number) => `<td>${escapeHtml(cells[i] || "")}</td>`).join("")}</tr>`;
        })
        .join("")}</tbody>`;
      const noteHtml = b.note ? `<p class="pt-table-note">${escapeHtml(b.note)}</p>` : "";
      parts.push(`<div class="pt-table-wrap">${titleHtml}<div class="pt-table-scroll"><table class="${cls}">${thead}${tbody}</table></div>${noteHtml}</div>`);
    } else if (b._type === "articleCallout" && b.text) {
      const tone = b.tone === "warning" ? "warning" : b.tone === "tip" ? "tip" : "note";
      parts.push(
        `<aside class="pt-callout pt-callout--${tone}">${
          b.title ? `<strong>${escapeHtml(b.title)}</strong>` : ""
        }<p>${escapeHtml(b.text)}</p></aside>`
      );
    } else if (b._type === "articleVideo" && b.url) {
      const vid = resolveVideoEmbed(b.url);
      const title = escapeHtml(b.title || "Video");
      const cap = b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : "";
      if (vid.kind === "iframe") {
        parts.push(
          `<figure class="pt-video"><div class="pt-video-frame"><iframe src="${escapeHtml(vid.src)}" title="${title}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>${cap}</figure>`
        );
      } else if (vid.kind === "video") {
        parts.push(
          `<figure class="pt-video"><video controls preload="none" src="${escapeHtml(vid.src)}"></video>${cap}</figure>`
        );
      } else {
        parts.push(
          `<div class="pt-download"><a href="${escapeHtml(vid.src)}" target="_blank" rel="noopener noreferrer">${title} →</a></div>`
        );
      }
    } else if (b._type === "articleDiagram") {
      const steps = Array.isArray(b.steps) ? b.steps.filter((s: any) => s && s.label) : [];
      const titleHtml = b.title ? `<div class="pt-diag-title">${escapeHtml(b.title)}</div>` : "";
      const stepsHtml =
        steps.length > 0
          ? `<ol class="pt-diag-steps">${steps
              .map(
                (s: any, i: number) =>
                  `<li><span class="pt-diag-num">${String(i + 1).padStart(2, "0")}</span><strong>${escapeHtml(s.label)}</strong>${
                    s.detail ? `<span>${escapeHtml(s.detail)}</span>` : ""
                  }</li>`
              )
              .join("")}</ol>`
          : "";
      const imgHtml = b.imageUrl
        ? `<img src="${escapeHtml(b.imageUrl)}?auto=format&w=1200&q=84" alt="${escapeHtml(b.alt || b.title || "Process diagram")}" loading="lazy" class="pt-diag-img" />`
        : "";
      if (stepsHtml || imgHtml) {
        parts.push(`<div class="pt-diag">${titleHtml}${stepsHtml}${imgHtml}</div>`);
      }
    } else if (b._type === "articleDownload" && b.fileUrl) {
      parts.push(
        `<div class="pt-download"><div><strong>${escapeHtml(b.title || "Technical Document")}</strong>${
          b.description ? `<p>${escapeHtml(b.description)}</p>` : ""
        }</div><a class="btn btn-outline" href="${escapeHtml(b.fileUrl)}" target="_blank" rel="noopener noreferrer" download>Download ↓</a></div>`
      );
    }
  }

  closeList();
  return { html: parts.join("\n"), toc };
}
