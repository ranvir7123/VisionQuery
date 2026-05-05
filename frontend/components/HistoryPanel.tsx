"use client";

import { useEffect, useState } from "react";
import type { DetectResponse } from "@/lib/api";
import { Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "visionquery_history";
const MAX_ENTRIES = 10;

export interface HistoryEntry {
  id: string;
  timestamp: number;
  queries: string[];
  thumbnailBase64: string;
  inference_time_ms: number;
  detectionCount: number;
}

export function saveToHistory(result: DetectResponse, queries: string[]) {
  try {
    const existing: HistoryEntry[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      queries,
      thumbnailBase64: result.annotated_image_base64,
      inference_time_ms: result.inference_time_ms,
      detectionCount: result.detections.length,
    };
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localStorage not available
  }
}

interface Props {
  onRestore: (entry: HistoryEntry) => void;
}

export default function HistoryPanel({ onRestore }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      setEntries(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
    } catch {
      setEntries([]);
    }
  }, []);

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEntries([]);
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-zinc-400">
        <Clock className="w-8 h-8" />
        <p className="text-sm">No history yet. Run a detection to see it here.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-700">{entries.length} saved results</p>
        <Button variant="ghost" size="sm" onClick={clearHistory} className="text-zinc-400 hover:text-red-500 gap-1">
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </Button>
      </div>

      <div className="grid gap-3">
        {entries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onRestore(entry)}
            className="flex items-center gap-3 p-3 rounded-xl border border-zinc-200 hover:border-blue-300 hover:bg-blue-50/30 transition text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/png;base64,${entry.thumbnailBase64}`}
              alt="History thumbnail"
              className="w-20 h-14 rounded-lg object-cover shrink-0 border border-zinc-100"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-1 mb-1">
                {entry.queries.slice(0, 2).map((q) => (
                  <span key={q} className="text-xs bg-zinc-100 text-zinc-600 rounded-full px-2 py-0.5 truncate max-w-[180px]">
                    {q}
                  </span>
                ))}
                {entry.queries.length > 2 && (
                  <span className="text-xs text-zinc-400">+{entry.queries.length - 2} more</span>
                )}
              </div>
              <p className="text-xs text-zinc-400">
                {entry.detectionCount} detection{entry.detectionCount !== 1 ? "s" : ""} &middot;{" "}
                {entry.inference_time_ms}ms &middot;{" "}
                {new Date(entry.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
