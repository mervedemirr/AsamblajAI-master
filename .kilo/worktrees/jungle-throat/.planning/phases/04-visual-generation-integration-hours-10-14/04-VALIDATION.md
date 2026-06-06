---
phase: 4
slug: visual-generation-integration-hours-10-14
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-05-30
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | none — manual verification and curl testing |
| **Config file** | none |
| **Quick run command** | `npm run lint` |
| **Full suite command** | `npm run lint` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint`
- **After every plan wave:** Run `npm run lint`
- **Before `/gsd-verify-work`:** All typescript check must be green
- **Max feedback latency:** 2 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | Feature 7 | T-04-01 | Secure api key access, no leaks | api | `curl -X POST http://localhost:3000/api/agent/generate-image -H "Content-Type: application/json" -d "{\"visual_prompt\":\"test\"}"` | ✅ W0 | ⬜ pending |
| 04-01-02 | 01 | 2 | Feature 10 | — | N/A | manual | Browser manual verification of final screen rendering image | ✅ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Image displays in TriptychPreview and TriptychPoster | Feature 10 | Visual layout verification | Start dev server, run pipeline to completion, verify generated image or fallback is rendered inside triptych |
| Fallback image renders when API tokens are missing | Reliability | API configuration testing | Run server with HF_TOKEN and REPLICATE_API_TOKEN unset, trigger image generation, verify mock image displays |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-05-30
