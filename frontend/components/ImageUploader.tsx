"use client";

import { useCallback, useState } from "react";
import { Upload } from "lucide-react";

interface Props {
  onImageSelected: (file: File, previewUrl: string) => void;
  previewUrl?: string;
}

export default function ImageUploader({ onImageSelected, previewUrl }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      onImageSelected(file, url);
    },
    [onImageSelected],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors cursor-pointer
        ${dragging ? "border-blue-500 bg-blue-50/50" : "border-zinc-200 hover:border-zinc-400 bg-zinc-50/50"}
        ${previewUrl ? "h-auto min-h-[240px]" : "h-56"}`}
    >
      <input
        type="file"
        accept="image/*"
        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
        onChange={onInputChange}
      />
      {previewUrl ? (
        <div className="relative w-full p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected input"
            className="w-full rounded-lg object-contain max-h-72"
          />
          <div className="absolute top-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded-md pointer-events-none">
            Click to replace
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-zinc-400 select-none pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-600">Drop an image or click to upload</p>
            <p className="text-xs mt-0.5">JPG, PNG, WEBP supported</p>
          </div>
        </div>
      )}
    </div>
  );
}
