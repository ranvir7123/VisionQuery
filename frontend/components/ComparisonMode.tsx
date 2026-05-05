"use client";

import { useState, useCallback } from "react";
import ImageUploader from "./ImageUploader";
import QueryInput from "./QueryInput";
import { detectObjects, type DetectResponse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { GitCompare, Clock, Layers } from "lucide-react";
import { toast } from "sonner";

const COLOR_A = "#0066FF";
const COLOR_B = "#F97316";

function computeIoU(a: number[], b: number[]): number {
  const ix1 = Math.max(a[0], b[0]);
  const iy1 = Math.max(a[1], b[1]);
  const ix2 = Math.min(a[2], b[2]);
  const iy2 = Math.min(a[3], b[3]);
  const interW = Math.max(0, ix2 - ix1);
  const interH = Math.max(0, iy2 - iy1);
  const inter = interW * interH;
  if (inter === 0) return 0;
  const areaA = (a[2] - a[0]) * (a[3] - a[1]);
  const areaB = (b[2] - b[0]) * (b[3] - b[1]);
  return inter / (areaA + areaB - inter);
}

function avgOverlap(detsA: DetectResponse["detections"], detsB: DetectResponse["detections"]): number {
  if (!detsA.length || !detsB.length) return 0;
  let total = 0;
  let count = 0;
  for (const a of detsA) {
    for (const b of detsB) {
      total += computeIoU(a.box, b.box);
      count++;
    }
  }
  return count > 0 ? total / count : 0;
}

export default function ComparisonMode() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>();
  const [queriesA, setQueriesA] = useState("");
  const [queriesB, setQueriesB] = useState("");
  const [boxThr, setBoxThr] = useState(0.35);
  const [textThr, setTextThr] = useState(0.25);
  const [resultA, setResultA] = useState<DetectResponse | null>(null);
  const [resultB, setResultB] = useState<DetectResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageSelected = useCallback((file: File, url: string) => {
    setImageFile(file);
    setPreviewUrl(url);
    setResultA(null);
    setResultB(null);
  }, []);

  const parseQueries = (raw: string) =>
    raw.split("\n").map((l) => l.trim()).filter(Boolean);

  const runComparison = async () => {
    if (!imageFile) return;
    const qA = parseQueries(queriesA);
    const qB = parseQueries(queriesB);
    if (!qA.length || !qB.length) {
      toast.error("Both query panels need at least one query.");
      return;
    }
    setLoading(true);
    setResultA(null);
    setResultB(null);
    try {
      const [rA, rB] = await Promise.all([
        detectObjects(imageFile, qA, boxThr, textThr),
        detectObjects(imageFile, qB, boxThr, textThr),
      ]);
      setResultA(rA);
      setResultB(rB);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  const canRun =
    !!imageFile && parseQueries(queriesA).length > 0 && parseQueries(queriesB).length > 0;

  const overlap = resultA && resultB
    ? Math.round(avgOverlap(resultA.detections, resultB.detections) * 100)
    : null;

  return (
    <div className="space-y-6">
      {/* Shared image upload */}
      <div>
        <p className="text-sm font-medium text-zinc-700 mb-2">Shared Image</p>
        <ImageUploader onImageSelected={handleImageSelected} previewUrl={previewUrl} />
      </div>

      {/* Two query panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border p-4 space-y-1" style={{ borderColor: COLOR_A + "50" }}>
          <QueryInput
            label="Query A"
            queries={queriesA}
            onQueriesChange={setQueriesA}
            boxThreshold={boxThr}
            onBoxThresholdChange={setBoxThr}
            textThreshold={textThr}
            onTextThresholdChange={setTextThr}
            accentColor={COLOR_A}
          />
        </div>
        <div className="rounded-xl border p-4 space-y-1" style={{ borderColor: COLOR_B + "50" }}>
          <QueryInput
            label="Query B"
            queries={queriesB}
            onQueriesChange={setQueriesB}
            boxThreshold={boxThr}
            onBoxThresholdChange={setBoxThr}
            textThreshold={textThr}
            onTextThresholdChange={setTextThr}
            accentColor={COLOR_B}
          />
        </div>
      </div>

      <Button
        onClick={runComparison}
        disabled={!canRun || loading}
        className="w-full gap-2 bg-zinc-900 hover:bg-zinc-700 text-white"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Running comparison...
          </span>
        ) : (
          <>
            <GitCompare className="w-4 h-4" />
            Run Comparison
          </>
        )}
      </Button>

      {/* Side-by-side results */}
      {(resultA || resultB) && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { result: resultA, label: "Query A", color: COLOR_A },
              { result: resultB, label: "Query B", color: COLOR_B },
            ].map(({ result, label, color }) => (
              <div key={label} className="rounded-xl border border-zinc-200 overflow-hidden">
                <div className="px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: color }}>
                  {label}
                </div>
                {result ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`data:image/png;base64,${result.annotated_image_base64}`}
                      alt={`${label} result`}
                      className="w-full object-contain max-h-72"
                    />
                    <div className="flex gap-4 px-3 py-2 border-t border-zinc-100">
                      <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="w-3 h-3" />
                        {result.inference_time_ms}ms
                      </div>
                      <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Layers className="w-3 h-3" />
                        {result.detections.length} detections
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-40 flex items-center justify-center text-zinc-400 text-sm">
                    Running...
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Diff panel */}
          {resultA && resultB && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div>
                <div className="text-lg font-bold" style={{ color: COLOR_A }}>
                  {resultA.detections.length}
                </div>
                <div className="text-xs text-zinc-500">Query A detections</div>
              </div>
              <div>
                <div className="text-lg font-bold text-zinc-700">{overlap}%</div>
                <div className="text-xs text-zinc-500">Avg IoU overlap</div>
              </div>
              <div>
                <div className="text-lg font-bold" style={{ color: COLOR_B }}>
                  {resultB.detections.length}
                </div>
                <div className="text-xs text-zinc-500">Query B detections</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
