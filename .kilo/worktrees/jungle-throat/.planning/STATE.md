# STATE.md — Project Memory & Status

**Last Updated:** 2026-05-30  
**Status:** Phase 5 complete; project is fully ready for deployment & hackathon demonstration!

---

## Current Phase

**Phase 5: Polish, Testing & Deployment** (Hours 14–48) ✅ **COMPLETE**

### What's Done
- [x] Passed active `domain` from frontend `AgentPipeline.tsx` to image synthesis endpoint
- [x] Updated backend `server.ts` fallback routing to return domain-specific mock triptych images
- [x] Pre-generated premium triptych illustrations for `city`, `anatomy`, `defense`, and `water` domains and saved them in `public/mock-images/`
- [x] Overwrote `README.md` to explain art thesis (Joseph Kosuth's "One and Three Chairs" inspiration), pipeline, tech stack, and setup
- [x] Created `PITCH.md` to serve as a presentation guide and Q&A prep sheet for the jury
- [x] Checked compilation, lint rules, and verified production builds

---

## Prior Completed Phases

**Phase 4: Visual Generation & Integration** (Hours 10–14) ✅ **COMPLETE**
- [x] Added `replicate` package dependency in `package.json`
- [x] Integrated Hugging Face Inference API and Replicate SDK with 30-second timeouts in `server.ts`
- [x] Created fallback mechanism using local static asset `public/mock-images/flight-triptych.png`
- [x] Extended `AgentPipeline.tsx` to include a 6th step: "Visual Representation Synthesis"
- [x] Updated `TriptychPreview.tsx` to animate and render generated images
- [x] Updated `TriptychPoster.tsx` to display generated images in a premium gold-accented layout

**Phase 3: Pipeline UI & Orchestration** (Hours 6–10) ✅ **COMPLETE**
- [x] Built core pipeline UI components (`PipelineStep`, `EvolutionTimeline`, `ArtifactCard`, `TriptychPreview`, `CritiquePanel`, `TriptychPoster`)
- [x] Created `StudioPage` orchestrating sequential API chaining and status states
- [x] Added Framer Motion fade-ins and step progress logic

**Phase 2: Type System & API Routes** (Hours 2–6) ✅ **COMPLETE**

**Phase 1: Foundation & Setup** (Hours 0–2) ✅ **COMPLETE**
- [x] CLAUDE.md read and analyzed
- [x] PROJECT.md, REQUIREMENTS.md, ROADMAP.md, config.json created
- [x] Created DomainSelector component with 5 domain buttons
- [x] Refactored landing page, studio page, and App.tsx routing to use domain selection flow
- [x] Verified dev server runs on localhost:3000 and TypeScript compiles clean

## Key Decisions Made

| Decision | Rationale |
|----------|-----------|
| **Solo team** | Confirmed in onboarding; scope adjusted accordingly |
| **Leonardo only (MVP)** | 48 hours; depth over breadth; easier to defend conceptually |
| **5 domains** | Allows jury to see one full pipeline demo; can select Flight for strongest narrative |
| **Free APIs** | Gemini/Groq for LLM, FLUX.1-schnell for images; no paid credits required |
| **Mock fallbacks for all APIs** | Demo safety critical; judge demo cannot fail |
| **Dark, minimal aesthetic** | Exhibitions vibe; hides rushed UI; emphasizes process over polish |
| **48-hour phases** | Tighter than original; Phase 5 compressed to contingency buffer |

---

## Known Risks & Mitigation

| Risk | Status | Mitigation |
|------|--------|-----------|
| API rate limits hit during demo | **Identified** | Pre-generate 3 fallback images; mock JSON for all endpoints |
| FLUX image generation too slow | **Identified** | Set 30-60 sec timeout; fallback to prompt-only display |
| Gemini quota exhausted | **Identified** | Groq API as primary fallback; mock data as second fallback |
| TypeScript compile errors in rush | **Mitigated** | Test routes individually before combining; use strict mode |
| UI feels unfinished | **Mitigated** | Dark background + minimal design aesthetic covers rough edges |
| Time pressure mid-Phase 3 | **Identified** | Phase 5 has 34+ hours buffer; defer polish if needed |

---

## Team Context

- **Solo developer:** You (full-stack responsibility)
- **Working directory:** `c:\Users\duyma\Desktop\SyntheticMaster2`
- **Repository:** Not yet initialized (will do during Phase 1)
- **Deployment target:** Vercel (free tier)
- **Hackathon:** ÜretJAM 2026 (48-hour sprint)

---

## API Keys Required

Before Phase 2, ensure .env.local contains:

```env
# LLM
GEMINI_API_KEY=<your-key>
GROQ_API_KEY=<your-key>

# Image generation
REPLICATE_API_TOKEN=<optional>
HF_TOKEN=<optional>
```

(Add to .gitignore; commit only .env.local.example)

---

## Module Breakdown (From CLAUDE.md)

### lib/types.ts
- `MasterId` (enum: "leonardo")
- `DomainId` (enum: flight|defense|city|anatomy|water)
- `MasterGenome`, `EvolutionMap`, `AIAgeSpeculation`, `ArtifactProposal`, `Critique`
- `FullPipelineResult` (combines all steps)

### lib/prompts.ts
- `buildMasterGenomePrompt(master, domain)`
- `buildEvolutionPrompt(genome)`
- `buildSpeculationPrompt(genome, evolution)`
- `buildArtifactPrompt(genome, evolution, speculation)`
- `buildCritiquePrompt(fullPipeline)`
- `buildVisualPrompt(artifact, domain)`

### lib/providers/llm.ts
- `callLLM(prompt, fallbackData)` — Gemini primary, Groq fallback
- Error handling + mock response generator

### lib/providers/image.ts
- `generateImage(prompt)` — FLUX primary, Replicate fallback
- Timeout logic, mock image fallback

### lib/mock-data.ts
- Full mock responses for all 5 agent endpoints
- Mock image URL

### app/api/agent/\*.ts
- `master-genome/route.ts`
- `evolve/route.ts`
- `speculate/route.ts`
- `artifact/route.ts`
- `critic/route.ts`
- `generate-image/route.ts`

### components/\*.tsx
- `Hero.tsx` — Landing page CTA
- `DomainSelector.tsx` — 5 domain buttons
- `PipelineStep.tsx` — Step output display
- `EvolutionTimeline.tsx` — Era visualization
- `ArtifactCard.tsx` — Artifact display
- `TriptychPreview.tsx` — 3-panel layout
- `CritiquePanel.tsx` — Critique output

---

## Validation Checkpoints

### Phase 1 Checkpoint (Hour 2)
- [ ] Next.js runs locally (`npm run dev`)
- [ ] Landing page displays; CTA routes to /studio
- [ ] /studio page shows domain selector
- [ ] No TypeScript errors
- [ ] Git repo initialized (optional, can do later)

### Phase 2 Checkpoint (Hour 6)
- [ ] All types compile without errors
- [ ] All API routes respond to POST with correct JSON
- [ ] Mock fallback data loads on API error
- [ ] `lib/prompts.ts` all functions compile

### Phase 3 Checkpoint (Hour 10)
- [ ] Domain selector triggers API calls in sequence
- [ ] All 5 steps display on screen
- [ ] Loading states between steps
- [ ] Animations work (fade-in)
- [ ] No infinite loops or hangs

### Phase 4 Checkpoint (Hour 14)
- [ ] FLUX API integration working (or fallback graceful)
- [ ] At least 1 triptych image generated
- [ ] Final artifact screen displays all components
- [ ] Visual quality acceptable (or note that fallback used)

### Phase 5 Checkpoint (Hour 46–48)
- [ ] Live Vercel deployment works
- [ ] End-to-end demo on live URL (not localhost)
- [ ] All API failures handled gracefully
- [ ] README + pitch ready
- [ ] GitHub repo clean

---

## Jury Questions & Answers

**Q: What is this project?**  
A: A system that extracts thinking principles from master artists (Leonardo da Vinci) and traces how those principles evolve across historical eras into the AI age, producing conceptual art artifacts (visual + manifesto + critique).

**Q: Why is this art?**  
A: Because it reveals the *process* of thinking principle evolution, not the product. Like Joseph Kosuth's "One and Three Chairs," we're questioning representation: what is the "real" evolution chain? It's the concept itself, displayed as a system.

**Q: Why Leonardo?**  
A: Because his work spans multiple disciplines (art, engineering, anatomy, mechanics) — perfect for demonstrating cross-disciplinary thinking principles. And his influence is traceable: bird wings → aerodynamics → autonomous flight.

**Q: Why now (AI age)?**  
A: The speculation asks: if a thinking principle has evolved for 600 years, can AI be the next link in that chain? Not "Leonardo returns," but "Leonardo's idea continues."

---

## Next Command

All phases are successfully completed! The project is fully ready for deployment.

```bash
# Start the production environment locally
npm run build
npm run start
```

---

## Notes for Jury

Include in README and pitch:

- This is **not** a chatbot mimicking Leonardo
- This is **not** an AI art generator (prompt → image)
- This **is** a system demonstrating how thinking principles evolve across centuries
- The "artwork" is the full package: visual + manifesto + evolution chain + self-critique
- Jury should read CLAUDE.md section 0–3 for philosophical foundation (10-min read)

---

## Contingency Buffer

Phase 5 has 34+ hours of scheduled time. If Phases 2–4 slip:
- Defer: Advanced UI animations
- Defer: Multiple domain examples (demo 1 fully)
- Defer: Polish/responsive design
- **Keep:** Concept clarity
- **Keep:** All 5 agent steps visible
- **Keep:** Final artifact screen
- **Keep:** Fallback safety

---

## Success Definition (for yourself)

✅ Jury watches demo and understands the thesis (thinking principle evolution)  
✅ No crashes; all API failures gracefully show mock data  
✅ At least 1 high-quality triptych image generated  
✅ Manifesto and critique text are thoughtful, not generic  
✅ You can explain the 5-step pipeline in 2 minutes  

If all 5 are true on demo day, you've succeeded.
