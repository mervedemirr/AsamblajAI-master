import { motion } from "motion/react";
import { Critique } from "../lib/types";

interface CritiquePanelProps {
  critique: Critique;
}

export default function CritiquePanel({ critique }: CritiquePanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="border-l-4 border-purple-500 bg-purple-900/5 rounded-r p-6 space-y-6"
    >
      {/* Section 1: Is it new? */}
      <div>
        <h4 className="text-sm font-semibold text-purple-400 mb-2">
          Is it new?
        </h4>
        <p className="text-sm text-gray-400 leading-relaxed">
          {critique.is_it_new}
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-purple-900/20" />

      {/* Section 2: Risks */}
      <div>
        <h4 className="text-sm font-semibold text-purple-300 mb-2">Risks</h4>
        <p className="text-sm text-gray-400 leading-relaxed">
          {critique.risk}
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-purple-900/20" />

      {/* Section 3: Strengths */}
      <div>
        <h4 className="text-sm font-semibold text-purple-300 mb-2">
          Strengths
        </h4>
        <p className="text-sm text-gray-400 leading-relaxed">
          {critique.strength}
        </p>
      </div>

      {/* Divider */}
      <div className="border-t-2 border-purple-500 my-6" />

      {/* Section 4: Final Question - EMPHASIZED */}
      <div className="text-center py-8">
        <p className="text-lg italic font-light text-purple-300 leading-relaxed">
          "{critique.final_question}"
        </p>
      </div>
    </motion.div>
  );
}
