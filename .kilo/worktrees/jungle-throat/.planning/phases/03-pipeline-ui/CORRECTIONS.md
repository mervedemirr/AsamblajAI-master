# Phase 3 Replanning — Corrections Applied

## Context

The original Phase 3 PLAN.md was written assuming a greenfield implementation. Upon code inspection, the following infrastructure already exists:

### Existing (Verified)

- **AgentPipeline.tsx** — Full 5-step orchestration (master-genome → evolve → speculate → artifact → critic)
  - Manages step state: 'pending' | 'running' | 'success' | 'error'
  - Fetches from all 6 API routes
  - Returns accumulated FullPipelineResult to parent via onComplete callback
  - Fallback logic already implemented (catches errors, logs, continues)

- **StudioPage.tsx** — State management and page layout
  - State: pipelineState ('idle' | 'running' | 'completed' | 'error'), result, errorMsg
  - Renders AgentPipeline on left sidebar
  - Renders TriptychPoster on right panel (on completion)
  - Auto-starts pipeline when domain prop changes

- **DomainSelector.tsx** — Domain picker (functional)

- **TriptychPoster.tsx** — Final artifact display (separate from intermediate steps)

- **lib/types.ts** — Type definitions mostly complete
  - MasterGenome, EvolutionMap, AIAgeSpeculation, ArtifactProposal, Critique, FullPipelineResult all defined
  - ArtifactProposal.visual_language is inline object type (NOT extracted as VisualLanguage interface)

- **All 6 API routes** (Phase 2) functional and tested

### Missing (Requires Phase 3)

- **PipelineStep.tsx** — Display single step output
- **EvolutionTimeline.tsx** — Visualize historical eras
- **ArtifactCard.tsx** — Display artifact title + manifesto
- **TriptychPreview.tsx** — Show 3-panel layout before image generation
- **CritiquePanel.tsx** — Display critique output
- **VisualLanguage type** — Missing from types.ts (used by TriptychPreview)

## Changes from Original Plan

### 1. Scope Reduction: NOT UI Overhaul

**Original:** "Rewrite `/studio/page.tsx` to orchestrate the full pipeline" (Task 6, 1.5 hours)

**Corrected:** StudioPage.tsx already orchestrates the pipeline via AgentPipeline.tsx component. Phase 3 only needs to:
- Add display components for intermediate step results
- Integrate these components into the existing result view
- Modify StudioPage.tsx minimally (add new component renders, keep existing flow)

**Impact:** Task 6 reduced to 15-30 min integration task (not a 1.5-hour rewrite).

### 2. New Wave 0 Task: Type Definition

**Added:** Task 0 (3 min)
- Add VisualLanguage type to lib/types.ts
- Extract visual_language from ArtifactProposal into its own interface
- Allows TriptychPreview.tsx to use clean props: `visualLanguage: VisualLanguage`

### 3. Component Implementation: Tasks 1–5

**Scope:** Create 5 new display components (unchanged from original plan, but with clarity on what they're for)

Each component is self-contained:
- PipelineStep: generic step renderer (reusable for any agent output)
- EvolutionTimeline: historical timeline with stages
- ArtifactCard: artifact proposal display
- TriptychPreview: three-panel conceptual layout (NOT the final TriptychPoster, which already exists)
- CritiquePanel: critique output with emphasis

**Note:** TriptychPreview and TriptychPoster are distinct:
- TriptychPreview: Shows the 3-panel conceptual structure (past/industrial/AI) with placeholder or loading image
- TriptychPoster: Final full-page artifact display (already exists)

### 4. Removed Tasks

**Original Task 7: Update DomainSelector.tsx** — REMOVED

DomainSelector.tsx already exists and is functional. No changes needed.

**Original Wave 3: Animations & Polish** — INTEGRATED

Animations are part of each component's implementation (framer-motion fade-in, staggered delays). No separate polish phase needed; it's built into the component spec.

## Realistic Scope for Phase 3

### Time Estimate (Revised)

| Task | Original | Revised | Notes |
|------|----------|---------|-------|
| PipelineStep.tsx | 20 min | 15 min | Straightforward component |
| EvolutionTimeline.tsx | 25 min | 20 min | Timeline rendering, simple logic |
| ArtifactCard.tsx | 15 min | 12 min | Data display, no complex state |
| TriptychPreview.tsx | 25 min | 20 min | Three-panel layout, image placeholder |
| CritiquePanel.tsx | 15 min | 12 min | Styled data display |
| Type Definition | — | 3 min | Add VisualLanguage interface |
| StudioPage Integration | 90 min → 15 min | 20 min | Import components, render in result view |
| Testing & Verification | — | 15 min | Build, manual E2E test |
| **TOTAL** | 4 hours | **1.5–2 hours** | Actual implementation work |

### Why Shorter?

1. **Orchestration already exists** — No need to build state management or API calling logic
2. **Types already defined** — Only need to add VisualLanguage extraction
3. **Components are display-only** — No complex business logic; just render props with animations
4. **Styling is straightforward** — Dark theme with Tailwind, consistent color palette
5. **Fallback logic already in place** — No need to add error handling; AgentPipeline handles it

## Verification Approach

The corrected PLAN.md includes:

- **Wave 0:** Type definition (must be done first, other components depend on it)
- **Tasks 1–5:** Component creation (parallel-safe, no file conflicts)
- **Task 6:** StudioPage integration (depends on Tasks 1–5 completing)
- **Build verification:** `npm run build` should compile without errors
- **E2E test:** Select domain → See all 5 step displays → See final question → Verify animations → Click Start Over

## Why This Replan Matters

**Original PLAN.md was overscoped:**
- Assumed StudioPage.tsx didn't exist or needed rewriting
- Included 4 hours of work that's already done
- Underestimated how much infrastructure was already in place

**Corrected PLAN.md is realistic:**
- Focuses only on missing UI components
- Minimal changes to existing code
- ~1.5–2 hours of actual implementation
- Leaves time for polish and Phase 4 image generation

## Handoff to Phase 4

After Phase 3, the system will have:
- Complete UI for displaying all 5 agent steps
- Manifesto and critique visible
- Three-panel triptych structure shown
- Mock image URL placeholder in TriptychPreview

Phase 4 will replace the mock image URL with real FLUX.1-schnell output.
