"use client";

import { useCallback, useState } from "react";
import type { Detection, DetectResponse } from "@/lib/api";
import { Download, Clock, Layers, Ruler } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  result: DetectResponse | null;
  loading: boolean;
}

export default function ResultsCanvas({ result, loading }: Props) {
  const [highlighted, setHighlighted] = useState<number | null>(null);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = `data:image/png;base64,${result.annotated_image_base64}`;
    a.download = "visionquery_result.png";
    a.click();
  }, [result]);

  return (
    <div className="flex flex-col gap-4">
      {/* Image area */}
      <div className="relative rounded-xl border border-zinc-200 bg-zinc-50 overflow-hidden min-h-[280px] flex items-center justify-center">
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-zinc-500 animate-pulse">Running inference...</p>
          </div>
        ) : result ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`data:image/png;base64,${result.annotated_image_base64}`}
            alt="Detection result"
            className="w-full object-contain max-h-[480px]"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-zinc-300 select-none py-12">
            <div className="w-20 h-14 rounded-lg border-2 border-dashed border-zinc-200 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <p className="text-sm text-zinc-400">Results will appear here</p>
          </div>
        )}
      </div>

      {/* Stats strip */}
      {result && (
        <div className="grid grid-cols-3 gap-2">
          <StatCard icon={<Clock className="w-3.5 h-3.5" />} label="Inference" value={`${result.inference_time_ms}ms`} />
          <StatCard icon={<Layers className="w-3.5 h-3.5" />} label="Detections" value={String(result.detections.length)} />
          <StatCard icon={<Ruler className="w-3.5 h-3.5" />} label="Image Size" value={`${result.image_dimensions[0]}×${result.image_dimensions[1]}`} />
        </div>
      )}

      {/* Detection list grouped by query */}
      {result && result.detections.length > 0 && (
        <DetectionList
          detections={result.detections}
          colorMap={result.color_map}
          highlighted={highlighted}
          onHighlight={setHighlighted}
        />
      )}

      {result && result.detections.length === 0 && !loading && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          No matches found. Try lowering the confidence threshold or rephrasing the query.
        </div>
      )}

      {/* Download */}
      {result && (
        <Button variant="outline" onClick={handleDownload} className="w-full gap-2">
          <Download className="w-4 h-4" />
          Download Annotated Image
        </Button>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 flex flex-col gap-0.5">
      <div className="flex items-center gap-1 text-zinc-400">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <span className="text-sm font-mono font-medium text-zinc-800">{value}</span>
    </div>
  );
}

function DetectionList({
  detections,
  colorMap,
  highlighted,
  onHighlight,
}: {
  detections: Detection[];
  colorMap: Record<string, string>;
  highlighted: number | null;
  onHighlight: (i: number | null) => void;
}) {
  const grouped = detections.reduce<Record<string, { det: Detection; idx: number }[]>>(
    (acc, det, idx) => {
      const key = det.query;
      if (!acc[key]) acc[key] = [];
      acc[key].push({ det, idx });
      return acc;
    },
    {},
  );

  return (
    <div className="flex flex-col gap-3">
      {Object.entries(grouped).map(([query, items]) => (
        <div key={query} className="rounded-lg border border-zinc-100 overflow-hidden">
          <div
            className="px-3 py-2 text-xs font-mono font-medium text-white"
            style={{ backgroundColor: colorMap[query] ?? "#888" }}
          >
            {query}
          </div>
          <div className="divide-y divide-zinc-100">
            {items.map(({ det, idx }) => (
              <button
                key={idx}
                type="button"
                onClick={() => onHighlight(highlighted === idx ? null : idx)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left transition hover:bg-zinc-50 ${highlighted === idx ? "bg-blue-50" : ""}`}
              >
                <span className="text-sm text-zinc-700 flex-1 font-mono">{det.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-20 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${det.score * 100}%`, backgroundColor: colorMap[det.query] ?? "#888" }}
                    />
                  </div>
                  <span className="text-xs text-zinc-500 tabular-nums w-9">{(det.score * 100).toFixed(0)}%</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
