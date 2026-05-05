"use client";

import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScanSearch, BookOpen, GitCompare, History, Zap, Camera } from "lucide-react";
import { toast } from "sonner";

import ImageUploader from "@/components/ImageUploader";
import QueryInput from "@/components/QueryInput";
import ResultsCanvas from "@/components/ResultsCanvas";
import ExampleGallery from "@/components/ExampleGallery";
import ComparisonMode from "@/components/ComparisonMode";
import WebcamDetect from "@/components/WebcamDetect";
import HistoryPanel, { saveToHistory, type HistoryEntry } from "@/components/HistoryPanel";
import AboutMethod from "@/components/AboutMethod";
import { detectObjects, type DetectResponse } from "@/lib/api";

export default function Home() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>();
  const [queries, setQueries] = useState("");
  const [boxThreshold, setBoxThreshold] = useState(0.35);
  const [textThreshold, setTextThreshold] = useState(0.25);
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const parseQueries = (raw: string) =>
    raw.split("\n").map((l) => l.trim()).filter(Boolean);

  const handleImageSelected = useCallback((file: File, url: string) => {
    setImageFile(file);
    setPreviewUrl(url);
    setResult(null);
  }, []);

  const handleExampleSelected = useCallback(
    (file: File, url: string, suggestedQueries: string[]) => {
      setImageFile(file);
      setPreviewUrl(url);
      setQueries(suggestedQueries.join("\n"));
      setResult(null);
    },
    [],
  );

  const handleDetect = async () => {
    if (!imageFile) return;
    const queryList = parseQueries(queries);
    if (!queryList.length) {
      toast.error("Enter at least one query.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await detectObjects(imageFile, queryList, boxThreshold, textThreshold);
      setResult(res);
      saveToHistory(res, queryList);
      if (res.detections.length === 0) {
        toast("No detections found", {
          description: "Try lowering confidence thresholds or rephrasing.",
        });
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Detection failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryRestore = (entry: HistoryEntry) => {
    setQueries(entry.queries.join("\n"));
    toast("History loaded", { description: "Queries restored. Re-upload the image to run again." });
  };

  const canDetect = !!imageFile && parseQueries(queries).length > 0;

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#0A0A0A] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-[#FAFAF9]/90 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ScanSearch className="w-5 h-5 text-[#0066FF]" />
            <span className="font-mono font-bold text-zinc-900 tracking-tight">VisionQuery</span>
            <span className="hidden sm:block text-xs text-zinc-400 border-l border-zinc-200 pl-3">
              Open-Vocabulary Object Detection
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-zinc-500 hover:text-zinc-900"
            onClick={() => setAboutOpen(true)}
          >
            <BookOpen className="w-3.5 h-3.5" />
            View Method
          </Button>
          <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-mono">How It Works</DialogTitle>
              </DialogHeader>
              <AboutMethod />
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1280px] mx-auto px-6 pt-12 pb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight mb-3">
          Detect anything you can describe.
        </h1>
        <p className="text-zinc-500 max-w-xl leading-relaxed">
          Type a natural-language query and VisionQuery finds matching objects in any image — including your live webcam feed.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <Badge variant="secondary" className="font-mono text-xs gap-1">
            <Zap className="w-3 h-3" />
            Powered by Grounding DINO
          </Badge>
          <Badge variant="secondary" className="font-mono text-xs">Zero-shot</Badge>
          <Badge variant="secondary" className="font-mono text-xs">Live webcam</Badge>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 max-w-[1280px] mx-auto px-6 pb-12 w-full">
        <Tabs defaultValue="detect">
          <TabsList className="mb-6">
            <TabsTrigger value="detect" className="gap-1.5">
              <ScanSearch className="w-3.5 h-3.5" />
              Detect
            </TabsTrigger>
            <TabsTrigger value="compare" className="gap-1.5">
              <GitCompare className="w-3.5 h-3.5" />
              Compare
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5">
              <History className="w-3.5 h-3.5" />
              History
            </TabsTrigger>
            <TabsTrigger value="webcam" className="gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Webcam
            </TabsTrigger>
          </TabsList>

          {/* DETECT TAB */}
          <TabsContent value="detect">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: input */}
              <div className="space-y-5">
                <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-4 shadow-sm">
                  <p className="text-sm font-medium text-zinc-700">Input Image</p>
                  <ImageUploader onImageSelected={handleImageSelected} previewUrl={previewUrl} />
                  <ExampleGallery onExampleSelected={handleExampleSelected} />
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-4 shadow-sm">
                  <QueryInput
                    queries={queries}
                    onQueriesChange={setQueries}
                    boxThreshold={boxThreshold}
                    onBoxThresholdChange={setBoxThreshold}
                    textThreshold={textThreshold}
                    onTextThresholdChange={setTextThreshold}
                  />
                  <Button
                    onClick={handleDetect}
                    disabled={!canDetect || loading}
                    className="w-full gap-2 bg-[#0066FF] hover:bg-blue-700 text-white font-semibold transition"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Detecting...
                      </span>
                    ) : (
                      <>
                        <ScanSearch className="w-4 h-4" />
                        Detect
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Right: results */}
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-zinc-700 mb-4">Results</p>
                <ResultsCanvas result={result} loading={loading} />
              </div>
            </div>
          </TabsContent>

          {/* COMPARE TAB */}
          <TabsContent value="compare">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <ComparisonMode />
            </div>
          </TabsContent>

          {/* HISTORY TAB */}
          <TabsContent value="history">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
              <HistoryPanel onRestore={handleHistoryRestore} />
            </div>
          </TabsContent>

          {/* WEBCAM TAB */}
          <TabsContent value="webcam">
            <WebcamDetect />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 py-4">
        <p className="text-center text-xs text-zinc-400 font-mono">
          Built by [Your Name] &middot; TIET 2028 &middot; Computer Vision Course Project
        </p>
      </footer>
    </div>
  );
}
