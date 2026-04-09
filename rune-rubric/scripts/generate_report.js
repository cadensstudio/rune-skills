#!/usr/bin/env node
/**
 * Rune Rubric Assessment — Report PDF Generator
 *
 * Usage: node generate_report.js <data.json> [output.pdf]
 *
 * Reads structured assessment data and produces a branded PDF report.
 */

const fs = require("fs");
const path = require("path");
const { C, FONT, PILLARS, loadLogoBase64, loadFontFaceCSS, ratingColor, findingColor, escapeHtml } = require("./shared/brand");
const { htmlToPdf } = require("./shared/html-to-pdf");

// ─── CLI ─────────────────────────────────────────────────
const dataPath = process.argv[2];
if (!dataPath) {
  console.error("Usage: node generate_report.js <data.json> [output.pdf]");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
const companySlug = data.company.name.replace(/[^a-zA-Z0-9]/g, "_");
const outputPath = process.argv[3] || `Rune_Rubric_${companySlug}.pdf`;

// ─── Assets ──────────────────────────────────────────────
const logoFull = loadLogoBase64("full");
const logoBrandmark = loadLogoBase64("brandmark");
const fontFaceCSS = loadFontFaceCSS();
const logoImg = logoFull ? `<img src="${logoFull}" />` : `<span class="logo-text">RUNE</span>`;
const logoSmall = logoBrandmark ? `<img src="${logoBrandmark}" />` : `<span class="logo-text">RUNE</span>`;

// ─── HTML Builders ───────────────────────────────────────

function buildCSS() {
  return `
${fontFaceCSS}

:root {
  --orange: ${C.ORANGE};
  --dark: ${C.DARK};
  --light: ${C.LIGHT};
  --white: ${C.WHITE};
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

@page {
  size: Letter;
  margin: 0;
}

body {
  font-family: ${FONT.BODY};
  font-size: 11pt;
  color: ${C.DARK};
  line-height: 1.55;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* ─── Cover Page ─── */
.cover {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  page-break-after: always;
}

.cover .logo img {
  height: 60px;
  margin-bottom: 40px;
}

.cover .logo-text {
  font-family: ${FONT.DISPLAY};
  font-size: 28pt;
  font-weight: 700;
  color: ${C.DARK};
  letter-spacing: 6px;
  display: block;
  margin-bottom: 40px;
}

.cover h1 {
  font-family: ${FONT.DISPLAY};
  font-size: 36pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.cover .company-name {
  font-family: ${FONT.DISPLAY};
  font-size: 28pt;
  font-weight: 700;
  color: ${C.ORANGE};
  margin-bottom: 28px;
}

.cover .rule {
  width: 160px;
  height: 2px;
  background: ${C.ORANGE};
  margin: 0 auto 32px;
}

.cover .meta {
  font-family: ${FONT.MONO};
  font-size: 9pt;
  color: ${C.JET_500};
  line-height: 2.2;
}

.cover .meta .label {
  text-transform: uppercase;
  letter-spacing: 2px;
  color: ${C.JET_400};
  margin-right: 8px;
}

.cover .bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: ${C.ORANGE};
}

/* ─── Content Pages ─── */
.page {
  width: 100%;
  min-height: 100vh;
  padding: 60px 56px 80px;
  position: relative;
  page-break-after: always;
}

.page:last-child {
  page-break-after: auto;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 36px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${C.JET_200};
}

.page-header img {
  height: 22px;
}

.page-header .logo-text {
  font-family: ${FONT.DISPLAY};
  font-size: 12pt;
  font-weight: 700;
  color: ${C.DARK};
  letter-spacing: 3px;
}

.page-header .header-title {
  font-family: ${FONT.MONO};
  font-size: 9pt;
  color: ${C.JET_500};
  letter-spacing: 0.5px;
}

/* Footer */
.page-footer {
  position: absolute;
  bottom: 32px;
  left: 56px;
  right: 56px;
  display: flex;
  justify-content: space-between;
  font-family: ${FONT.MONO};
  font-size: 8pt;
  color: ${C.JET_500};
  border-top: 1px solid ${C.JET_200};
  padding-top: 8px;
}

/* ─── Section Heading ─── */
.section-heading {
  font-family: ${FONT.DISPLAY};
  font-size: 24pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 24px;
}

/* ─── Executive Summary ─── */
.headline {
  font-family: ${FONT.DISPLAY};
  font-size: 18pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 16px;
  line-height: 1.3;
}

.body-text {
  margin-bottom: 12px;
  line-height: 1.6;
}

/* Overview Table */
.overview-table {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 28px;
}

.overview-cell {
  background: ${C.WHITE};
  border: 1px solid ${C.JET_200};
  border-radius: 6px;
  padding: 16px;
  text-align: center;
}

.overview-cell .pillar-name {
  font-family: ${FONT.DISPLAY};
  font-size: 11pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 8px;
}

/* Rating Badge */
.rating-badge {
  display: inline-block;
  font-family: ${FONT.BODY};
  font-size: 9pt;
  font-weight: 700;
  padding: 3px 12px;
  border-radius: 20px;
}

/* ─── Pillar Section ─── */
.pillar-header {
  border-top: 4px solid ${C.ORANGE};
  padding-top: 16px;
  margin-bottom: 28px;
}

.pillar-header .pillar-number {
  font-family: ${FONT.MONO};
  font-size: 10pt;
  font-weight: 700;
  color: ${C.ORANGE};
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-bottom: 4px;
}

.pillar-header .pillar-title {
  font-family: ${FONT.DISPLAY};
  font-size: 22pt;
  font-weight: 700;
  color: ${C.DARK};
  display: inline-block;
  margin-right: 12px;
}

.pillar-header .rating-badge {
  vertical-align: middle;
}

/* Sub-heading */
.sub-heading {
  font-family: ${FONT.DISPLAY};
  font-size: 13pt;
  font-weight: 400;
  color: ${C.DARK};
  margin: 24px 0 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid ${C.JET_200};
}

/* Finding Card */
.finding-card {
  border-left: 4px solid;
  padding: 14px 16px;
  margin-bottom: 10px;
  border-radius: 0 4px 4px 0;
}

.finding-card .finding-lead {
  font-weight: 700;
  margin-bottom: 2px;
}

.finding-card .finding-detail {
  color: ${C.JET_700};
}

/* Recommendation Card */
.rec-card {
  background: ${C.WHITE};
  border: 1px solid ${C.JET_200};
  border-top: 3px solid;
  border-radius: 0 0 4px 4px;
  padding: 16px;
  margin-bottom: 10px;
}

.rec-card .rec-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.rec-card .rec-title {
  font-family: ${FONT.DISPLAY};
  font-size: 12pt;
  font-weight: 700;
  color: ${C.DARK};
}

.priority-badge {
  display: inline-block;
  font-family: ${FONT.MONO};
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 2px 10px;
  border-radius: 3px;
}

.rec-card .rec-desc {
  color: ${C.JET_700};
  margin-bottom: 6px;
}

.rec-card .rec-timeline {
  font-family: ${FONT.MONO};
  font-size: 9pt;
  color: ${C.JET_500};
}

/* ─── Priority Actions ─── */
.action-card {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  margin-bottom: 20px;
  padding: 20px;
  background: ${C.WHITE};
  border: 1px solid ${C.JET_200};
  border-radius: 6px;
}

.action-rank {
  font-family: ${FONT.DISPLAY};
  font-size: 32pt;
  font-weight: 700;
  color: ${C.ORANGE};
  line-height: 1;
  min-width: 48px;
}

.action-body .action-title {
  font-family: ${FONT.DISPLAY};
  font-size: 14pt;
  font-weight: 700;
  color: ${C.DARK};
  margin-bottom: 4px;
}

.action-body .pillar-tag {
  display: inline-block;
  font-family: ${FONT.MONO};
  font-size: 8pt;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: ${C.ORANGE};
  background: ${C.ORANGE_100};
  padding: 2px 8px;
  border-radius: 3px;
  margin-bottom: 6px;
}

.action-body .action-rationale {
  color: ${C.JET_700};
  margin-bottom: 4px;
}

.action-body .action-timeline {
  font-family: ${FONT.MONO};
  font-size: 9pt;
  color: ${C.JET_500};
}

/* ─── Next Steps ─── */
.next-steps ol {
  padding-left: 20px;
}

.next-steps li {
  margin-bottom: 8px;
  padding-left: 4px;
}
`;
}

function renderRatingBadge(rating) {
  const rc = ratingColor(rating);
  return `<span class="rating-badge" style="color:${rc.text};background:${rc.bg}">${escapeHtml(rating)}</span>`;
}

function renderPriorityBadge(priority) {
  const p = (priority || "").toLowerCase();
  let color, bg;
  if (p === "high") { color = C.WHITE; bg = C.ORANGE; }
  else if (p === "medium") { color = C.JET_800; bg = C.ORANGE_200; }
  else { color = C.JET_600; bg = C.JET_200; }
  return `<span class="priority-badge" style="color:${color};background:${bg}">${escapeHtml(priority)}</span>`;
}

function pageHeader() {
  return `<div class="page-header">
  <div>${logoSmall}</div>
  <div class="header-title">Rune Rubric Assessment</div>
</div>`;
}

function pageFooter(companyName, date) {
  return `<div class="page-footer">
  <span>${escapeHtml(companyName)}</span>
  <span>${escapeHtml(date)}</span>
  <span>Confidential</span>
</div>`;
}

// ─── Page Builders ───────────────────────────────────────

function buildCoverPage(d) {
  return `<div class="cover">
  <div class="logo">${logoImg}</div>
  <h1>Rune Rubric Assessment</h1>
  <div class="company-name">${escapeHtml(d.company.name)}</div>
  <div class="rule"></div>
  <div class="meta">
    <div><span class="label">Prepared For</span> ${escapeHtml(d.assessment.preparedFor)}</div>
    <div><span class="label">Assessed By</span> ${escapeHtml(d.assessment.assessor)}</div>
    <div><span class="label">Date</span> ${escapeHtml(d.assessment.date)}</div>
  </div>
  <div class="bottom-bar"></div>
</div>`;
}

function buildExecutiveSummary(d) {
  const bodyHtml = (d.executiveSummary.body || [])
    .map((p) => `<p class="body-text">${escapeHtml(p)}</p>`)
    .join("\n");

  const overviewCells = (d.executiveSummary.overallAssessment || [])
    .map(
      (a) => `<div class="overview-cell">
  <div class="pillar-name">${escapeHtml(a.pillar)}</div>
  ${renderRatingBadge(a.rating)}
</div>`
    )
    .join("\n");

  return `<div class="page">
  ${pageHeader()}
  <div class="section-heading">Executive Summary</div>
  <div class="headline">${escapeHtml(d.executiveSummary.headline)}</div>
  ${bodyHtml}
  <div class="overview-table">
    ${overviewCells}
  </div>
  ${pageFooter(d.company.name, d.assessment.date)}
</div>`;
}

function buildPillarSection(pillar, index) {
  const meta = PILLARS[index] || { number: String(index + 1).padStart(2, "0"), name: pillar.name };

  // Current State
  const currentStateHtml = (pillar.currentState || [])
    .map((p) => `<p class="body-text">${escapeHtml(p)}</p>`)
    .join("\n");

  // Findings
  const findingsHtml = (pillar.findings || [])
    .map((f) => {
      const fc = findingColor(f.type);
      return `<div class="finding-card" style="border-left-color:${fc.border};background:${fc.bg}">
  <div class="finding-lead">${escapeHtml(f.lead)}</div>
  <div class="finding-detail">${escapeHtml(f.detail)}</div>
</div>`;
    })
    .join("\n");

  // Recommendations
  const recsHtml = (pillar.recommendations || [])
    .map((r) => {
      const p = (r.priority || "").toLowerCase();
      const borderColor = p === "high" ? C.ORANGE : p === "medium" ? C.ORANGE_300 : C.JET_400;
      return `<div class="rec-card" style="border-top-color:${borderColor}">
  <div class="rec-header">
    <span class="rec-title">${escapeHtml(r.title)}</span>
    ${renderPriorityBadge(r.priority)}
  </div>
  <div class="rec-desc">${escapeHtml(r.description)}</div>
  <div class="rec-timeline">Timeline: ${escapeHtml(r.timeline)}</div>
</div>`;
    })
    .join("\n");

  return `<div class="page">
  ${pageHeader()}
  <div class="pillar-header">
    <div class="pillar-number">Pillar ${meta.number}</div>
    <span class="pillar-title">${escapeHtml(pillar.name)}</span>
    ${renderRatingBadge(pillar.rating)}
  </div>
  <div class="sub-heading">Current State</div>
  ${currentStateHtml}
  <div class="sub-heading">Key Findings</div>
  ${findingsHtml}
  <div class="sub-heading">Recommendations</div>
  ${recsHtml}
  ${pageFooter(data.company.name, data.assessment.date)}
</div>`;
}

function buildPriorityActions(d) {
  const actionsHtml = (d.priorityActions || [])
    .map(
      (a) => `<div class="action-card">
  <div class="action-rank">${a.rank}</div>
  <div class="action-body">
    <div class="action-title">${escapeHtml(a.title)}</div>
    <span class="pillar-tag">${escapeHtml(a.pillarTag)}</span>
    <div class="action-rationale">${escapeHtml(a.rationale)}</div>
    <div class="action-timeline">Timeline: ${escapeHtml(a.timeline)}</div>
  </div>
</div>`
    )
    .join("\n");

  return `<div class="page">
  ${pageHeader()}
  <div class="section-heading">Priority Actions</div>
  ${actionsHtml}
  ${pageFooter(d.company.name, d.assessment.date)}
</div>`;
}

function buildNextSteps(d) {
  const stepsHtml = (d.nextSteps.steps || [])
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join("\n");

  return `<div class="page">
  ${pageHeader()}
  <div class="section-heading">Next Steps</div>
  <p class="body-text">${escapeHtml(d.nextSteps.body)}</p>
  <div class="next-steps">
    <ol>${stepsHtml}</ol>
  </div>
  ${pageFooter(d.company.name, d.assessment.date)}
</div>`;
}

// ─── Assemble ────────────────────────────────────────────

function buildFullHtml(d) {
  const pillarPages = (d.pillars || []).map((p, i) => buildPillarSection(p, i)).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Rune Rubric Assessment — ${escapeHtml(d.company.name)}</title>
<style>${buildCSS()}</style>
</head>
<body>
${buildCoverPage(d)}
${buildExecutiveSummary(d)}
${pillarPages}
${buildPriorityActions(d)}
${buildNextSteps(d)}
</body>
</html>`;
}

// ─── Run ─────────────────────────────────────────────────

async function main() {
  const html = buildFullHtml(data);

  // Also save the HTML for debugging
  const htmlPath = outputPath.replace(/\.pdf$/, ".html");
  fs.writeFileSync(htmlPath, html, "utf-8");
  console.log(`HTML saved: ${htmlPath}`);

  await htmlToPdf(html, outputPath);
}

main().catch((err) => {
  console.error("Error generating report:", err);
  process.exit(1);
});
