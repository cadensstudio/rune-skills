#!/usr/bin/env node
/**
 * Rune Rubric Assessment — Slide Deck PDF Generator
 *
 * Usage: node generate_deck.js <data.json> [output.pdf]
 *
 * Reads structured slide data and produces a branded 16:9 PDF deck.
 */

const fs = require("fs");
const path = require("path");
const { C, FONT, PILLARS, loadLogoBase64, loadFontFaceCSS, ratingColor, findingColor, escapeHtml } = require("./shared/brand");
const { slidesToPdf } = require("./shared/html-to-pdf");

// ─── CLI ─────────────────────────────────────────────────
const dataPath = process.argv[2];
if (!dataPath) {
  console.error("Usage: node generate_deck.js <data.json> [output.pdf]");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
const companySlug = data.company.name.replace(/[^a-zA-Z0-9]/g, "_");
const outputPath = process.argv[3] || `Rune_Rubric_Deck_${companySlug}.pdf`;

// ─── Assets ──────────────────────────────────────────────
const logoFull = loadLogoBase64("full");
const logoBrandmark = loadLogoBase64("brandmark");
const fontFaceCSS = loadFontFaceCSS();

// ─── CSS ─────────────────────────────────────────────────
function buildCSS() {
  return `
${fontFaceCSS}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

@page {
  size: 13.333in 7.5in;
  margin: 0;
}

body {
  font-family: ${FONT.BODY};
  font-size: 16pt;
  color: ${C.DARK};
  line-height: 1.5;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* ─── Slide Base ─── */
.slide {
  width: 13.333in;
  height: 7.5in;
  position: relative;
  overflow: hidden;
  page-break-after: always;
}

.slide:last-child {
  page-break-after: auto;
}

.slide-bg-light {
  background: ${C.LIGHT};
}

.slide-bg-dark {
  background: ${C.DARK};
}

/* Orange bottom bar on every slide */
.slide::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 6px;
  background: ${C.ORANGE};
}

/* ─── Slide Logo ─── */
.slide-logo {
  position: absolute;
  top: 32px;
  left: 48px;
}

.slide-logo img {
  height: 28px;
}

.slide-logo .logo-text {
  font-family: ${FONT.DISPLAY};
  font-size: 14pt;
  font-weight: 700;
  letter-spacing: 3px;
}

.slide-logo-light .logo-text { color: ${C.JET_400}; }
.slide-logo-dark .logo-text { color: ${C.WHITE}; }

/* ─── Title Slide ─── */
.title-slide {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.title-slide .center-logo {
  margin-bottom: 36px;
}

.title-slide .center-logo img {
  height: 56px;
}

.title-slide .center-logo .logo-text {
  font-family: ${FONT.DISPLAY};
  font-size: 28pt;
  font-weight: 700;
  color: ${C.WHITE};
  letter-spacing: 6px;
}

.title-slide h1 {
  font-family: ${FONT.DISPLAY};
  font-size: 36pt;
  font-weight: 700;
  color: ${C.WHITE};
  margin-bottom: 8px;
}

.title-slide .company-name {
  font-family: ${FONT.DISPLAY};
  font-size: 28pt;
  font-weight: 700;
  color: ${C.ORANGE};
  margin-bottom: 24px;
}

.title-slide .rule {
  width: 120px;
  height: 2px;
  background: ${C.ORANGE};
  margin: 0 auto 24px;
}

.title-slide .meta {
  font-family: ${FONT.MONO};
  font-size: 14pt;
  color: ${C.JET_400};
}

/* ─── Rubric Overview Slide ─── */
.rubric-overview {
  padding: 80px 64px 48px;
}

.rubric-overview h2 {
  font-family: ${FONT.DISPLAY};
  font-size: 36pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 4px;
}

.rubric-overview .subtitle {
  font-family: ${FONT.BODY};
  font-size: 18pt;
  color: ${C.JET_600};
  margin-bottom: 48px;
}

.pillar-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
}

.pillar-grid-item {
  background: ${C.WHITE};
  border-radius: 8px;
  padding: 32px 24px;
  text-align: center;
  border: 1px solid ${C.JET_200};
}

.pillar-grid-item .pillar-num {
  font-family: ${FONT.DISPLAY};
  font-size: 40pt;
  font-weight: 700;
  color: ${C.ORANGE};
  line-height: 1;
  margin-bottom: 8px;
}

.pillar-grid-item .pillar-name {
  font-family: ${FONT.DISPLAY};
  font-size: 18pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 8px;
}

.pillar-grid-item .pillar-desc {
  font-family: ${FONT.BODY};
  font-size: 13pt;
  color: ${C.JET_600};
}

/* ─── Content Slide ─── */
.content-slide {
  padding: 80px 64px 48px;
}

.content-slide h2 {
  font-family: ${FONT.DISPLAY};
  font-size: 32pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 6px;
}

.content-slide .slide-subtitle {
  font-family: ${FONT.BODY};
  font-size: 18pt;
  color: ${C.JET_600};
  margin-bottom: 32px;
}

.content-slide .slide-body {
  font-size: 16pt;
  line-height: 1.6;
}

/* ─── Pillar Tag ─── */
.pillar-tag {
  display: inline-block;
  font-family: ${FONT.MONO};
  font-size: 10pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: ${C.ORANGE};
  background: ${C.ORANGE_100};
  padding: 3px 10px;
  border-radius: 3px;
}

/* ─── Rating Badge ─── */
.rating-badge {
  display: inline-block;
  font-family: ${FONT.BODY};
  font-size: 11pt;
  font-weight: 700;
  padding: 4px 14px;
  border-radius: 20px;
}

/* ─── Finding Card (Deck version) ─── */
.deck-finding {
  border-left: 4px solid;
  padding: 12px 16px;
  margin-bottom: 10px;
  border-radius: 0 6px 6px 0;
  font-size: 14pt;
}

.deck-finding .finding-lead {
  font-weight: 700;
}

/* ─── Recommendation Card (Deck version) ─── */
.deck-rec {
  background: ${C.WHITE};
  border: 1px solid ${C.JET_200};
  border-top: 3px solid ${C.ORANGE};
  border-radius: 0 0 6px 6px;
  padding: 16px 20px;
  margin-top: 16px;
}

.deck-rec .rec-title {
  font-family: ${FONT.DISPLAY};
  font-size: 15pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 4px;
}

.deck-rec .rec-desc {
  font-size: 13pt;
  color: ${C.JET_700};
}

.deck-rec .rec-timeline {
  font-family: ${FONT.MONO};
  font-size: 11pt;
  color: ${C.JET_500};
  margin-top: 4px;
}

/* ─── Action Card (Deck) ─── */
.deck-action {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  margin-bottom: 20px;
  padding: 20px 24px;
  background: ${C.WHITE};
  border: 1px solid ${C.JET_200};
  border-radius: 8px;
}

.deck-action .action-rank {
  font-family: ${FONT.DISPLAY};
  font-size: 36pt;
  font-weight: 700;
  color: ${C.ORANGE};
  line-height: 1;
  min-width: 52px;
}

.deck-action .action-title {
  font-family: ${FONT.DISPLAY};
  font-size: 16pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 4px;
}

.deck-action .action-rationale {
  font-size: 13pt;
  color: ${C.JET_700};
}

.deck-action .action-timeline {
  font-family: ${FONT.MONO};
  font-size: 11pt;
  color: ${C.JET_500};
  margin-top: 4px;
}

/* ─── Two Column Layout ─── */
.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
}

/* ─── Bullet list ─── */
.deck-list {
  list-style: none;
  padding: 0;
}

.deck-list li {
  position: relative;
  padding-left: 24px;
  margin-bottom: 12px;
  font-size: 15pt;
}

.deck-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  width: 8px;
  height: 8px;
  background: ${C.ORANGE};
  border-radius: 50%;
}

/* ─── Key Metric ─── */
.metric-callout {
  text-align: center;
  padding: 20px;
}

.metric-callout .metric-value {
  font-family: ${FONT.DISPLAY};
  font-size: 48pt;
  font-weight: 700;
  color: ${C.ORANGE};
  line-height: 1;
}

.metric-callout .metric-label {
  font-family: ${FONT.MONO};
  font-size: 12pt;
  color: ${C.JET_500};
  margin-top: 8px;
}

/* ─── Numbered Step ─── */
.numbered-step {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.numbered-step .step-num {
  font-family: ${FONT.DISPLAY};
  font-size: 28pt;
  font-weight: 700;
  color: ${C.ORANGE};
  line-height: 1;
  min-width: 40px;
}

.numbered-step .step-text {
  font-size: 15pt;
  color: ${C.DARK};
  padding-top: 4px;
}
`;
}

// ─── Slide Builders ──────────────────────────────────────

function slideLogo(variant = "light") {
  const cls = variant === "dark" ? "slide-logo slide-logo-dark" : "slide-logo slide-logo-light";
  if (logoBrandmark) {
    return `<div class="${cls}"><img src="${logoBrandmark}" /></div>`;
  }
  return `<div class="${cls}"><span class="logo-text">RUNE</span></div>`;
}

function buildTitleSlide(d) {
  const centerLogo = logoFull
    ? `<div class="center-logo"><img src="${logoFull}" /></div>`
    : `<div class="center-logo"><span class="logo-text">RUNE</span></div>`;

  return `<div class="slide slide-bg-dark title-slide">
  ${centerLogo}
  <h1>Rune Rubric Assessment</h1>
  <div class="company-name">${escapeHtml(d.company.name)}</div>
  <div class="rule"></div>
  <div class="meta">Prepared for ${escapeHtml(d.assessment.preparedFor)} | ${escapeHtml(d.assessment.date)}</div>
</div>`;
}

function buildRubricOverviewSlide() {
  const descriptions = [
    "People, structure & culture",
    "Attraction, engagement & retention",
    "Tools, technology & infrastructure",
    "Processes, workflows & execution",
  ];

  const items = PILLARS.map(
    (p, i) => `<div class="pillar-grid-item">
  <div class="pillar-num">${p.number}</div>
  <div class="pillar-name">${p.name}</div>
  <div class="pillar-desc">${descriptions[i]}</div>
</div>`
  ).join("\n");

  return `<div class="slide slide-bg-light rubric-overview">
  ${slideLogo("light")}
  <h2>The Rune Rubric</h2>
  <div class="subtitle">Four pillars of business assessment</div>
  <div class="pillar-grid">${items}</div>
</div>`;
}

function renderRatingBadge(rating) {
  const rc = ratingColor(rating);
  return `<span class="rating-badge" style="color:${rc.text};background:${rc.bg}">${escapeHtml(rating)}</span>`;
}

/**
 * Build a content slide from a slide data object.
 *
 * Supported slide types:
 *   - "pillar-summary": findings + top recommendation for a pillar
 *   - "priority-actions": ranked action cards
 *   - "next-steps": numbered steps
 *   - "bullets": simple bullet list with optional subtitle
 *   - "two-column": two-column layout
 *   - "metrics": key metric callouts
 *   - "custom": raw HTML content
 */
function buildContentSlide(slide) {
  const type = slide.type || "bullets";
  let inner = "";

  switch (type) {
    case "pillar-summary": {
      const findingsHtml = (slide.findings || [])
        .map((f) => {
          const fc = findingColor(f.type);
          return `<div class="deck-finding" style="border-left-color:${fc.border};background:${fc.bg}">
  <span class="finding-lead">${escapeHtml(f.lead)}</span>
</div>`;
        })
        .join("\n");

      const rec = slide.recommendation;
      const recHtml = rec
        ? `<div class="deck-rec">
  <div class="rec-title">${escapeHtml(rec.title)}</div>
  <div class="rec-desc">${escapeHtml(rec.description)}</div>
  ${rec.timeline ? `<div class="rec-timeline">Timeline: ${escapeHtml(rec.timeline)}</div>` : ""}
</div>`
        : "";

      inner = `<div class="two-col">
  <div>${findingsHtml}</div>
  <div>${recHtml}</div>
</div>`;
      break;
    }

    case "priority-actions": {
      inner = (slide.actions || [])
        .map(
          (a) => `<div class="deck-action">
  <div class="action-rank">${a.rank}</div>
  <div>
    <div class="action-title">${escapeHtml(a.title)}</div>
    <span class="pillar-tag">${escapeHtml(a.pillarTag)}</span>
    <div class="action-rationale">${escapeHtml(a.rationale)}</div>
    ${a.timeline ? `<div class="action-timeline">Timeline: ${escapeHtml(a.timeline)}</div>` : ""}
  </div>
</div>`
        )
        .join("\n");
      break;
    }

    case "next-steps": {
      inner = (slide.steps || [])
        .map(
          (s, i) => `<div class="numbered-step">
  <div class="step-num">${i + 1}</div>
  <div class="step-text">${escapeHtml(s)}</div>
</div>`
        )
        .join("\n");
      break;
    }

    case "bullets": {
      inner = `<ul class="deck-list">
  ${(slide.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("\n  ")}
</ul>`;
      break;
    }

    case "two-column": {
      const leftHtml = (slide.left || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("\n  ");
      const rightHtml = (slide.right || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("\n  ");
      inner = `<div class="two-col">
  <ul class="deck-list">${leftHtml}</ul>
  <ul class="deck-list">${rightHtml}</ul>
</div>`;
      break;
    }

    case "metrics": {
      inner = `<div style="display:grid;grid-template-columns:repeat(${Math.min((slide.metrics || []).length, 4)},1fr);gap:24px;margin-top:24px">
  ${(slide.metrics || [])
    .map(
      (m) => `<div class="metric-callout">
  <div class="metric-value">${escapeHtml(m.value)}</div>
  <div class="metric-label">${escapeHtml(m.label)}</div>
</div>`
    )
    .join("\n  ")}
</div>`;
      break;
    }

    case "custom": {
      inner = slide.html || "";
      break;
    }

    default:
      inner = `<p>${escapeHtml(slide.body || "")}</p>`;
  }

  const pillarTag = slide.pillarTag
    ? `<span class="pillar-tag" style="position:absolute;top:36px;right:64px">${escapeHtml(slide.pillarTag)}</span>`
    : "";

  const ratingHtml = slide.rating ? ` ${renderRatingBadge(slide.rating)}` : "";

  return `<div class="slide slide-bg-light content-slide">
  ${slideLogo("light")}
  ${pillarTag}
  <h2>${escapeHtml(slide.title || "")}${ratingHtml}</h2>
  ${slide.subtitle ? `<div class="slide-subtitle">${escapeHtml(slide.subtitle)}</div>` : ""}
  <div class="slide-body">${inner}</div>
</div>`;
}

// ─── Assemble ────────────────────────────────────────────

function buildFullHtml(d) {
  const contentSlides = (d.slides || []).map((s) => buildContentSlide(s)).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Rune Rubric Deck — ${escapeHtml(d.company.name)}</title>
<style>${buildCSS()}</style>
</head>
<body>
${buildTitleSlide(d)}
${buildRubricOverviewSlide()}
${contentSlides}
</body>
</html>`;
}

// ─── Run ─────────────────────────────────────────────────

async function main() {
  const html = buildFullHtml(data);

  const htmlPath = outputPath.replace(/\.pdf$/, ".html");
  fs.writeFileSync(htmlPath, html, "utf-8");
  console.log(`HTML saved: ${htmlPath}`);

  await slidesToPdf(html, outputPath);
}

main().catch((err) => {
  console.error("Error generating deck:", err);
  process.exit(1);
});
