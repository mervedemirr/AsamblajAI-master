import { motion } from "motion/react";
import { History, Zap, Cpu } from "lucide-react";
import { VisualLanguage } from "../lib/types";

interface TriptychPreviewProps {
  visualLanguage: VisualLanguage;
  imageUrl?: string;
}

export default function TriptychPreview({
  visualLanguage,
  imageUrl,
}: TriptychPreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Heading */}
      <h3 className="text-xl font-semibold text-gray-200">
        Visual Composition
      </h3>

      {/* Image preview or placeholder */}
      {imageUrl ? (
        <motion.img
          src={imageUrl}
          alt="Generated triptych"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="w-full rounded border border-gray-700 object-cover max-h-96"
        />
      ) : (
        <div className="w-full bg-gray-700/30 rounded border border-gray-700 p-12 flex flex-col items-center justify-center min-h-64 gap-4">
          <p className="text-gray-400 text-sm">
            Image generation in progress...
          </p>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex gap-1"
          >
            <span className="w-2 h-2 bg-gray-500 rounded-full" />
            <span className="w-2 h-2 bg-gray-500 rounded-full" />
            <span className="w-2 h-2 bg-gray-500 rounded-full" />
          </motion.div>
        </div>
      )}

      {/* Three-panel grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* PAST panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 * 0.12, duration: 0.5 }}
          className="bg-amber-900/20 border-l-4 border-amber-700 rounded p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-amber-600" />
            <h4 className="text-sm uppercase font-semibold text-amber-400">
              Past
            </h4>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            {visualLanguage.past_panel}
          </p>
        </motion.div>

        {/* INDUSTRIAL panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 * 0.12, duration: 0.5 }}
          className="bg-blue-900/20 border-l-4 border-blue-700 rounded p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm uppercase font-semibold text-blue-400">
              Industrial
            </h4>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            {visualLanguage.industrial_panel}
          </p>
        </motion.div>

        {/* AI AGE panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2 * 0.12, duration: 0.5 }}
          className="bg-emerald-900/20 border-l-4 border-emerald-700 rounded p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <h4 className="text-sm uppercase font-semibold text-emerald-400">
              AI Age
            </h4>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            {visualLanguage.ai_panel}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
