# 🚀 Synthetic Master: Evolution Engine
### ÜretJAM 2026 — Speculative Conceptual & Industrial Art Engine

[![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Vite%20%7C%20Express%20%7C%20Tailwind-blueviolet?style=for-the-badge)](https://github.com/yusaduymaz/SyntheticMaster2)
[![AI Agents](https://img.shields.io/badge/Agents-8--Step%20Multi--Agent-gold?style=for-the-badge)](#-the-8-step-multi-agent-pipeline)
[![Failover Safety](https://img.shields.io/badge/Failover-Bulletproof%20%26%20Zero--Downtime-success?style=for-the-badge)](#-demo-safety--failover-architecture)

**Synthetic Master: Evolution Engine** is an experimental conceptual-industrial art production system built in 48 hours for the **ÜretJAM 2026 Hackathon**. Rather than simply acting as an "AI image generator" or replicating styles, it isolates the core thinking DNA (Genome) of historical master artists (such as Leonardo da Vinci, Mimar Sinan, and Matrakçı Nasuh) and projects its evolution through the Industrial Age into the AI Era, creating speculative conceptual-industrial artworks.

---

## 🎨 Conceptual & Art Thesis

This project draws inspiration from **Joseph Kosuth’s seminal 1965 work *"One and Three Chairs" (Bir ve Üç Sandalye)***. Kosuth famously asked: *Where does the "real" chair reside? In the physical object, the photographic representation, or the dictionary definition?*

We ask a similar question about the master artist's thoughts:
* **Phase 01: Biological Seed (Past):** The master’s original historical sketches (e.g., Leonardo's bird wing observations).
* **Phase 02: Industrial Blueprint (Industrial Era):** The translation of the principle into physical, standardized engineering (e.g., aerodynamic gliders, aircraft).
* **Phase 03: Today's Resonance (Present):** The contemporary manifestation of the principle in modern production.
* **The Masterpiece (Future Speculation):** The adaptive, decision-making manifestation of the principle in the AI Era (e.g., autonomous bio-inspired aerial swarm networks).

The final "artwork" is not just the AI-generated image, but the **entire process board**: the historical evolution, the manifesto, the self-critique, and the concluding terminal inquiry.

---

## ⚙️ The 8-Step Multi-Agent Pipeline

The stüdyo runs a sequence of 8 distinct autonomous agent operations to map the journey of the thinking principle:

```
[MASTER SELECT] ➔ [DOMAIN SELECT] ➔ [THEME SELECT]
       │
       ▼
 1. Genome Extraction (Extract master's core design DNA)
       │
       ▼
 2. Historical Evolution (Map principle into the Industrial Age)
       │
       ▼
 3. AI Age Speculation (Model behavior as a learning algorithm)
       │
       ▼
 4. Artifact Concept (Synthesize speculative title & manifesto)
       │
       ▼
 5. Self Critique & Synthesis (Analyze remix risks & novelty)
       │
       ▼
 6. Masterpiece Synthesis (Coalesce fields into a single concept)
       │
       ▼
 7. Prompt Optimization (Deconstruct concept into FLUX layers)
       │
       ▼
 8. Storytelling (Formulate deep localized narratives & questions)
       │
       ▼
 [MASTERPIECE RENDERING] (Compile optimized prompt into FLUX)
```

1. **Master Genome Extraction (`master-genome.agent.ts`):** Isolates the master's thinking DNA (e.g., biomimicry, structural anatomy) based on the chosen domain.
2. **Historical Evolution Mapping (`evolution.agent.ts`):** Traces how the principle shifted across 18th-20th century industrial technologies.
3. **AI Age Speculation (`speculation.agent.ts`):** Asks how the principle behaves when it becomes a thinking, learning algorithm rather than a mechanical tool.
4. **Artifact Proposal (`artifact.agent.ts`):** Proposes a specific conceptual-industrial artifact title, manifesto, and visual guidelines.
5. **Self Critique (`critic.agent.ts`):** Evaluates the proposed artifact against conceptual remixing, hype language, and representation risks.
6. **Masterpiece Synthesis (`masterpiece.agent.ts`):** Concocts a unified conceptual core, combining the artist's medium and visual DNA into a singular artwork concept.
7. **Prompt Optimization (`prompt-optimizer.agent.ts`):** Enriches the masterpiece prompt into a professional, multi-layered English prompt for FLUX.1.
8. **Storytelling Layer (`storytelling.agent.ts`):** Generates a deep, narrative layer in Turkish (closing questions, artwork genesis, and evolution story).

---

## 🛠️ Technology Stack

* **Frontend:**
  * React (v19) + Vite
  * Tailwind CSS (v4) for style configuration
  * Vanilla HSL variables for a sleek, dark-museum exhibition aesthetic
  * Framer Motion (v12) for smooth fade-ins and dynamic log updates
  * Lucide Icons
* **Backend:**
  * Express.js custom API server running inside Vite dev server in development
  * Bundled via `esbuild` for production deployment into a single file (`dist/server.cjs`)
  * `dotenv` for environment configuration
* **LLM Engine Failover Chain:**
  * **Ollama** (`qwen2.5:7b` - Local, zero-cost, no rate limit)
  * **OpenRouter** (`google/gemma-4-31b-it:free` - Primary cloud)
  * **Groq** (`llama-3.3-70b-versatile` - Secondary backup)
  * **Google Gemini API** (`gemini-2.5-pro` - Quaternary backup)
  * **Offline Mocks** (Turkish static JSON fallbacks if all APIs are down)
* **Image Generation Hierarchy:**
  * **Local ComfyUI API** (FLUX.1-schnell GGUF) - Runs 100% offline if `COMFYUI_URL` is set
  * **Hugging Face Inference API** (`black-forest-labs/FLUX.1-schnell`) - If token is configured
  * **Replicate SDK** (`black-forest-labs/flux-dev`) - If token is configured
  * **Pollinations.ai API** (Keyless FLUX) - Fetched server-side and inlined as Base64 Data URI to bypass browser CORS timeouts
  * **Static Fallback PNG Assets** - Mapped to each domain (`/mock-images/...`) to ensure a visual render even if all generation services fail
* **Data Scraping (Build-time):**
  * **Firecrawl SDK** - Scrapes historical data from Wikipedia/Museum archives which is then synthesized by an LLM into static skill JSONs (`src/lib/masters/<id>/skill.json`), preventing runtime API lag.

---

## 📐 Architecture Choices (Used vs. Unused)

To build a premium, jury-ready MVP in 48 hours, we made several strategic architectural decisions:

### What We Used:
* **Local & Cloud Failover Chain:** Ensured the live demo never fails by chaining multiple LLM and Image API endpoints.
* **Separation of Triptych Layout & Masterpiece:** Diffusions models (like FLUX) struggle to render correct grid layouts or readable text. Instead, we generate a single, highly detailed **Masterpiece** artwork image and build the **Triptych Board** dynamically on the frontend (HTML/CSS), combining real historically verified sketches and blueprints with the AI speculation.
* **Pre-compiled Skills:** Scraped Wikipedia data using Firecrawl during build-time. This avoided real-time web scraping delays during the presentation.

### What We Omitted:
* **Clerk Auth & Supabase Database:** Removed to eliminate login friction for the jury and avoid database connection latency. All state is held in-memory/localStorage.
* **QStash & Sentry:** Omitted to reduce infrastructure bloat and maintain a lightweight execution environment.

---

## 🚀 Running Locally

### 1. Installation
Install the project dependencies:
```bash
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory (based on `.env.local.example`):
```env
# LLM Integration Keys
OPENROUTER_API_KEY=your_openrouter_api_key_here
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Image Synthesis Integration Keys
HF_TOKEN=your_hugging_face_token_here
REPLICATE_API_TOKEN=your_replicate_token_here

# Local ComfyUI Setup (Optional)
COMFYUI_URL=http://127.0.0.1:8188
COMFYUI_IS_CHECKPOINT=false
COMFYUI_GGUF_MODEL=flux1-schnell-fp8.safetensors

# Build-time Research Scraping Key (Optional)
FIRECRAWL_API_KEY=your_firecrawl_api_key_here
```
*Note: If no keys are configured, the application runs entirely offline using pre-generated static assets.*

### 3. Run Development Server
Start the frontend and backend servers concurrently:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

### 4. Build & Production Start
Compile and run the production-bundled code:
```bash
npm run build
npm run start
```

---

## 📁 Project Directory Structure
```text
synthetic-master/
├── server.ts               # Express.js + Vite middleware server
├── package.json
├── vite.config.ts
├── scripts/
│   └── research-master.ts  # Firecrawl build-time scraping script
├── public/                 # Static assets & pre-generated mock fallbacks
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── components/         # React components (Studio, Triptych, Masterpiece)
│   └── lib/
│       ├── types.ts
│       ├── archetypes.ts   # Core master & theme structures
│       ├── agents/         # Multi-Agent pipeline definitions
│       └── masters/        # Scraped static skill JSON & MD files
```
