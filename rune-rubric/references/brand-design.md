# Rune Strategy Group — Brand Design Specification

## Color System

### Primary Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Orange | `#FF6D1F` | Primary accent, pillar numbers, CTAs, section dividers |
| Jet Black | `#222222` | Headings, primary text, dark backgrounds |
| Cloud | `#F5F5F5` | Page backgrounds, alternating sections |
| White | `#FFFFFF` | Card backgrounds, content areas |

### Orange Scale
`#fff6ed` → `#ffead4` → `#ffd1a8` → `#ffb070` → `#ff8537` → **`#ff6d1f`** → `#f04806` → `#c73307` → `#9e290e` → `#7f250f` → `#450f05`

### Jet Black Scale
`#fafafa` → `#f5f5f5` → `#e6e6e6` → `#d6d6d6` → `#a5a5a5` → `#767676` → `#575757` → `#434343` → **`#222222`** → `#1a1a1a` → `#0a0a0a`

### Semantic Colors
| Purpose | Color | Background |
|---------|-------|------------|
| Strength | `#2e7d32` | `#e8f5e9` |
| Gap | `#c62828` | `#ffebee` |
| Opportunity | `#ef6c00` | `#fff3e0` |

## Typography

| Role | Font | Weight | Usage |
|------|------|--------|-------|
| Display / Headings | Erbaum | Bold (700) | Cover titles, section headings, pillar names |
| Display / Subheading | Erbaum | Regular (400) | Sub-headings, card titles |
| Body | IBM Plex Sans | Regular (400) | Body text, descriptions, table content |
| Body Emphasis | IBM Plex Sans | Bold (700) | Table headers, emphasis within body |
| Detail / Mono | IBM Plex Mono | Regular (400) | Small labels, metadata, slide details |

### Type Scale (Report)
- Cover title: 36pt Erbaum Bold
- Section heading (H1): 24pt Erbaum Bold
- Pillar heading (H2): 20pt Erbaum Bold
- Sub-heading (H3): 14pt Erbaum Regular
- Body: 11pt IBM Plex Sans Regular
- Caption / label: 9pt IBM Plex Mono Regular

### Type Scale (Slide Deck)
- Slide title: 36pt Erbaum Bold
- Subtitle: 20pt Erbaum Regular
- Body: 16pt IBM Plex Sans Regular
- Detail label: 12pt IBM Plex Mono Regular

## Component Specifications

### Finding Card
- Left border: 4px solid, color matches finding type (strength/gap/opportunity)
- Background: light tint matching finding type
- Padding: 16px
- Lead text: IBM Plex Sans Bold
- Detail text: IBM Plex Sans Regular

### Recommendation Card
- Top accent: 3px solid, color by priority (high=orange, medium=amber, standard=jet-400)
- Background: white
- Border: 1px solid jet-200
- Priority badge: uppercase label, colored pill
- Timeline: IBM Plex Mono, muted color

### Pillar Header
- Orange top accent bar: 4px
- Pillar number: "PILLAR 01" in IBM Plex Mono, orange
- Pillar name: Erbaum Bold, jet black
- Rating badge: colored pill (strong=green, moderate=amber, needs attention=red)

### Rating Badge
- Rounded pill shape
- Text color: semantic color
- Background: semantic light tint
- Font: IBM Plex Sans Bold, 10pt
- Padding: 4px 12px

### Priority Action Card
- Large rank number: Erbaum Bold, orange
- Title: Erbaum Regular
- Pillar tag: small pill with pillar name
- Rationale: IBM Plex Sans Regular
- Timeline: IBM Plex Mono

## Page Layout (Report)
- Page size: US Letter (8.5" × 11")
- Margins: 0.75" all sides
- Header: logo left, "Rune Rubric Assessment" right
- Footer: company name | date | "Confidential" | page number
- Section breaks: page break before each pillar

## Slide Layout (Deck)
- Aspect ratio: 16:9 (13.333" × 7.5")
- Background: #F5F5F5 (content slides), #222222 (title slide)
- Logo: top-left corner on all slides except title (centered on title)
- Orange accent bar: bottom of each slide, 6px
