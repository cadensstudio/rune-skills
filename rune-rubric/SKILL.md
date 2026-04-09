---
name: rune-rubric
description: "Generates branded Rune Rubric assessment deliverables for Rune Strategy Group. Two outputs: (1) a detailed Report PDF with findings and recommendations across the 4 Rune Rubric pillars (Organization, Marketing, Systems, Operations), and (2) a Summary Slide Deck PDF for presentations. Use when the user says: generate rune rubric, rune assessment, rune report, create rubric report, rune deck, rune slides, rubric deliverables, format rune findings, rune output, create rune presentation. The user provides structured assessment data; this skill formats and organizes that data into premium branded documents. It does NOT generate assessment content."
metadata:
  author: Rune Strategy Group
  version: 1.0.0
  category: document-creation
---

# Rune Rubric Assessment Generator

Generate branded Report PDFs and Slide Deck PDFs for Rune Strategy Group client engagements.

## Important

- This skill **formats and organizes** data provided by Rune members. It does **not** generate assessment findings, recommendations, or ideas.
- All outputs strictly follow the Rune brand guidelines defined in `references/brand-design.md`.
- The report and deck use separate data schemas and are generated independently.

## Prerequisites

Before running generators, ensure `puppeteer` is installed:

```bash
cd rune-rubric && npm install puppeteer
```

Rune brand assets (logo PNG and font files) must be in the `assets/` folder. See `references/brand-design.md` for typography and color specifications.

## Workflow

### Step 1: Gather Assessment Data

Ask the Rune member for the following information. They may provide it conversationally, as structured text, or paste a pre-filled template.

**Required for Report:**
- Company info (name, industry, size, website)
- Assessment meta (date, assessor name, prepared-for name)
- Executive summary (headline finding, body paragraphs, overall pillar ratings)
- Per-pillar data for all 4 pillars: Organization, Marketing, Systems, Operations
  - Current state description (1-3 paragraphs)
  - Findings: each has a type (strength/gap/opportunity), lead sentence, and detail
  - Recommendations: each has priority (high/medium/standard), title, description, timeline
  - Overall rating (Strong/Moderate/Needs Attention)
- Priority actions (ranked list with title, pillar tag, rationale, timeline)
- Next steps (body text + numbered steps)

**Required for Slide Deck:**
- Same company info and assessment meta
- Slide content specified conversationally by the Rune member (see Step 3)

### Step 2: Generate the Report

Write the collected data to a JSON file matching this exact schema:

```json
{
  "company": {
    "name": "Company Name",
    "industry": "Industry",
    "size": "Employee count or range",
    "website": "https://example.com"
  },
  "assessment": {
    "date": "Month Day, Year",
    "assessor": "Assessor Name, Title",
    "preparedFor": "Client Name, Title"
  },
  "executiveSummary": {
    "headline": "One-line headline finding",
    "body": ["First paragraph...", "Second paragraph..."],
    "overallAssessment": [
      { "pillar": "Organization", "rating": "Strong" },
      { "pillar": "Marketing", "rating": "Needs Attention" },
      { "pillar": "Systems", "rating": "Strong" },
      { "pillar": "Operations", "rating": "Moderate" }
    ]
  },
  "pillars": [
    {
      "name": "Organization",
      "currentState": ["Paragraph describing current state..."],
      "findings": [
        { "type": "strength", "lead": "Bold lead sentence.", "detail": "Supporting detail." },
        { "type": "gap", "lead": "Bold lead sentence.", "detail": "Supporting detail." },
        { "type": "opportunity", "lead": "Bold lead sentence.", "detail": "Supporting detail." }
      ],
      "recommendations": [
        { "priority": "high", "title": "Recommendation title", "description": "What to do and why.", "timeline": "Q2 2026" }
      ],
      "rating": "Strong"
    }
  ],
  "priorityActions": [
    {
      "rank": 1,
      "title": "Action title",
      "pillarTag": "Marketing",
      "rationale": "Why this is a priority...",
      "timeline": "Q2-Q3 2026"
    }
  ],
  "nextSteps": {
    "body": "Recommended engagement path...",
    "steps": ["Step 1 description", "Step 2 description", "Step 3 description"]
  }
}
```

**All 4 pillars must be included** in the `pillars` array in this order: Organization, Marketing, Systems, Operations.

**Rating values** must be one of: `"Strong"`, `"Moderate"`, `"Needs Attention"`.

**Finding types** must be one of: `"strength"`, `"gap"`, `"opportunity"`.

**Priority values** must be one of: `"high"`, `"medium"`, `"standard"`.

Save this as `report_data.json`, then run:

```bash
node rune-rubric/scripts/generate_report.js report_data.json
```

This produces `Rune_Rubric_[CompanyName].pdf` and an `.html` preview.

### Step 3: Generate the Slide Deck

The slide deck always has two fixed slides:
1. **Title slide** — dark background with logo, company name, date
2. **Rune Rubric overview** — 4-pillar grid explaining the framework

All subsequent slides are specified conversationally by the Rune member. Gather their slide content and map each slide to one of these types:

**Slide types:**

| Type | Description | Required Fields |
|------|-------------|-----------------|
| `pillar-summary` | Findings + top recommendation for a pillar | `findings[]`, `recommendation`, `pillarTag`, `rating` |
| `priority-actions` | Ranked action cards | `actions[]` (each: rank, title, pillarTag, rationale, timeline) |
| `next-steps` | Numbered steps | `steps[]` (array of strings) |
| `bullets` | Simple bullet list | `bullets[]` (array of strings) |
| `two-column` | Two-column bullet layout | `left[]`, `right[]` |
| `metrics` | Key metric callouts | `metrics[]` (each: value, label) |
| `custom` | Raw HTML content | `html` (string) |

Every content slide also supports: `title`, `subtitle`, `pillarTag` (shows pillar pill in corner).

Write the deck data JSON:

```json
{
  "company": {
    "name": "Company Name"
  },
  "assessment": {
    "date": "Month Day, Year",
    "preparedFor": "Client Name, Title"
  },
  "slides": [
    {
      "type": "pillar-summary",
      "title": "Organization",
      "pillarTag": "Organization",
      "rating": "Strong",
      "findings": [
        { "type": "strength", "lead": "Strong leadership alignment." },
        { "type": "gap", "lead": "No formal onboarding process." }
      ],
      "recommendation": {
        "title": "Formalize onboarding program",
        "description": "Create a structured 90-day onboarding plan.",
        "timeline": "Q2 2026"
      }
    },
    {
      "type": "priority-actions",
      "title": "Priority Actions",
      "actions": [
        { "rank": 1, "title": "Action title", "pillarTag": "Marketing", "rationale": "Why...", "timeline": "Q2 2026" }
      ]
    },
    {
      "type": "next-steps",
      "title": "Next Steps",
      "subtitle": "Recommended engagement path",
      "steps": ["Step 1", "Step 2", "Step 3"]
    }
  ]
}
```

Save as `deck_data.json`, then run:

```bash
node rune-rubric/scripts/generate_deck.js deck_data.json
```

This produces `Rune_Rubric_Deck_[CompanyName].pdf` and an `.html` preview.

## Quality Checklist

Before delivering outputs, verify:

- [ ] Company name spelled correctly throughout
- [ ] All 4 pillars present in report (Organization, Marketing, Systems, Operations)
- [ ] Each pillar has at least one finding and one recommendation
- [ ] Ratings are consistent between executive summary and pillar sections
- [ ] Priority actions reference valid pillar names
- [ ] Dates and names are accurate
- [ ] PDF opens correctly and fonts render properly

## Brand Reference

Consult `references/brand-design.md` for the full brand specification. Key points:

- **Primary orange**: #FF6D1F
- **Jet black**: #222222
- **Cloud**: #F5F5F5
- **Headings**: Erbaum (Bold/Regular)
- **Body**: IBM Plex Sans
- **Details/Labels**: IBM Plex Mono
- **Semantic colors**: Green (strengths), Red (gaps), Amber (opportunities)

## Troubleshooting

**Puppeteer fails to launch**: Run `npx puppeteer install` to download Chromium.

**Fonts not rendering**: Ensure font files exist in `assets/fonts/`. The generators embed fonts as base64 in the HTML, so no system installation is needed.

**PDF blank or cut off**: Check that the data JSON matches the schema exactly. Missing required fields will produce incomplete output.
