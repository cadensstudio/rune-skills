/**
 * Rune Strategy Group — Brand Constants & Helpers
 * Shared across report and deck generators.
 */

const path = require("path");
const fs = require("fs");

// ─── Assets ──────────────────────────────────────────────
const ASSETS_DIR = path.resolve(__dirname, "../../assets");

function assetPath(filename) {
  return path.join(ASSETS_DIR, filename);
}

function loadLogoBase64(variant = "full") {
  const file = variant === "brandmark" ? "logos/brandmark.png" : "logos/rune-full.png";
  const logoPath = assetPath(file);
  if (!fs.existsSync(logoPath)) return null;
  const buf = fs.readFileSync(logoPath);
  return `data:image/png;base64,${buf.toString("base64")}`;
}

function loadFontFaceCSS() {
  const fonts = [
    { family: "Erbaum", file: "fonts/erbaum-variable.ttf", weight: "100 900", variable: true },
    {
      family: "IBM Plex Sans",
      file: "fonts/IBMPlexSans-Regular.ttf",
      weight: 400,
    },
    {
      family: "IBM Plex Sans",
      file: "fonts/IBMPlexSans-Bold.ttf",
      weight: 700,
    },
    {
      family: "IBM Plex Mono",
      file: "fonts/IBMPlexMono-Regular.ttf",
      weight: 400,
    },
    {
      family: "IBM Plex Mono",
      file: "fonts/IBMPlexMono-Bold.ttf",
      weight: 700,
    },
  ];

  return fonts
    .filter((f) => fs.existsSync(assetPath(f.file)))
    .map((f) => {
      const buf = fs.readFileSync(assetPath(f.file));
      const b64 = buf.toString("base64");
      return `@font-face {
  font-family: '${f.family}';
  src: url(data:font/truetype;base64,${b64}) format('truetype');
  font-weight: ${f.weight};
  font-style: normal;
}`;
    })
    .join("\n\n");
}

// ─── Colors ──────────────────────────────────────────────
const C = {
  // Primary
  ORANGE: "#FF6D1F",
  DARK: "#222222",
  LIGHT: "#F5F5F5",
  WHITE: "#FFFFFF",

  // Orange scale
  ORANGE_50: "#fff6ed",
  ORANGE_100: "#ffead4",
  ORANGE_200: "#ffd1a8",
  ORANGE_300: "#ffb070",
  ORANGE_400: "#ff8537",
  ORANGE_500: "#ff6d1f",
  ORANGE_600: "#f04806",
  ORANGE_700: "#c73307",
  ORANGE_800: "#9e290e",
  ORANGE_900: "#7f250f",
  ORANGE_950: "#450f05",

  // Jet Black scale
  JET_50: "#fafafa",
  JET_100: "#f5f5f5",
  JET_200: "#e6e6e6",
  JET_300: "#d6d6d6",
  JET_400: "#a5a5a5",
  JET_500: "#767676",
  JET_600: "#575757",
  JET_700: "#434343",
  JET_800: "#222222",
  JET_900: "#1a1a1a",
  JET_950: "#0a0a0a",

  // Semantic
  STRENGTH: "#2e7d32",
  STRENGTH_BG: "#e8f5e9",
  GAP: "#c62828",
  GAP_BG: "#ffebee",
  OPPORTUNITY: "#ef6c00",
  OPPORTUNITY_BG: "#fff3e0",
};

// ─── Typography ──────────────────────────────────────────
const FONT = {
  DISPLAY: "'Erbaum', 'Montserrat', sans-serif",
  BODY: "'IBM Plex Sans', 'Helvetica Neue', sans-serif",
  MONO: "'IBM Plex Mono', 'SF Mono', monospace",
};

// ─── Pillar Metadata ────────────────────────────────────
const PILLARS = [
  { key: "organization", name: "Organization", number: "01", color: C.ORANGE },
  { key: "marketing", name: "Marketing", number: "02", color: C.ORANGE },
  { key: "systems", name: "Systems", number: "03", color: C.ORANGE },
  { key: "operations", name: "Operations", number: "04", color: C.ORANGE },
];

// ─── Rating Colors ──────────────────────────────────────
function ratingColor(rating) {
  const r = (rating || "").toLowerCase();
  if (r === "strong") return { text: C.STRENGTH, bg: C.STRENGTH_BG };
  if (r === "needs attention") return { text: C.GAP, bg: C.GAP_BG };
  return { text: C.OPPORTUNITY, bg: C.OPPORTUNITY_BG }; // moderate / default
}

function findingColor(type) {
  const t = (type || "").toLowerCase();
  if (t === "strength") return { border: C.STRENGTH, bg: C.STRENGTH_BG };
  if (t === "gap") return { border: C.GAP, bg: C.GAP_BG };
  return { border: C.OPPORTUNITY, bg: C.OPPORTUNITY_BG }; // opportunity
}

// ─── HTML Helpers ────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = {
  C,
  FONT,
  PILLARS,
  ASSETS_DIR,
  assetPath,
  loadLogoBase64,
  loadFontFaceCSS,
  ratingColor,
  findingColor,
  escapeHtml,
};
