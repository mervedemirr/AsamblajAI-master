# ROADMAP.md — Synthetic Master: Evolution Engine

## Project Timeline: 48-Hour Hackathon

**Goal:** Ship a working conceptual art system demo by end of hackathon.

---

## Phase 1: Foundation & Setup (Hours 0–2)

### Objective
Bootstrap Next.js project, set up project structure, create landing + studio pages with mock UI.

### Tasks

- [ ] `npx create-next-app@latest synthetic-master --typescript --tailwind --eslint --app`
- [ ] Install dependencies: `framer-motion`, `lucide-react`, `zod`
- [ ] Optional: `npx shadcn@latest add button card tabs badge separator textarea`
- [ ] Create `.env.local.example` with API key placeholders
- [ ] Build landing page (Hero.tsx with CTA)
- [ ] Build studio page skeleton (page.tsx under /studio)
- [ ] Create domain selector component (DomainSelector.tsx)
- [ ] Mock pipeline state management (useState for now)
- [ ] Test routing: landing → studio → domain selection

### Success Criteria
- [ ] Next.js dev server runs without errors
- [ ] Landing page displays; CTA routes to /studio
- [ ] /studio page shows domain selector
- [ ] All components render without TypeScript errors

### Owner
You

### Time Estimate
2 hours

---

## Phase 2: Type System & API Routes (Hours 2–6)

### Objective
Define TypeScript types matching CLAUDE.md contracts; create all 5 agent API routes with mock fallbacks.

### Tasks

#### Types (lib/types.ts)
- [ ] Define `MasterId`, `DomainId` types
- [ ] Define `MasterGenome`, `EvolutionStage`, `EvolutionMap` interfaces
- [ ] Define `AIAgeSpeculation`, `ArtifactProposal`, `Critique` interfaces
- [ ] Define `FullPipelineResult` combining all steps

#### Prompts (lib/prompts.ts)
- [ ] Implement `buildMasterGenomePrompt(master, domain)`
- [ ] Implement `buildEvolutionPrompt(genome)`
- [ ] Implement `buildSpeculationPrompt(genome, evolution)`
- [ ] Implement `buildArtifactPrompt(genome, evolution, speculation)`
- [ ] Implement `buildCritiquePrompt(fullPipeline)`
- [ ] Implement `buildVisualPrompt(artifact, domain)`

#### LLM Provider (lib/providers/llm.ts)
- [ ] Create abstraction for Gemini API (primary)
- [ ] Fallback to Groq API
- [ ] Error handling + retry logic
- [ ] Mock response generator for fallback

#### API Routes
- [ ] `app/api/agent/master-genome/route.ts` — POST endpoint
- [ ] `app/api/agent/evolve/route.ts` — POST endpoint
- [ ] `app/api/agent/speculate/route.ts` — POST endpoint
- [ ] `app/api/agent/artifact/route.ts` — POST endpoint
- [ ] `app/api/agent/critic/route.ts` — POST endpoint
- [ ] `app/api/agent/generate-image/route.ts` — POST endpoint (FLUX integration)

#### Mock Data (lib/mock-data.ts)
- [ ] Create full mock response for each endpoint
- [ ] Ensure mock data matches real API schema

### Success Criteria
- [ ] All TypeScript compiles without errors
- [ ] Each API route responds with correct JSON shape
- [ ] Mock fallback data loads when API fails
- [ ] All endpoints tested manually in Postman/curl

### Owner
You

### Time Estimate
4 hours

---

## Phase 3: Pipeline UI & Orchestration (Hours 6–10)

### Objective
Build UI components to display each agent step; wire up client-side pipeline orchestration.

### Tasks

#### Components
- [x] `PipelineStep.tsx` — Display single step output (JSON + readable)
- [x] `EvolutionTimeline.tsx` — Visualize 3-4 historical eras
- [x] `ArtifactCard.tsx` — Display artifact title + manifesto
- [x] `TriptychPreview.tsx` — Show 3-panel layout placeholder (before image)
- [x] `CritiquePanel.tsx` — Display critique output

#### Studio Page Logic
- [x] Domain selection state
- [x] Sequential API calls (master-genome → evolve → speculate → artifact → critic)
- [x] Error handling + fallback to mock data
- [x] Loading states between steps
- [x] Display each step output before moving to next

#### Animations & UX
- [x] Fade-in animations for each step (framer-motion)
- [x] Progress indicator (1/5 → 5/5)
- [x] Smooth scroll to new content
- [x] Clear visual hierarchy (dark background, minimal aesthetic)

### Success Criteria
- [x] Domain selector triggers pipeline
- [x] All 5 steps execute and display sequentially
- [x] Each step shows JSON or readable summary
- [x] UI handles API failures gracefully (shows mock data)
- [x] Studio page feels like an "exhibition" (dark, contemplative aesthetic)

### Owner
You

### Time Estimate
4 hours

---

## Phase 4: Visual Generation & Integration (Hours 10–14)

### Objective
Integrate image generation API; handle FLUX prompts; build final artifact screen.

### Tasks

#### Image Provider (lib/providers/image.ts)
- [x] Implement Hugging Face FLUX.1-schnell integration
- [x] Fallback to Replicate if available
- [x] Error handling + timeout (prevent 10m+ hangs)
- [x] Return image URL or mock URL on failure

#### Image Generation Route
- [x] `generate-image` API accepts visual_prompt
- [x] Calls FLUX API
- [x] Returns image_url or mock_image_url
- [x] Completes within reasonable time (or returns mock)

#### Final Artifact Screen (Final Results Page)
- [x] Display triptych image (responsive, high-quality)
- [x] Show manifesto below image
- [x] Display evolution timeline (3 eras with principle shifts)
- [x] Show critique summary
- [x] Bold final philosophical question at bottom

#### UI Polish
- [x] Responsive layout (desktop-first, mobile acceptable)
- [x] Typography hierarchy (manifesto > critique > era labels)
- [x] Color scheme: sepia (past) → blueprint blue (industrial) → synthetic green (AI)
- [x] "Share" or "Export" button (optional, low priority)

### Success Criteria
- [x] At least 1 triptych image successfully generated
- [x] If generation fails, mock image + prompt displayed
- [x] Final artifact screen displays all components (image, manifesto, evolution, critique, question)
- [x] Screen is print-ready / jury-demo-ready

### Owner
You

### Time Estimate
4 hours

---

## Phase 5: Polish, Testing & Deployment (Hours 14–48)

### Objective
Pre-generate fallback visuals, test end-to-end, deploy to Vercel, prepare presentation.

### Tasks

#### Fallback Visuals (Pre-Generation)
- [ ] Generate 3 high-quality example outputs:
  - `Flight` domain artifact
  - `City` domain artifact
  - `Anatomy` domain artifact
- [ ] Store as images in `/public`
- [ ] Use as fallback if generation fails in demo

#### Testing
- [ ] Manual end-to-end test (landing → domain → 5 steps → final artifact)
- [ ] Verify all API routes respond with correct JSON
- [ ] Test API failure scenarios (mock fallbacks working)
- [ ] Browser console: no errors
- [ ] Responsive design on tablet (if time permits)

#### Deployment
- [ ] Push code to GitHub
- [ ] Deploy to Vercel
- [ ] Test live deployment (not just localhost)
- [ ] Verify API keys loaded from environment

#### Documentation & Presentation
- [ ] Write README.md with project context + instructions
- [ ] Create 1-page pitch summary (why this is art, not AI generator)
- [ ] Screenshot 3 final artifacts
- [ ] Prepare 2-3 minute pitch talking points
- [ ] Backup plan if live demo fails (pre-recorded video of Flow?)

#### Code Cleanup (if time)
- [ ] Remove console.logs
- [ ] Verify TypeScript strict mode
- [ ] Ensure no hardcoded secrets
- [ ] Git history clean (atomic commits)

### Success Criteria
- [ ] Live demo at Vercel URL works end-to-end
- [ ] All API failures show graceful mock data
- [ ] README explains the concept clearly
- [ ] Pitch can be delivered in 2–3 minutes
- [ ] GitHub repo is clean and documentable

### Owner
You

### Time Estimate
Balance across remaining 34 hours (can extend Phase 4 if image generation is slow, compress Phase 5 testing if needed)

---

## Contingency Branches

### If Image Generation Fails Repeatedly
- Use pre-generated mock images in `/public`
- Display mock image + artifact visual_prompt on screen
- System still demonstrates full pipeline (just not generative)
- Jury still sees the concept (visual is secondary to narrative)

### If Gemini API quota exhausted
- Switch to Groq as primary (already in code)
- If Groq also fails, use mock JSON fallback
- Demo continues with mock data

### If 48 hours is tight
- **Defer:** Multiple masters (cut to Leonardo only)
- **Defer:** Advanced animations (simple fade-in OK)
- **Keep:** Landing page clarity
- **Keep:** Pipeline narrative (5 steps visible)
- **Keep:** Final artifact screen
- **Keep:** Fallback safety (no broken demo)

---

## Validation Checkpoints

| Checkpoint | Go/No-Go | Time |
|-----------|----------|------|
| **Phase 1 done:** Landing + studio pages render | ✓ | Hour 2 |
| **Phase 2 done:** All API routes return JSON | ✓ | Hour 6 |
| **Phase 3 done:** Pipeline UI orchestrates 5 steps | ✓ | Hour 10 |
| **Phase 4 done:** 1 image generated successfully | ✓ | Hour 14 |
| **Phase 5 done:** Live demo on Vercel, fallbacks test OK | ✓ | Hour 46–48 |

If any checkpoint fails, pivot to fallback (mock data) immediately; don't spend time debugging.

---

## Success Metrics (Jury-Facing)

At the end of 48 hours, your demo should answer:

1. **"What is this project?"**
   - Jury reads landing page → understands it analyzes thinking principles
   
2. **"Why is this art?"**
   - Jury sees the 5-step pipeline → understands it's about process, not product
   - Jury reads manifesto + critique → sees conceptual rigor

3. **"Does it work?"**
   - Jury selects domain → watches 5 agent steps complete → sees final artifact
   - No broken screens; all fallbacks engage gracefully

4. **"Why Leonardo? Why now?"**
   - Jury reads CLAUDE.md or pitch → understands cross-disciplinary thinking
   - Jury sees evolution chain (Renaissance → Industrial → AI) makes sense

If demo answers these 4 questions, you've succeeded.
