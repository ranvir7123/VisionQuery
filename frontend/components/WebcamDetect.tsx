"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { detectObjects, type DetectResponse } from "@/lib/api";
import QueryInput from "@/components/QueryInput";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Play, Square, Layers, Clock } from "lucide-react";
import { toast } from "sonner";

export default function WebcamDetect() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runningRef = useRef(false);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [liveRunning, setLiveRunning] = useState(false);
  const [queries, setQueries] = useState("a person\na face");
  const [boxThreshold, setBoxThreshold] = useState(0.3);
  const [textThreshold, setTextThreshold] = useState(0.25);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [fps, setFps] = useState<number | null>(null);

  // Keep latest values accessible inside the loop without restarting it
  const queriesRef = useRef(queries);
  const boxThrRef = useRef(boxThreshold);
  const textThrRef = useRef(textThreshold);
  useEffect(() => { queriesRef.current = queries; }, [queries]);
  useEffect(() => { boxThrRef.current = boxThreshold; }, [boxThreshold]);
  useEffect(() => { textThrRef.current = textThreshold; }, [textThreshold]);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch {
      toast.error("Could not access webcam. Allow camera permission in the browser.");
    }
  };

  const stopCamera = useCallback(() => {
    runningRef.current = false;
    setLiveRunning(false);
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
    setResult(null);
    setFps(null);
  }, [stream]);

  // Capture one frame → send to backend → return result
  const captureFrame = useCallback(async (): Promise<DetectResponse | null> => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || !video.videoWidth) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);

    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), "image/jpeg", 0.8),
    );
    const file = new File([blob], "frame.jpg", { type: "image/jpeg" });

    const queryList = queriesRef.current
      .split("\n")
      .map((q) => q.trim())
      .filter(Boolean);
    if (!queryList.length) return null;

    return detectObjects(file, queryList, boxThrRef.current, textThrRef.current);
  }, []);

  // Inference loop — runs continuously while liveRunning
  useEffect(() => {
    if (!liveRunning) return;
    runningRef.current = true;

    let cancelled = false;
    (async () => {
      while (runningRef.current && !cancelled) {
        const t0 = performance.now();
        try {
          const res = await captureFrame();
          if (res) {
            setResult(res);
            const elapsed = performance.now() - t0;
            setFps(Math.round(1000 / elapsed));
          }
        } catch {
          // skip bad frames silently
        }
        // tiny yield so the UI thread can breathe
        await new Promise((r) => setTimeout(r, 50));
      }
    })();

    return () => {
      cancelled = true;
      runningRef.current = false;
    };
  }, [liveRunning, captureFrame]);

  const toggleLive = () => {
    if (liveRunning) {
      runningRef.current = false;
      setLiveRunning(false);
      setFps(null);
    } else {
      setLiveRunning(true);
    }
  };

  const hasCam = !!stream;

  return (
    <div className="space-y-5">
      {/* Hidden canvas for frame capture */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — camera + controls */}
        <div className="space-y-4">
          {/* Video preview */}
          <div className="relative rounded-xl border border-zinc-200 bg-zinc-950 overflow-hidden aspect-video flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${hasCam ? "block" : "hidden"}`}
            />
            {!hasCam && (
              <div className="flex flex-col items-center gap-3 text-zinc-500">
                <Camera className="w-10 h-10" />
                <p className="text-sm">Camera not started</p>
              </div>
            )}
            {hasCam && liveRunning && (
              <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-red-600 text-white text-xs font-mono px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                LIVE
                {fps !== null && <span className="opacity-75">&nbsp;·&nbsp;{fps} fps</span>}
              </div>
            )}
          </div>

          {/* Camera buttons */}
          <div className="flex gap-2">
            {!hasCam ? (
              <Button onClick={startCamera} className="flex-1 gap-2 bg-zinc-900 hover:bg-zinc-700 text-white">
                <Camera className="w-4 h-4" />
                Start Camera
              </Button>
            ) : (
              <>
                <Button
                  onClick={toggleLive}
                  className={`flex-1 gap-2 text-white font-semibold ${
                    liveRunning
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-[#0066FF] hover:bg-blue-700"
                  }`}
                >
                  {liveRunning ? (
                    <>
                      <Square className="w-4 h-4 fill-white" />
                      Stop Detection
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" />
                      Start Detection
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={stopCamera} className="gap-2 text-zinc-500">
                  <CameraOff className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          {/* Query input */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <QueryInput
              queries={queries}
              onQueriesChange={setQueries}
              boxThreshold={boxThreshold}
              onBoxThresholdChange={setBoxThreshold}
              textThreshold={textThreshold}
              onTextThresholdChange={setTextThreshold}
            />
          </div>
        </div>

        {/* Right — annotated result */}
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-700">Detection Output</p>
            {result && (
              <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {result.inference_time_ms}ms
                </span>
                <span className="flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  {result.detections.length} found
                </span>
              </div>
            )}
          </div>

          <div className="relative rounded-lg border border-zinc-100 bg-zinc-50 overflow-hidden flex-1 min-h-[280px] flex items-center justify-center">
            {result ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`data:image/png;base64,${result.annotated_image_base64}`}
                alt="Detected frame"
                className="w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-zinc-300 select-none py-12">
                <Layers className="w-8 h-8" />
                <p className="text-sm text-zinc-400">
                  {hasCam ? "Press Start Detection to begin" : "Start the camera first"}
                </p>
              </div>
            )}
          </div>

          {/* Detection list */}
          {result && result.detections.length > 0 && (
            <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
              {result.detections.map((det, i) => (
                <div key={i} className="flex items-center gap-2 text-xs px-1">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: result.color_map[det.query] ?? "#888" }}
                  />
                  <span className="text-zinc-600 font-mono flex-1 truncate">{det.label}</span>
                  <span className="text-zinc-400 tabular-nums">{(det.score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}

          {result && result.detections.length === 0 && (
            <p className="text-xs text-zinc-400 text-center">
              Nothing detected. Try lowering thresholds or changing the query.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
