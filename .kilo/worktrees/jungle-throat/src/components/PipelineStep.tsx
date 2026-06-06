import { useState } from "react";
import { Loader2, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";
import { motion } from "motion/react";

interface PipelineStepProps {
  title: string;
  status: "loading" | "complete" | "error";
  json?: Record<string, any>;
  readable?: string;
  fallback?: boolean;
}

export default function PipelineStep({
  title,
  status,
  json,
  readable,
  fallback = false,
}: PipelineStepProps) {
  const [isJsonOpen, setIsJsonOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="border-l-2 border-gray-700 bg-gray-900/50 rounded-r px-6 py-6 space-y-4"
    >
      {/* Header with title and status icon */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-100 tracking-tight">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {fallback && (
            <span className="text-xs font-medium px-2 py-1 bg-amber-500/20 text-amber-400 rounded border border-amber-500/30">
              Mock data
            </span>
          )}

          {status === "loading" && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="w-5 h-5 text-gray-400" />
            </motion.div>
          )}
          {status === "complete" && (
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          )}
          {status === "error" && (
            <AlertCircle className="w-5 h-5 text-red-500" />
          )}
        </div>
      </div>

      {/* Readable output */}
      {readable && (
        <p className="text-gray-300 leading-relaxed text-sm whitespace-pre-wrap">
          {readable}
        </p>
      )}

      {/* Collapsible JSON section */}
      {json && (
        <div className="space-y-2">
          <button
            onClick={() => setIsJsonOpen(!isJsonOpen)}
            className="text-xs text-gray-400 hover:text-gray-200 font-mono flex items-center gap-2 transition-colors"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${isJsonOpen ? "rotate-0" : "-rotate-90"}`}
            />
            {isJsonOpen ? "Hide" : "Show"} JSON
          </button>

          {isJsonOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className="bg-gray-800/50 border border-gray-700 rounded p-3 overflow-x-auto max-h-48 overflow-y-auto"
            >
              <pre className="text-xs text-gray-400 font-mono whitespace-pre-wrap break-words">
                {JSON.stringify(json, null, 2)}
              </pre>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}
