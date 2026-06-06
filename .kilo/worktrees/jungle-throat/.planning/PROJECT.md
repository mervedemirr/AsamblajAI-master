# PROJECT.md — Synthetic Master: Evolution Engine

## Project Overview

**Synthetic Master: Evolution Engine** is a hackathon submission (ÜretJAM 2026) that demonstrates a conceptual art system analyzing how master artists' thinking principles evolve across historical eras and into the AI age.

**NOT an AI art generator.** This is an experimental art production system that:
1. Extracts thinking principles from past masters (starting with Leonardo da Vinci)
2. Traces their historical evolution through industrial/modern periods
3. Speculates on their transformation in the AI age
4. Generates conceptual art artifacts (visual + manifesto + critique)

### Project Goals

| Goal | Success Criterion |
|------|------------------|
| **Conceptual Clarity** | System articulates the thinking principle → historical evolution → AI speculation chain convincingly |
| **End-to-End Pipeline** | All 5 agent steps execute and produce JSON outputs users can follow |
| **Visual Output** | At least one triptych artwork generated showing past/industrial/AI panels |
| **Jury Impact** | Demo answers: "Why is this art?" through process, not just prompt→image |

---

## Key Constraints

- **Timeframe:** 48-hour hackathon sprint
- **Team:** Solo (you only)
- **Stack:** Minimal — Next.js 14 + Tailwind + free LLM/image APIs (Gemini/FLUX)
- **Must Not:** Use auth, database, admin panels, Redis, Sentry, Clerk
- **Must Have:** Demo safety (mock fallbacks for all API failures)

---

## Scope Definition

### In Scope (MVP)

✅ Landing page + Studio UI  
✅ Leonardo da Vinci + 5 domains (Flight/Defense/City/Anatomy/Water)  
✅ 5-step agent pipeline (Master Genome → Evolution → Speculation → Artifact → Critique)  
✅ JSON outputs displayed to user  
✅ Triptych visual generation (past/industrial/AI panels)  
✅ Manifesto + Critique text  
✅ Demo fallbacks for API failures  

### Out of Scope

❌ Authentication / user accounts  
❌ Database / history storage  
❌ Multiple masters (only Leonardo MVP)  
❌ Real RAG/research integration  
❌ Admin panels  
❌ Advanced caching/optimization  

---

## Success Metrics for Hackathon

| Metric | Target | Why |
|--------|--------|-----|
| **Conceptual Question Clarity** | Jury can articulate the "thinking evolution" thesis | Project must explain itself |
| **Visual Artifact** | At least 1 high-quality triptych generated | Proof of full pipeline |
| **User Flow Completion** | Domain selector → 5 steps → final artifact | Demo cannot freeze/break |
| **Manifesto Quality** | 2-3 sentences that capture the era evolution | Not generic AI art speak |
| **Fallback Safety** | Demo works even if APIs fail (mock data) | Jury demo must not crash |

---

## Inspiration & References

- **Joseph Kosuth** — "One and Three Chairs" (representation theory)
- **Conceptual Art Lineage** — Art as idea, not object
- **Leonardo da Vinci** — Cross-disciplinary thinking (art + science + engineering)
- **Historical Evolution** — How one principle transforms across eras

---

## Deliverables

### By End of Hackathon

1. **Live demo link** (deployed on Vercel)
2. **GitHub repo** with clean code structure
3. **3 example outputs** (Flight, City, Anatomy domains pre-generated)
4. **Pitch deck / presentation** explaining the concept
5. **README** with instructions and context

---

## Stakeholders & Roles

**You (Solo):** Full-stack → frontend, backend API routes, LLM integration, visual generation, deployment

---

## Known Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| API rate limits exhaust during demo | Mock fallback data for all endpoints |
| FLUX image generation is slow/fails | Pre-generate 3 example visuals; fallback to prompt-only display |
| Gemini/Groq API quota hit | Have Groq as primary, Gemini as backup |
| TypeScript compilation errors | Test routes individually before demo |
| UI feels rushed or unpolished | Focus on dark, minimalist exhibition aesthetic (hides rough edges) |

---

## Project Philosophy (from CLAUDE.md)

> "Biz geçmiş ustaları yeniden diriltmiyoruz. Onların düşünce prensiplerini analiz ederek AI çağında bu mirasın nasıl yeni bir sanat/tasarım formuna dönüşebileceğini araştırıyoruz."

Translation: We don't resurrect past masters. We analyze their thinking principles to research how their legacy transforms into new art/design in the AI age.

This is **not** a chatbot that imitates Leonardo. It's a system that traces how *one thinking principle* (e.g., biomimicry) evolves from sketches → industrial engineering → autonomous AI systems.
