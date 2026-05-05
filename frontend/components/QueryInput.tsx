"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { HelpCircle } from "lucide-react";

interface Props {
  queries: string;
  onQueriesChange: (v: string) => void;
  boxThreshold: number;
  onBoxThresholdChange: (v: number) => void;
  textThreshold: number;
  onTextThresholdChange: (v: number) => void;
  label?: string;
  accentColor?: string;
}

export default function QueryInput({
  queries,
  onQueriesChange,
  boxThreshold,
  onBoxThresholdChange,
  textThreshold,
  onTextThresholdChange,
  label = "Queries",
  accentColor = "#0066FF",
}: Props) {
  const lineCount = queries.split("\n").filter((l) => l.trim()).length;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-zinc-700" style={{ color: accentColor === "#0066FF" ? undefined : accentColor }}>
            {label}
          </label>
          {lineCount > 0 && (
            <span className="text-xs text-zinc-400 font-mono">
              {lineCount} {lineCount === 1 ? "query" : "queries"}
            </span>
          )}
        </div>
        <textarea
          value={queries}
          onChange={(e) => onQueriesChange(e.target.value)}
          placeholder={"One query per line, e.g.:\na person wearing a helmet\nan empty parking spot"}
          rows={4}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm font-mono text-zinc-800 placeholder:text-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition"
        />
        <p className="text-xs text-zinc-400 mt-1">Each line is one query. Separate multiple with a new line.</p>
      </div>

      <div className="space-y-4">
        <SliderRow
          label="Box Confidence"
          value={boxThreshold}
          onChange={onBoxThresholdChange}
          tooltip="Minimum confidence for a detected box to appear. Lower = more detections (more noise). Higher = fewer, more certain."
        />
        <SliderRow
          label="Text Confidence"
          value={textThreshold}
          onChange={onTextThresholdChange}
          tooltip="Minimum alignment score between the text query and the detected region. Controls how strictly the label must match."
        />
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  onChange,
  tooltip,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  tooltip: string;
}) {
  const [showTip, setShowTip] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-sm text-zinc-600">{label}</span>
        <div className="relative">
          <button
            type="button"
            onMouseEnter={() => setShowTip(true)}
            onMouseLeave={() => setShowTip(false)}
            className="text-zinc-400 hover:text-zinc-600 transition"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
          {showTip && (
            <div className="absolute left-5 top-0 z-50 w-56 rounded-lg bg-zinc-900 text-white text-xs px-3 py-2 shadow-xl">
              {tooltip}
            </div>
          )}
        </div>
        <span className="ml-auto text-sm font-mono text-zinc-500 tabular-nums">
          {value.toFixed(2)}
        </span>
      </div>
      <Slider
        min={0.1}
        max={0.9}
        step={0.05}
        value={[value]}
        onValueChange={(val) => {
          const v = Array.isArray(val) ? val[0] : val;
          onChange(v as number);
        }}
        className="w-full"
      />
    </div>
  );
}
