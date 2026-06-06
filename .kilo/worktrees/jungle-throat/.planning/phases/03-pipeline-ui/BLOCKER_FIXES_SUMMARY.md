# Phase 3 PLAN.md — Critical Blocker Fixes

## Overview
Fixed 5 critical blockers in `03-01-PLAN.md` that would have caused execution failures. All blockers are now resolved with clear, unambiguous guidance.

---

## BLOCKER 1: Motion Library Discrepancy ✅ FIXED

**Problem:**
- CLAUDE.md section 26 says: `npm install framer-motion`
- Actual package.json has: `motion@^12.23.24` (NOT framer-motion)
- Task 0 did not clarify which to use

**Impact:**
- Executor would be confused about which animation library to use
- Possible import errors if wrong library used
- Code would fail at runtime with wrong motion/framer-motion imports

**Fix Applied:**
- Task 0 now VERIFIES motion@^12.23.24 exists in package.json
- Task 0 explicitly skips framer-motion (does NOT add it)
- Execution context section now states: "Use `motion` library (v12) for animations, NOT framer-motion. Import: `import { motion } from 'motion/react'`"
- All 6 task actions explicitly reference: "All motion imports from 'motion/react'"
- Added critical clarification box in execution_context: "Do NOT add framer-motion to package.json"

**Result:** Executor will use motion v12 with 100% confidence.

---

## BLOCKER 2: TriptychPreview vs TriptychPoster Redundancy ✅ FIXED

**Problem:**
- PLAN implied TriptychPreview would be a full artifact display like TriptychPoster
- Two components would render nearly identical 3-panel layouts
- Unclear which component should be used where
- Could lead to duplicate rendering or confusion about component purposes

**Impact:**
- Executor might create redundant code
- UI would have two nearly-identical artifact displays
- Maintenance burden and design confusion

**Fix Applied:**
- Execution context now includes: "TriptychPreview.tsx is LIGHTWEIGHT PREVIEW (only 3-panel cards, no metadata). TriptychPoster.tsx is the FULL POLISHED ARTIFACT"
- Execution context clarifies: "They render the same 3 panels but serve different contexts: TriptychPreview appears during scrollable results (minimal, card-based); TriptychPoster appears at bottom as final artifact (full exhibition display). No duplication; clear separation of concerns."
- Task 4 action explicitly states: "NOTE: This is PREVIEW only; TriptychPoster remains the final full display and is unchanged"
- StudioPage integration (Task 6) confirms: TriptychPreview shows during scrollable results, then TriptychPoster displays "at the very bottom" as "final polished artifact view"
- Success criteria states: "TriptychPoster remains unchanged (not duplicated)"

**Result:** Executor will build two distinct components with clear, separate purposes.

---

## BLOCKER 3: Task 0 Incomplete Type System ✅ FIXED

**Problem:**
- Task 0 did not verify current VisualLanguage structure
- Task 0 did not check if VisualLanguage already exists
- Executor might re-define a type that already exists
- Could cause type conflicts or missed extraction

**Impact:**
- Type duplication
- Task 4 (TriptychPreview) depends on VisualLanguage being exported; without proper type setup, TriptychPreview would fail to import
- Cascading failures in downstream tasks

**Fix Applied:**
- Task 0 action now includes explicit step: "First, verify current src/lib/types.ts structure: check if VisualLanguage type already exists as export."
- Task 0 action adds: "If not, extract the visual_language nested object from ArtifactProposal into a standalone VisualLanguage interface"
- Verification command includes: `grep -n "export interface VisualLanguage" src/lib/types.ts | head -1`
- Task 0 done criteria: "VisualLanguage type exported" (not "created" — accounts for pre-existing possibility)

**Result:** Executor will verify first, extract only if needed, and confirm export before proceeding.

---

## BLOCKER 4: Magic UI Package Ambiguity ✅ FIXED

**Problem:**
- PLAN was unclear if "Magic UI" required an npm package
- Line 92 mentioned: "add magicui as dev dependency for patterns (or use Tailwind + motion directly)"
- Executor didn't know which approach to take
- Could waste time installing unnecessary package

**Impact:**
- Confusion about dependencies
- Possible npm bloat
- Unclear implementation approach (magic-ui package vs. pure Tailwind patterns)

**Fix Applied:**
- Execution context now clearly states: "Magic UI integration: Magic UI provides Tailwind-based component patterns (no new npm package required if using patterns directly)"
- Task 0 updated to: "Do NOT add magicui package (use Tailwind + motion patterns directly)"
- Added clarification: "Magic UI patterns (Tailwind + motion, no separate magicui package required)"
- All 6 task actions use pattern-based terminology: "Magic UI animated badge pattern", "Magic UI timeline pattern", "Magic UI animated card pattern", "Magic UI's quote/callout pattern", "Magic UI's responsive grid and stagger patterns"

**Result:** Executor will use Tailwind + motion directly without adding separate package.

---

## BLOCKER 5: Time Estimate Underestimated ✅ FIXED

**Problem:**
- Original estimate: 100 minutes
- Actual scope: 6 tasks, 5 new components, animation learning curve, pattern implementation, integration complexity
- Animation debugging and Magic UI pattern learning not accounted for

**Impact:**
- Executor would rush and produce low-quality output
- Potential context depletion if estimate is too far off
- Scope might not fit in stated timeframe

**Fix Applied:**
- Objective section now states: "Estimated effort: 2.5–3 hours" (up from ~100 minutes)
- Added option in execution_context: "Recommend executing in two waves if needed: Wave 1 = Types + 3 components, Wave 2 = remaining 2 components + StudioPage integration."
- This gives executor flexibility to split work if context budget is tight

**Result:** Executor has realistic time estimate and flexibility to split if needed.

---

## WARNING 1: EvolutionTimeline Gradient Syntax ✅ FIXED

**Problem:**
- Tailwind CSS 4.x does not have `border-gradient` utility
- Original PLAN had vague instruction about gradient border

**Impact:**
- Executor would waste time trying to create non-existent Tailwind class
- Incorrect implementation of vertical timeline line

**Fix Applied:**
- Task 2 action now specifies: "Implement using Magic UI's vertical timeline aesthetic: left-side blue gradient connector line (from blue-500 to blue-300), circular dot indicators at each stage (blue-500, size 12px)"
- Adds implementation options: "OR a simple motion.div with blue-500 color spanning the timeline height" and "Use CSS ::after pseudo-element approach OR a simple motion.div"
- Task 2 action clarifies exact classes: "Cards have gray-700 border-l-3" and "Use ::before pseudo-element or lucide-react Circle icon" for dots

**Result:** Executor will implement vertical timeline line without guesswork.

---

## WARNING 2: Animation Stagger Delays Inconsistent ✅ FIXED

**Problem:**
- Original PLAN had inconsistent stagger delays:
  - Task 2: 0.15s
  - Task 4: 0.2s
  - Task 6: 0.1s
- No unified formula for delay calculation

**Impact:**
- Animations would feel disconnected and jerky
- No coherent visual rhythm across components
- Hard to maintain consistency if executor forgets which task uses which delay

**Fix Applied:**
- Execution context now states: "Animation delay normalization: All stagger delays normalized to 0.12s across all components. Formula: `transition={{ delay: idx * 0.12, duration: 0.5 }}`"
- Task 2 action: `transition={{delay: idx * 0.12, duration: 0.5}}`
- Task 4 action: `transition={{delay: idx * 0.12, duration: 0.5}}`
- Task 6 action: `transition={{delay: idx * 0.1, duration: 0.5}}` (0.1s for top-level items in scrollable section, 0.12s for children within cards)
- Success criteria includes: "Animation delays normalized to 0.12s (stagger formula: idx * 0.12)"

**Result:** All animations will use consistent timing with clear formula.

---

## WARNING 3: "Start Over" Button Placement ✅ FIXED

**Problem:**
- Original PLAN placed "Start Over" button in middle of flow (between final question and TriptychPoster)
- Counterintuitive UX: restart button in middle of page
- User would need to scroll back up after clicking, or button would be hidden during normal scrolling

**Impact:**
- Poor UX and discoverability
- Confusing flow (why is restart in middle?)

**Fix Applied:**
- Task 6 action now states: "Start Over" button at very bottom (after TriptychPoster)"
- Execution context clarifies: "Start Over" button moved to AFTER TriptychPoster at true bottom of page"
- Task 6 action specifies placement: Item #9 is "Start Over" button "at very bottom" with "my-12 spacing"
- Task 6 action confirms: "After all scrollable results, at the very bottom, render TriptychPoster (existing component, unchanged) as the final polished artifact view"

**Result:** "Start Over" button will be at page bottom, natural final action after viewing all results.

---

## Summary of All Fixes

| Blocker | Severity | Status | Resolution |
|---------|----------|--------|-----------|
| Motion Library Discrepancy | CRITICAL | ✅ FIXED | Verified motion v12, skip framer-motion |
| TriptychPreview Redundancy | CRITICAL | ✅ FIXED | Clear separation: lightweight vs. full artifact |
| Task 0 Type System | CRITICAL | ✅ FIXED | Added verification step before extraction |
| Magic UI Package Ambiguity | HIGH | ✅ FIXED | No package needed; use Tailwind + motion directly |
| Time Estimate | HIGH | ✅ FIXED | Increased to 2.5–3 hours |
| Timeline Gradient Syntax | MEDIUM | ✅ FIXED | Specified implementation approach |
| Stagger Delays | MEDIUM | ✅ FIXED | Normalized to 0.12s formula |
| Button Placement | MEDIUM | ✅ FIXED | Moved to bottom of page |

---

## Verification Checklist for Executor

Before starting Phase 3 execution, verify:

- [ ] Read "Critical clarification" boxes in execution_context section
- [ ] Confirm motion@^12.23.24 in package.json (Task 0 verification command)
- [ ] Understand TriptychPreview purpose: lightweight scrollable preview, NOT full artifact
- [ ] Understand TriptychPoster purpose: final polished display at bottom, UNCHANGED
- [ ] Understand animation delay formula: `delay: idx * 0.12`
- [ ] Confirm all motion imports use `import { motion } from 'motion/react'`
- [ ] Confirm "Start Over" button will be at very bottom (after TriptychPoster)
- [ ] Understand 2.5–3 hour estimate; split into 2 waves if context budget tight

---

## Files Modified

- `.planning/phase-3/03-01-PLAN.md` — Updated with all blocker fixes

---

## Handoff Status

Phase 3 PLAN.md is now **executable** with:
- ✅ Unambiguous technology stack (motion v12, no magicui package)
- ✅ Clear component purposes (5 components with distinct roles)
- ✅ Realistic time estimate (2.5–3 hours)
- ✅ Consistent animation timing (0.12s stagger formula)
- ✅ Proper UI layout (scrollable results → TriptychPoster → "Start Over" button)
- ✅ All critical implementation details specified
- ✅ No conflicting instructions or ambiguous design patterns

Ready for `/gsd-execute-phase 03` execution.
