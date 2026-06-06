import { motion } from "motion/react";
import { Circle } from "lucide-react";
import { EvolutionMap } from "../lib/types";

interface EvolutionTimelineProps {
  evolution: EvolutionMap;
}

export default function EvolutionTimeline({ evolution }: EvolutionTimelineProps) {
  const stages = evolution.industrial_evolution;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8 relative pl-8"
    >
      {/* Heading */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-200 mb-2">
          Historical Evolution
        </h3>
        <p className="text-xs text-gray-500 uppercase tracking-widest">
          Tracing the transformation across eras
        </p>
      </div>

      {/* Vertical blue line - gradient effect */}
      <div className="absolute left-3 top-16 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-blue-400 to-blue-300 opacity-60 rounded-full" />

      {/* Timeline stages */}
      <div className="space-y-8">
        {stages.map((stage, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.12, duration: 0.5 }}
            className="relative"
          >
            {/* Circular dot indicator - enhanced styling */}
            <div className="absolute -left-[27px] top-2 w-3 h-3 bg-blue-500 rounded-full border-2 border-gray-900 shadow-lg shadow-blue-500/30" />

            {/* Stage index badge */}
            <div className="absolute -left-[68px] top-0 w-10 h-10 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center justify-center">
              <span className="text-xs font-semibold text-blue-400">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>

            {/* Card - enhanced styling */}
            <div className="border-l-3 border-gray-700 bg-gray-900/50 hover:bg-gray-900/70 transition-colors rounded-r p-5 space-y-3 ml-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-100 tracking-tight">
                    {stage.era}
                  </h4>
                </div>
              </div>

              <p className="text-sm text-gray-300 leading-relaxed">
                {stage.form}
              </p>

              <div className="pt-2 border-t border-gray-700/30">
                <p className="text-xs text-gray-500 italic">
                  {stage.principle_shift}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Evolution summary - enhanced styling */}
      <div className="mt-12 pt-8 border-t-2 border-blue-500/30">
        <h4 className="text-sm font-semibold text-blue-400 mb-3 uppercase tracking-widest">
          Synthesis
        </h4>
        <p className="text-sm text-gray-300 italic leading-relaxed">
          {evolution.evolution_summary}
        </p>
      </div>
    </motion.div>
  );
}
