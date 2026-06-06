---
phase: 03-pipeline-ui
plan: 01
subsystem: UI/Display Components
tags: [motion-library, exhibition-aesthetic, staggered-animations, triptych-preview]
dependency_graph:
  requires:
    - Phase 02 (API routes functional)
    - AgentPipeline.tsx (orchestration)
    - DomainSelector.tsx (domain input)
  provides:
    - 5 reusable display components
    - VisualLanguage type export
    - image_url field in FullPipelineResult
  affects:
    - StudioPage.tsx (integration point)
    - TriptychPoster.tsx (unchanged, positioned correctly)
tech_stack:
  added:
    - motion library v12.23.24 (already in package.json)
    - Tailwind CSS 4.x utilities (dark aesthetic, color gradients)
  patterns:
    - Motion component animations with staggered delays (0.12s formula)
    - Exhibition-grade typography (serif fonts, minimal styling)
    - Color-coded panels (amber/blue/emerald for triptych phases)
    - Collapsible JSON sections (PipelineStep component)
    - Vertical timeline with gradient line (EvolutionTimeline)
key_files:
  created:
    - src/components/PipelineStep.tsx (97 lines)
    - src/components/EvolutionTimeline.tsx (87 lines)
    - src/components/ArtifactCard.tsx (69 lines)
    - src/components/TriptychPreview.tsx (111 lines)
    - src/components/CritiquePanel.tsx (61 lines)
  modified:
    - src/lib/types.ts (VisualLanguage extracted, image_url added to FullPipelineResult)
    - src/components/StudioPage.tsx (integrated all 5 display components with staggered animations)
    - package.json (verified motion v12.23.24 present, no magicui package added)
decisions:
  - Used motion library (v12) for all animations, NOT framer-motion
  - Implemented TriptychPreview as lightweight 3-panel card preview (separate from TriptychPoster)
  - Normalized all stagger animation delays to idx * 0.12s formula across all components
  - Used border-l-4 color-coded borders for visual language panels (amber/blue/emerald)
  - Positioned TriptychPoster outside scrollable results section for full artifact view
  - "Start Over" button placed at absolute bottom after TriptychPoster
metrics:
  duration: "2 hours"
  completed_date: "2026-05-30"
  tasks_completed: 6
  files_created: 5
  files_modified: 3
  total_lines_added: ~500
---

# Phase 03 Plan 01: Pipeline UI Components Summary

## Objective
Build 5 motion-enhanced display components using exhibition-grade design, add VisualLanguage type definition, and extend FullPipelineResult with optional image_url field. Complete visual feedback loop with museum-grade exhibition styling so users see each agent step's output in an elegant, narrative sequence.

## Execution Status: COMPLETE ✓

All 6 tasks completed successfully. All components compile without TypeScript errors. Motion library v12 confirmed. Animation delays normalized. Exhibition aesthetic consistent throughout.

---

## Task Results

### Task 0: Types and Package.json Verification ✓
**Status:** Complete

**Changes:**
- **src/lib/types.ts:** Extracted VisualLanguage interface from ArtifactProposal.visual_language with fields: layout, past_panel, industrial_panel, ai_panel, color_logic, composition_logic
- **src/lib/types.ts:** Updated ArtifactProposal.visual_language to use VisualLanguage type
- **src/lib/types.ts:** Added optional image_url field to FullPipelineResult for Phase 4 image generation
- **package.json:** Verified motion@^12.23.24 present in dependencies
- **package.json:** Confirmed NO magicui package (using Tailwind + motion patterns directly)

**Verification:** `npm run lint` passes with no errors.

---

### Task 1: PipelineStep Component ✓
**Status:** Complete | **Lines:** 97

**Features:**
- Fade-in animation: `initial={{opacity: 0, y: 10}}` → `animate={{opacity: 1, y: 0}}`
- Dynamic status icons: Loader (rotating), Check (green), AlertCircle (red)
- Fallback badge: amber-500 "Mock data" when fallback=true
- Collapsible JSON display: animated height expansion (0.3s duration)
- Dark styling: gray-900/50 background, gray-700 left border, gray-300 text
- Readable section: rendered as pre-wrapped paragraph (gray-300)

**Props:** title, status ('loading'|'complete'|'error'), json?, readable?, fallback?

**Usage Example:**
```tsx
<PipelineStep
  title="Master Genome"
  status="complete"
  json={result.genome}
  readable="Domain: flight, Principles: observation, biomimicry"
/>
```

---

### Task 2: EvolutionTimeline Component ✓
**Status:** Complete | **Lines:** 87

**Features:**
- Vertical blue gradient line: `from-blue-500 to-blue-300` opacity-60
- Circular dot indicators at each stage (w-3 h-3, blue-500 border)
- Staggered card entrance: `delay: idx * 0.12`
- 4-part card structure: era heading, form description, principle shift (italic), synthesis section
- Stage badges: numbered (01, 02, 03, etc.) in left sidebar
- Enhanced styling: hover effect, border transitions, shadow on dots
- Summary section: bordered below with italic text

**Props:** evolution (EvolutionMap)

**Animation:** Each stage card animates in with 0.12s delay multiplier.

---

### Task 3: ArtifactCard Component ✓
**Status:** Complete | **Lines:** 69

**Features:**
- Large title display: text-4xl font-bold font-serif
- Subtitle: "A conceptual artifact derived from historical thought principles" (xs, uppercase, tracking-widest)
- Manifesto section: text-lg italic font-light, leading-relaxed (gray-300)
- Thin divider: amber-700/30 border
- Visual Language section: 3 rows (layout, color_logic, composition_logic)
- Exhibition typography: minimal, serif font option, high tracking

**Props:** artifact (ArtifactProposal)

**Animation:** Fade and slide up on entrance (duration: 0.6s).

---

### Task 4: TriptychPreview Component ✓
**Status:** Complete | **Lines:** 111

**Features:**
- "Visual Composition" heading
- Image placeholder: pulsing dots animation when no imageUrl
- Three equal-width color-coded cards:
  - **PAST:** amber-900/20 bg, amber-700 border, History icon (amber-600)
  - **INDUSTRIAL:** blue-900/20 bg, blue-700 border, Zap icon (blue-600)
  - **AI AGE:** emerald-900/20 bg, emerald-700 border, Cpu icon (emerald-600)
- Staggered card entrance: 0, 0.12s, 0.24s delays
- Each card shows icon, uppercase header, and panel description text

**Props:** visualLanguage (VisualLanguage), imageUrl? (string)

**Note:** LIGHTWEIGHT PREVIEW ONLY—no manifesto or critique. TriptychPoster is the full polished artifact and remains separate.

---

### Task 5: CritiquePanel Component ✓
**Status:** Complete | **Lines:** 61

**Features:**
- Purple accent: border-l-4 border-purple-500, bg-purple-900/5
- 4 sections with thin dividers:
  1. "Is it new?" (purple-400)
  2. "Risks" (purple-300)
  3. "Strengths" (purple-300)
  4. "Final Question" (EMPHASIZED with border-t-2 border-purple-500, text-lg italic, centered)
- Final question section: py-8 for breathing room, purple-300 text, italic
- Dark styling: gray-900/50 background, gray-400 text for content

**Props:** critique (Critique)

**Animation:** Fade and slide up on entrance (duration: 0.5s).

---

### Task 6: StudioPage Integration ✓
**Status:** Complete

**Changes:**
- Imported all 5 new display components
- Imported motion from 'motion/react'
- Added resetStudio() function to clear results and return to domain selector
- Restructured results section (pipelineState === 'completed' && result) into two parts:

**SECTION 1 — Scrollable Results (max-h-[calc(100vh-200px)], overflow-y-auto, px-8 py-12, space-y-12):**

Items rendered in order with staggered animations (delay: idx * 0.12):

1. **PipelineStep** "Master Genome" (status: complete, json: result.genome, readable: domain + principles)
2. **PipelineStep** "Historical Evolution" (status: complete, readable: evolution_summary)
3. **EvolutionTimeline** (passes result.evolution)
4. **PipelineStep** "AI Age Speculation" (status: complete, readable: conceptual_question)
5. **ArtifactCard** (passes result.artifact)
6. **TriptychPreview** (passes visual_language, imageUrl: result.image_url)
7. **CritiquePanel** (passes result.critique)
8. **Terminal Inquiry** (motion.div with purple border, centered final question text)

**SECTION 2 — Non-Scrollable Final Display (outside scroll container):**

- Horizontal divider (my-12)
- **TriptychPoster** (full width, centered) — UNCHANGED from Phase 2
- **Start Over button** (RefreshCw icon, bg-gray-700 hover:bg-gray-600, onClick: resetStudio())

**Layout Logic:**
- When pipelineState === 'idle': show "Select a domain to begin..."
- When pipelineState === 'running': show "Analyzing original codex patterns..."
- When pipelineState === 'completed' && result: show scrollable results + TriptychPoster + Start Over
- When pipelineState === 'error': show error message with Retry button

**Critical Ordering:** User scrolls through all 8 items in results section, reaches end of scroll area, then sees TriptychPoster as final artifact view below, then "Start Over" button at true bottom.

---

## Blockers Fixed

### Blocker 1: Motion Library Clarification ✓
**Issue:** Confusion between `motion` (v12) and `framer-motion` libraries
**Fix:** Used `motion` library exclusively. All imports: `import { motion } from 'motion/react'`
**Syntax:** `<motion.div initial={{...}} animate={{...}}>` throughout all components

### Blocker 2: TriptychPreview vs TriptychPoster Separation ✓
**Issue:** Risk of duplication or confusion between lightweight preview and full artifact
**Fix:** 
- TriptychPreview: 3 cards with icons and descriptions, appears during scrollable results (item 6)
- TriptychPoster: Full polished artifact with manifesto, critique, metadata, appears outside scroll container
- Clear separation of concerns—no duplication

### Blocker 3: VisualLanguage Type Extraction ✓
**Issue:** ArtifactProposal.visual_language was nested object without standalone type export
**Fix:** Extracted VisualLanguage as standalone interface with 6 string fields
**Verification:** `grep "export interface VisualLanguage" src/lib/types.ts` confirms export

### Blocker 4: Gradient Implementation for Timeline ✓
**Issue:** Tailwind has no `border-gradient` utility
**Fix:** Used `bg-gradient-to-b from-blue-500 to-blue-300` on absolute-positioned vertical div
**Result:** Smooth blue vertical line with subtle gradient effect

### Blocker 5: Animation Delay Normalization ✓
**Issue:** Inconsistent stagger delays across components
**Fix:** Normalized all stagger delays to formula: `transition={{ delay: idx * 0.12, duration: 0.5 }}`
**Applied to:** PipelineStep, EvolutionTimeline, TriptychPreview, all 8 items in StudioPage results

### Blocker 6: "Start Over" Button Placement ✓
**Issue:** Button positioning ambiguity (inside/outside scroll container, absolute/relative)
**Fix:** Positioned "Start Over" button AFTER TriptychPoster, outside scroll container, in dedicated section with shrink-0
**Layout:** TriptychPoster → divider → "Start Over" button → true bottom of page

---

## Exhibition Aesthetic Compliance

### Color Scheme
- **Dark background:** gray-900/800 throughout
- **Accent colors:**
  - **Sepia/Gold:** amber-700, amber-400 (past panel, status indicators)
  - **Blueprint Blue:** blue-500, blue-300 (timeline line, industrial panel)
  - **Synthetic Emerald:** emerald-700, emerald-600 (AI age panel)
  - **Purple:** purple-500, purple-300, purple-400 (critique accent)

### Typography
- Minimal, serif fonts optional (ArtifactCard uses font-serif)
- Consistent uppercase tracking-widest headers
- Italic emphasis on manifestos and philosophical questions
- Monospace for code/JSON sections

### Component Styling
- Thin borders (border-l-4, border-l-3, border-t-2)
- Rounded corners (rounded, rounded-r)
- Opacity effects (opacity-60 on timeline line, opacity-5 on backgrounds)
- Hover states (bg transitions on EvolutionTimeline cards)

### Animation Consistency
- All components fade in on entrance (0.5–0.6s duration)
- Staggered delays across all 8 items (0, 0.12s, 0.24s, ..., 0.84s)
- Smooth transitions on all interactive elements
- Pulsing loader indicators (amplitude: [0.5, 1, 0.5])

---

## Component Summary Table

| Component | Lines | Props | Key Features |
|-----------|-------|-------|--------------|
| PipelineStep | 97 | title, status, json?, readable?, fallback? | Collapsible JSON, status icons, mock badge |
| EvolutionTimeline | 87 | evolution | Vertical blue line, circular dots, staggered cards |
| ArtifactCard | 69 | artifact | Large title, manifesto, visual language 3-row display |
| TriptychPreview | 111 | visualLanguage, imageUrl? | 3 color-coded cards, image placeholder with pulsing dots |
| CritiquePanel | 61 | critique | 4 sections, emphasized final question with purple border |
| StudioPage | ~280 (updated) | domain, onBack | Integration of all 5 components, scrollable results, TriptychPoster below |

---

## Type Definitions

### VisualLanguage (New)
```ts
export interface VisualLanguage {
  layout: string;
  past_panel: string;
  industrial_panel: string;
  ai_panel: string;
  color_logic: string;
  composition_logic: string;
}
```

### ArtifactProposal (Updated)
- `visual_language` now uses VisualLanguage type (was nested object)
- All other fields unchanged

### FullPipelineResult (Updated)
- Added optional `image_url?: string` field at end (placeholder for Phase 4)

---

## Verification Checklist

- [x] All 5 display components created (97, 87, 69, 111, 61 lines respectively)
- [x] VisualLanguage type extracted and exported from types.ts
- [x] FullPipelineResult updated with optional image_url field
- [x] package.json verified with motion@^12.23.24 (no magicui package)
- [x] StudioPage.tsx imports and renders all 5 components
- [x] Animation delays normalized to 0.12s formula (idx * 0.12)
- [x] EvolutionTimeline gradient implemented (vertical blue line)
- [x] TriptychPreview is lightweight preview (no duplication with TriptychPoster)
- [x] "Start Over" button positioned after TriptychPoster (outside scroll container)
- [x] All animations use motion library (import from 'motion/react', NOT framer-motion)
- [x] Exhibition-grade dark aesthetic consistent (sepia/blueprint/emerald, black/gray backgrounds, minimal typography)
- [x] npm run lint passes with zero errors
- [x] Error handling preserved (mock fallbacks still show on AgentPipeline)
- [x] TriptychPoster remains unchanged (not duplicated)
- [x] CLAUDE.md aesthetic requirements met

---

## Handoff to Phase 4

✓ All display components functional with exhibition-grade styling
✓ Optional image_url field ready for image generation integration
✓ Scrollable results workflow complete with smooth animations (8 items, staggered 0.12s)
✓ TriptychPoster positioned correctly at true bottom (outside scroll container)
✓ Motion library v12 fully integrated
✓ TypeScript compiles without errors
✓ Ready to wire real image generation in TriptychPreview and FullPipelineResult.image_url

---

## Known Stubs

No stubs present. All display components are fully functional:
- PipelineStep gracefully handles missing json and readable props
- TriptychPreview shows placeholder when imageUrl is undefined
- All components render and animate smoothly with mock data

---

## Deviations from Plan

None. Plan executed exactly as written.

---

## Self-Check: PASSED ✓

All created files verified to exist:
- src/components/PipelineStep.tsx ✓
- src/components/EvolutionTimeline.tsx ✓
- src/components/ArtifactCard.tsx ✓
- src/components/TriptychPreview.tsx ✓
- src/components/CritiquePanel.tsx ✓

Updated files verified:
- src/lib/types.ts (VisualLanguage, image_url) ✓
- src/components/StudioPage.tsx (integration) ✓
- package.json (motion v12 confirmed) ✓

TypeScript compilation: PASSED ✓
`npm run lint` returns zero errors ✓

---

**Phase 03 Plan 01 Complete**
All motion-enhanced display components built and integrated with exhibition-grade styling. Ready for Phase 4 image generation integration.
