const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface Detection {
  label: string;
  query: string;
  score: number;
  box: [number, number, number, number];
}

export interface DetectResponse {
  detections: Detection[];
  annotated_image_base64: string;
  inference_time_ms: number;
  image_dimensions: [number, number];
  color_map: Record<string, string>;
}

export interface ExampleMeta {
  id: string;
  filename: string;
  scenario: string;
  suggested_queries: string[];
}

export async function detectObjects(
  image: File,
  queries: string[],
  boxThreshold: number,
  textThreshold: number,
): Promise<DetectResponse> {
  const form = new FormData();
  form.append("image", image);
  form.append("queries", JSON.stringify(queries));
  form.append("box_threshold", String(boxThreshold));
  form.append("text_threshold", String(textThreshold));

  const res = await fetch(`${API_BASE}/detect`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }
  return res.json();
}

export async function getExamples(): Promise<ExampleMeta[]> {
  const res = await fetch(`${API_BASE}/examples`);
  if (!res.ok) throw new Error("Failed to fetch examples");
  return res.json();
}

export function getExampleImageUrl(id: string): string {
  return `${API_BASE}/examples/${id}`;
}
