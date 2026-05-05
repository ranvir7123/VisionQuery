"use client";

import { useEffect, useState } from "react";
import { getExamples, getExampleImageUrl, type ExampleMeta } from "@/lib/api";

interface Props {
  onExampleSelected: (file: File, previewUrl: string, queries: string[]) => void;
}

export default function ExampleGallery({ onExampleSelected }: Props) {
  const [examples, setExamples] = useState<ExampleMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    getExamples()
      .then(setExamples)
      .catch(() => setExamples([]))
      .finally(() => setLoading(false));
  }, []);

  const handleClick = async (ex: ExampleMeta) => {
    setLoadingId(ex.id);
    try {
      const url = getExampleImageUrl(ex.id);
      const res = await fetch(url);
      const blob = await res.blob();
      const file = new File([blob], ex.filename, { type: blob.type });
      const previewUrl = URL.createObjectURL(blob);
      onExampleSelected(file, previewUrl, ex.suggested_queries);
    } catch {
      // silently fail
    } finally {
      setLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shrink-0 w-20 h-14 rounded-lg bg-zinc-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (examples.length === 0) {
    return (
      <p className="text-xs text-zinc-400 italic">
        No example images found. Add images to <span className="font-mono">backend/examples/</span>.
      </p>
    );
  }

  return (
    <div>
      <p className="text-xs text-zinc-500 mb-2 font-medium uppercase tracking-wide">Try an example</p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {examples.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => handleClick(ex)}
            disabled={loadingId !== null}
            className="shrink-0 group relative w-24 rounded-lg overflow-hidden border border-zinc-200 hover:border-blue-400 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            title={ex.scenario}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getExampleImageUrl(ex.id)}
              alt={ex.scenario}
              className="w-full h-16 object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-end">
              <p className="w-full text-center text-[10px] font-medium text-white bg-black/50 py-0.5 translate-y-full group-hover:translate-y-0 transition">
                {ex.scenario}
              </p>
            </div>
            {loadingId === ex.id && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
