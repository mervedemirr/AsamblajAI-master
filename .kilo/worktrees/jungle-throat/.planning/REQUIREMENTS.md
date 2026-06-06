# REQUIREMENTS.md — Synthetic Master: Evolution Engine

## Functional Requirements

### Feature 1: Landing Page
- **What:** Single-page entry point with project title, subtitle, CTA
- **Why:** Jury/users need to understand the concept before entering studio
- **Acceptance:** Page loads, CTA routes to /studio

**Title:** Synthetic Master: Evolution Engine  
**Subtitle:** Geçmiş ustaların düşünce prensipleri AI çağında nasıl bir sanata dönüşür?  
**CTA Button:** Deneyi Başlat (Start Experiment)

### Feature 2: Domain Selector
- **What:** User selects one domain (Flight, Defense, City, Anatomy, Water)
- **Why:** Constrains the demo scope; different domains showcase different evolution chains
- **Acceptance:** Selection persists; clicking a domain triggers pipeline start

**Options:**
- 🛸 Flight (ornitopter → airplane → autonomous drone swarm)
- ⚔️ Defense (military engineering logic)
- 🏛️ City (urban planning as body anatomy)
- 🧬 Anatomy (body measurement → data representation)
- 💧 Water (fluid mechanics → flow systems)

### Feature 3: Master Genome Agent
- **What:** API route that extracts Leonardo's thinking principles for the chosen domain
- **Why:** Foundation of entire system; demonstrates the "principle extraction" thesis
- **Acceptance:** Returns JSON with core_principles, historical_seed, original_question

**Input:** { master: "leonardo", domain: "flight" }  
**Output:**
```json
{
  "master": "Leonardo da Vinci",
  "domain": "flight",
  "core_principles": ["biomimicry", "observation to mechanical principle", ...],
  "historical_seed": "Leonardo's ornithopter and bird-wing studies",
  "original_question": "Can human translate nature's movement into machine?"
}
```

### Feature 4: Historical Evolution Agent
- **What:** Traces how the principle evolved through industrial → modern era
- **Why:** Shows the "evolution chain" — not Leonardo copying, but principle evolving
- **Acceptance:** Returns 3-4 evolution stages (Renaissance → 18-19c → 20c → 21c)

**Output Example:**
```json
{
  "industrial_evolution": [
    { "era": "18-19c", "form": "balloon, glider", "principle_shift": "dream to experimental engineering" },
    { "era": "20c", "form": "motorized airplane, mass aviation", "principle_shift": "individual invention to industrial system" },
    { "era": "21c", "form": "drone, autonomous flight, swarm", "principle_shift": "mechanical control to algorithmic decision" }
  ],
  "evolution_summary": "Flight evolved from nature-mimicking dream to decision-making autonomous systems."
}
```

### Feature 5: AI Age Speculation Agent
- **What:** Proposes what the principle becomes in AI age (speculative art object, not product)
- **Why:** Positions the artifact as "what-if" conceptual art, not technology prediction
- **Acceptance:** Returns a speculative art concept with title, description, conceptual question

**Output Example:**
```json
{
  "ai_age_artifact": {
    "title": "The Fourth Wing",
    "type": "conceptual industrial art object",
    "description": "Biomimetic, autonomous, swarm-intelligent speculative aerial organism",
    "why_it_is_ai_age": "Object designed not just as form but as decision-making behavior",
    "conceptual_question": "When flight becomes decision-making, is the machine still invention or new species?"
  }
}
```

### Feature 6: Artifact Agent
- **What:** Generates the full artifact package (title, manifesto, visual language, image prompt)
- **Why:** Produces the "artwork" — not just form, but narrative + visual language
- **Acceptance:** Returns artifact_title, manifesto (2-3 sentences), visual_language (layout + panel descriptions), visual_prompt

**Output Example:**
```json
{
  "artifact_title": "The Fourth Wing",
  "manifesto": "Human learned flight from birds. Industry standardized the wing. AI transformed flight into decision behavior. The fourth wing no longer belongs to body, but to thinking system.",
  "visual_language": {
    "layout": "three-panel triptych",
    "past_panel": "Leonardo sketchbook, sepia ink, anatomical wing studies",
    "industrial_panel": "blueprint aircraft engineering diagram",
    "ai_panel": "autonomous biomimetic drone swarm, neural topology, adaptive wings",
    "color_logic": "sepia → blueprint blue → luminous synthetic green",
    "composition_logic": "left-to-right historical evolution"
  },
  "visual_prompt": "A triptych conceptual industrial art poster showing evolution of flight from Renaissance to AI age..."
}
```

### Feature 7: Visual Generation
- **What:** Calls image API (FLUX.1-schnell) with artifact's visual_prompt
- **Why:** Produces the final visual artifact the jury sees
- **Acceptance:** Returns image_url; if API fails, displays mock image + prompt

**API Choice:** Hugging Face FLUX.1-schnell (free) or Replicate with free credits

### Feature 8: Critic Agent
- **What:** Self-critiques the generated artifact
- **Why:** Demonstrates critical rigor; addresses jury concern: "Why is this art?"
- **Acceptance:** Returns JSON with is_it_new, risk, strength, final_question

**Output Example:**
```json
{
  "is_it_new": "Not entirely new; speculative extension of historical thinking chain",
  "risk": "AI risks reducing Leonardo's principle to hollow simulation",
  "strength": "Artifact makes principle evolution visible; shows thinking != product",
  "final_question": "When a thinking system is carried by machine, does it still belong to human?"
}
```

### Feature 9: Pipeline UI / Results Display
- **What:** Shows each agent step with JSON/readable output; animates progression
- **Why:** User sees the "thinking process," not just final image
- **Acceptance:** 
  - Left sidebar: 5-step pipeline (Master Genome → Evolution → Speculation → Artifact → Critique)
  - Right panel: Expandable JSON + readable summary for current step
  - Smooth transitions between steps

### Feature 10: Final Artifact Screen
- **What:** Full-screen display of: triptych image + manifesto + evolution timeline + critique + final question
- **Why:** Jury sees the complete "artwork" as one coherent piece
- **Acceptance:** 
  - Large triptych image (responsive)
  - Manifesto text below
  - Evolution timeline (3 eras)
  - Critique summary
  - Final philosophical question

---

## Non-Functional Requirements

### Performance
- **Landing → Studio:** <2s load
- **Domain selection → First agent response:** <5s
- **Each agent step:** <10s (with API latency)
- **Full pipeline:** <60s end-to-end

### Reliability
- **API Failure Fallback:** All 5 agent endpoints have mock JSON fallbacks
- **Image Generation Failure:** Display mock image + prompt if FLUX fails
- **Demo Safety:** Final artifact screen ALWAYS displays something (no blank screens)

### Accessibility
- **Dark theme** exhibition aesthetic (matches conceptual art gallery vibe)
- **Clear typography** (Turkish + English text)
- **Responsive design** (desktop primary, tablet acceptable)
- **No required interactions** beyond click (no drag, keyboard-heavy UI)

### Code Quality
- **TypeScript strict mode** for all routes
- **Types in lib/types.ts** match CLAUDE.md schemas exactly
- **Prompts in lib/prompts.ts** follow system prompt guidelines from CLAUDE.md
- **Mock data in lib/mock-data.ts** matches real API response shape
- **Comments:** Only where WHY is non-obvious; no docstrings for obvious code

### Deployment
- **Vercel deployment** working before demo
- **Environment variables** in .env.local.example (API keys for Gemini, Groq, HF, Replicate)
- **No hardcoded secrets** in repo

---

## Constraints & Decisions

| Constraint | Decision |
|-----------|----------|
| **48-hour timeline** | Focus on 1 master (Leonardo) + 5 domains; no multi-master expansion |
| **Solo team** | Pre-plan all feature boundaries; test routes individually |
| **No database** | localStorage for session state; fallback to JSON in code if needed |
| **Free API tier** | Gemini/Groq for LLM; FLUX.1-schnell for images; pre-generate 3 fallback visuals |
| **Jury demo setting** | 100% fallback safety; all APIs must have mock data |
| **Exhibition aesthetic** | Dark background, minimal UI, technical blueprint / sepia tone imagery |

---

## Out-of-Scope (Explicitly)

❌ User authentication  
❌ Persistent history / database  
❌ Admin panel  
❌ Search / filtering  
❌ Social features  
❌ Real RAG document retrieval  
❌ Multiple masters (Leonardo only for MVP)  
❌ Advanced caching / optimization  

---

## Acceptance Criteria Summary

### Definition of Done (Per Feature)

✅ Feature implemented in code  
✅ Matches API contract in CLAUDE.md section 13  
✅ Has mock fallback data  
✅ TypeScript compiles without warnings  
✅ UI integrates with previous step  
✅ Tested in browser (at least happy path)  

### Definition of Demo-Ready (Final)

✅ Landing page loads  
✅ Domain selector works  
✅ All 5 agent steps execute  
✅ Final artifact displays (image + manifesto + critique)  
✅ No console errors  
✅ No API calls fail permanently (fallback data shown)  
✅ Jury can follow the "thinking principle → evolution → AI speculation" narrative  

---

## Dependency Map

```
Landing Page
  ↓
Studio Page
  ├─ Domain Selector
  │   ↓
  │   Master Genome Agent API
  │   ↓
  │   Historical Evolution Agent API
  │   ↓
  │   AI Age Speculation Agent API
  │   ↓
  │   Artifact Agent API
  │     ├─ Visual Generation (FLUX API)
  │     └─ Critic Agent API
  │       ↓
  │       Final Artifact Screen
  │         (all outputs combined)
```

Each step must complete before the next begins. If any step fails, show mock data and continue.
