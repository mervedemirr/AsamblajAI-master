# `agents/` - Zero-Waste Atelier Multi-Agent Core

This directory contains the active COP31-level zero-waste conceptual art pipeline.
It turns a declared waste inventory, optional style, and optional artistic theme
into a physically plausible museum-quality assemblage plan, fabrication
prospectus, and FLUX-ready visual prompt.

This is not a school recycling craft generator and not a decorative upcycling
tool. The system treats waste as material evidence: surface wear, former use,
damage, seams, stains, compression, labels, breaks, and repair logic are part of
the artwork's conceptual memory.

## Active Pipeline

```txt
waste-analyzer -> design -> instruction -> visual-prompt
```

Each agent reads the accumulated `PipelineContext` and returns one validated JSON
object. `registry.ts` is the source of truth for this order.

## Active Agents

| Agent | Output | Responsibility |
|-------|--------|----------------|
| `waste-analyzer` | `inventory` | Material intelligence enrichment. It only enriches existing custom inventory items with conservative physical, safety, fabrication, conceptual, and prompt-facing metadata. It must not add, remove, rename, or re-quantify materials. |
| `design` | `design` | Conceptual artwork design and material mapping. It converts the inventory into a zero-waste assemblage concept, assigns exact inventory ids and quantities to components, and keeps the work physically buildable. |
| `instruction` | prospectus fields | Fabrication and exhibition prospectus. It derives a bill of materials from the validated design and produces studio preparation, fabrication steps, installation guidance, safety notes, structural checks, finishing notes, scale, and time estimates. |
| `visual-prompt` | FLUX prompt fields | FLUX prompt optimization. It produces controlled English image-generation fields that preserve exact material counts, visible waste evidence, museum/studio photography language, and negative constraints against invented props or craft clichés. |

## Shared Infrastructure

| File | Responsibility |
|------|----------------|
| `types.ts` | Defines `AgentId`, `PipelineContext`, `AgentOutputMap`, `AgentDefinition`, and `AgentRunResult`. It is the typed contract for the whole pipeline. |
| `providers.ts` | Pure LLM transport. It accepts system and user prompts, calls the configured provider chain, and returns JSON text. It does not know prompt architecture. |
| `system.ts` | Agent runtime. It defines `defineAgent`, system prompt composition, robust JSON parsing, and `runAgent`, which calls the LLM, validates output, and falls back without throwing to callers. |
| `skills.ts` | Shared prompt blocks and validation helpers: zero-waste system framing, inventory/style/theme/design blocks, JSON contracts, compact string helpers, material wording, and conservation-related prompt support. |
| `context.ts` | Converts request bodies into `PipelineContext`, including `inventory`, `style`, `design`, `conservationError`, and `theme`. |
| `registry.ts` | Single registry for active agents and canonical `PIPELINE_ORDER`. |
| `index.ts` | Barrel export used by server routes and other callers. |

## Material Conservation

The pipeline is inventory-bound.

- No invented visible materials: agents may only use materials present in the
  declared inventory.
- Quantity constraints are binding: component mappings cannot exceed each item's
  available `qty`.
- Exact ids matter: design outputs must reference inventory ids exactly, not
  labels, categories, or approximate substitutes.
- Validation is deterministic: malformed or overreaching LLM output is sanitized
  against the inventory, and full provider/parse/validation failure falls back to
  context-aware deterministic output.
- Connectors such as glue, thread, wire, tape, fasteners, or supports cannot be
  introduced as visible primary materials unless they exist in the inventory.
  When unavoidable as studio process, they are treated as limited fabrication
  means, not new artwork material.

## Prompt Language

- User-facing prose is Turkish: titles, concepts, fabrication guidance,
  prospectus text, safety notes, and curatorial explanations.
- FLUX and image-generation fields are English: positive prompts, negative
  prompts, photographic descriptors, material visibility language, and avoid
  terms.
- The system must not claim artist identity, sentience, digital resurrection, or
  similar AI mythology. The user is the artist; the agents are material,
  structural, curatorial, and prompt tools.

## Zero-Waste Quality Standard

The target output is a physically plausible, museum-quality conceptual
assemblage:

- serious exhibition language, not marketing copy or dramatic environmental
  slogan;
- material memory and structural logic, not decorative recycling;
- stable load paths, balance, joinery, fragility, safety, and installation
  constraints;
- master or style references as principles of thought, composition, structure,
  tension, observation, route, proportion, or material behavior;
- no literal master imitation, costume styling, visual clichés, toy-like forms,
  cute craft, school project aesthetics, or impossible material fusion.

## Agent Anatomy

Every `*.agent.ts` file keeps the agent contract in one place:

```ts
export const xAgent = defineAgent<Output>({
  id,
  title,
  responseKey,
  systemOverride,
  temperature,
  requires,
  role,
  buildUserPrompt,
  validate,
  fallback,
});
```

`runAgent` always attempts the same sequence:

1. Compose the system prompt from `systemOverride` or the base prompt plus role.
2. Build the agent-specific user prompt from `PipelineContext`.
3. Call the provider chain.
4. Parse a single JSON object.
5. Validate and normalize the output.
6. On provider, parse, or validation failure, return the agent fallback.

## Legacy Note

Older documentation described the Synthetic Master six-agent chain:

```txt
master-genome -> evolution -> speculation -> artifact -> critic -> masterpiece
```

That chain is legacy and is not the active architecture for this directory. The
current production pipeline is Zero-Waste Atelier:

```txt
waste-analyzer -> design -> instruction -> visual-prompt
```

## Provider Configuration

At least one provider should be configured in `.env.local`; local Ollama is also
attempted by default when available.

```txt
OLLAMA_URL=
OPENROUTER_API_KEY=
GROQ_API_KEY=
GEMINI_API_KEY=
```

Models and token limits are managed in `providers.ts`.
