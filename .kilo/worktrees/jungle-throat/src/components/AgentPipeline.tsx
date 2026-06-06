import { useEffect, useState, useRef } from "react";
import { ARCHETYPES } from "../lib/archetypes";
import { DomainId, MasterId, ThemeId, FullPipelineResult } from "../lib/types";

interface AgentPipelineProps {
  master: MasterId;
  domain: DomainId;
  theme: ThemeId;
  isRunning: boolean;
  onComplete: (data: FullPipelineResult) => void;
  onError: (msg: string) => void;
}

type StepStatus = 'pending' | 'running' | 'success' | 'error';

interface PipelineStep {
  id: string;
  label: string;
  status: StepStatus;
  output?: string;
}

export default function AgentPipeline({ master, domain, theme, isRunning, onComplete, onError }: AgentPipelineProps) {
  const [steps, setSteps] = useState<PipelineStep[]>([
    { id: 'genome', label: '1. Master Genome Extraction', status: 'pending' },
    { id: 'evolve', label: '2. Historical Evolution Mapping', status: 'pending' },
    { id: 'speculate', label: '3. AI Age Speculation', status: 'pending' },
    { id: 'artifact', label: '4. Artifact Concept', status: 'pending' },
    { id: 'critic', label: '5. Self Critique & Synthesis', status: 'pending' },
    { id: 'masterpiece', label: '6. Final Synthesis — The Work Itself', status: 'pending' },
    { id: 'optimize', label: '7. FLUX Prompt Optimization', status: 'pending' },
    { id: 'storytelling', label: '8. Storytelling — Narrative Layer', status: 'pending' },
    { id: 'artwork', label: '9. Masterpiece Rendering', status: 'pending' }
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setExpandedSteps(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Auto scroll to bottom of pipeline logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [steps]);

  useEffect(() => {
    if (!isRunning) return;

    let isMounted = true;
    
    // Reset steps
    setSteps(s => s.map(step => ({ ...step, status: 'pending', output: undefined })));
    setExpandedSteps({});

    const runPipeline = async () => {
      try {
        const updateStep = (id: string, status: StepStatus, output?: string) => {
          setSteps(prev => prev.map(s => s.id === id ? { ...s, status, output: output || s.output } : s));
          if (status === 'success' && output) {
            setExpandedSteps(prev => ({ ...prev, [id]: true }));
          }
        };

        // Helper to fetch and update
        const fetchStep = async (endpoint: string, payload: any, stepId: string, outputKey: string) => {
          updateStep(stepId, 'running');
          
          const res = await fetch(`/api/agent/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || `Failed at ${stepId}`);
          }
          
          const data = await res.json();
          if (!data.success) throw new Error(`Process failed at ${stepId}`);
          
          const result = data[outputKey];
          updateStep(stepId, 'success', JSON.stringify(result, null, 2));
          return result;
        };

        // 1. Genome
        const archetype = ARCHETYPES[master];

        const genome = await fetchStep('master-genome', { master, domain, theme }, 'genome', 'genome');
        if (!isMounted) return;

        // 2. Evolve
        const evolution = await fetchStep('evolve', { master, genome, theme }, 'evolve', 'evolution');
        if (!isMounted) return;

        // 3. Speculate
        const speculation = await fetchStep('speculate', { master, genome, evolution, theme }, 'speculate', 'speculation');
        if (!isMounted) return;

        // 4. Artifact
        const artifact = await fetchStep('artifact', { master, genome, evolution, speculation, theme }, 'artifact', 'artifact');
        if (!isMounted) return;

        // 5. Critic
        const critique = await fetchStep('critic', { master, genome, evolution, speculation, artifact, theme }, 'critic', 'critique');
        if (!isMounted) return;

        // 6. Final Synthesis — the actual, singular work
        const masterpiece = await fetchStep('masterpiece', { master, domain, genome, evolution, speculation, artifact, critique, theme }, 'masterpiece', 'masterpiece');
        if (!isMounted) return;

        // 7. Prompt Optimizer — enrich the masterpiece prompt into a professional,
        // English FLUX prompt that balances archetype × domain × evolution × AI-age
        // BEFORE it ever reaches the image model, so the theme no longer dominates.
        const flux = await fetchStep('optimize-prompt', { master, domain, genome, evolution, speculation, artifact, critique, masterpiece, theme }, 'optimize', 'flux');
        if (!isMounted) return;

        // 8. Storytelling — narrative layer (runs in parallel with artwork rendering)
        const storytellingPromise = fetchStep(
          'storytelling',
          { master, domain, genome, evolution, speculation, artifact, critique, masterpiece, theme },
          'storytelling',
          'storytelling'
        ).catch(() => undefined);

        // 9. Render the masterpiece
        updateStep('artwork', 'running');

        const generateImage = async (prompt: string, mode: 'triptych' | 'artwork', optimized = false) => {
          const res = await fetch('/api/agent/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visual_prompt: prompt, domain, theme, mode, optimized })
          });
          if (!res.ok) throw new Error(`Image generation failed (${mode})`);
          const data = await res.json();
          return data.image_url as string;
        };

        const hasOptimizedPrompt = !!flux.flux_prompt;
        const [storytelling, artwork_url] = await Promise.all([
          storytellingPromise,
          generateImage(flux.flux_prompt || masterpiece.visual_prompt, 'artwork', hasOptimizedPrompt)
            .then((url) => { updateStep('artwork', 'success', '✓ Masterpiece rendered.'); return url; })
            .catch(() => { updateStep('artwork', 'error'); return undefined; }),
        ]);
        if (!isMounted) return;

        if (isMounted) {
          onComplete({ genome: { ...genome, master: archetype.name, master_id: master }, evolution, speculation, artifact, critique, masterpiece: { ...masterpiece, artwork_url }, storytelling, flux_prompt: flux, artwork_url, master, domain, theme });
        }
      } catch (err: any) {
        if (isMounted) {
          setSteps(prev => prev.map(s => s.status === 'running' ? { ...s, status: 'error' } : s));
          onError(err.message);
        }
      }
    };

    runPipeline();

    return () => { isMounted = false; };
  }, [isRunning, master, domain, theme, onComplete, onError]);

  return (
    <div className="flex flex-col h-full bg-sm-sidebar text-sm-text font-mono text-sm p-6 relative">
      <div className="mb-6">
        <h3 className="text-[11px] uppercase tracking-[0.2em] text-sm-gold mb-4">Evolution Map Engine</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {steps.map((step) => (
          <div key={step.id} className={`transition-opacity duration-300 pl-4 border-l-2 py-1 ${step.status === 'running' || step.status === 'success' ? 'border-sm-gold' : 'border-sm-border-light opacity-50'}`}>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] opacity-40 uppercase tracking-[0.2em]">{step.id}</span>
                <div className="mt-0.5 relative z-10 w-5 flex justify-center">
                  {step.status === 'pending' && <div className="w-1.5 h-1.5 rounded-full bg-transparent border border-sm-border-light" />}
                  {step.status === 'running' && <div className="w-2 h-2 bg-sm-gold rounded-full animate-pulse" />}
                  {step.status === 'success' && <div className="w-1.5 h-1.5 bg-sm-gold rounded-full" />}
                  {step.status === 'error' && <div className="w-1.5 h-1.5 bg-[#ff6b6b] rounded-sm rotate-45" />}
                </div>
              </div>
              
              <div 
                onClick={() => step.output && toggleStep(step.id)}
                className={`text-xs font-medium flex items-center justify-between transition-colors ${
                  step.output ? 'cursor-pointer hover:text-sm-gold' : ''
                } ${step.status === 'running' ? 'text-white' : step.status === 'success' ? 'text-sm-text' : 'text-sm-muted'}`}
              >
                <span>{step.label}</span>
                {step.output && (
                  <span className="text-[9px] font-mono text-sm-gold opacity-50 ml-2">
                    {expandedSteps[step.id] ? "[-] GİZLE" : "[+] GÖSTER"}
                  </span>
                )}
              </div>
                
              {step.output && expandedSteps[step.id] && (
                <div className="border border-sm-border-inner bg-sm-panel p-3 text-[10px] overflow-x-auto text-sm-muted mt-3">
                  <pre className="whitespace-pre-wrap font-mono uppercase tracking-[0.05em] leading-relaxed">
                    {step.output}
                  </pre>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
