"use client";

export default function AboutMethod() {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-zinc-700 max-h-[70vh] overflow-y-auto pr-1">
      {/* The Problem */}
      <section>
        <h3 className="font-semibold text-zinc-900 mb-1.5">The Problem with Closed-Set Detection</h3>
        <p>
          Traditional object detectors like YOLO and Faster R-CNN are trained on a fixed vocabulary of classes (e.g., &quot;person&quot;, &quot;car&quot;, &quot;dog&quot;). Detecting anything outside that vocabulary requires collecting labeled data, retraining the entire model, and redeploying — a cycle that takes days to weeks for any new object category. This makes them impractical for rapidly changing real-world use cases.
        </p>
      </section>

      {/* Architecture */}
      <section>
        <h3 className="font-semibold text-zinc-900 mb-1.5">How Grounding DINO Works</h3>
        <p className="mb-3">
          Grounding DINO (Liu et al., 2023) fuses a vision backbone with a language model to enable phrase grounding at inference time. The architecture has three main components:
        </p>

        {/* SVG Diagram */}
        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 mb-3 overflow-x-auto">
          <svg viewBox="0 0 560 160" className="w-full max-w-[560px] mx-auto font-mono text-[11px]">
            {/* Image box */}
            <rect x="10" y="50" width="90" height="40" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
            <text x="55" y="74" textAnchor="middle" fill="#075985" fontWeight="600">Image</text>

            {/* Image Encoder */}
            <rect x="130" y="30" width="110" height="80" rx="6" fill="#F0FDF4" stroke="#16A34A" strokeWidth="1.5" />
            <text x="185" y="65" textAnchor="middle" fill="#166534" fontWeight="600">Image</text>
            <text x="185" y="80" textAnchor="middle" fill="#166534" fontWeight="600">Encoder</text>
            <text x="185" y="95" textAnchor="middle" fill="#16A34A" fontSize="9">(Swin-T)</text>

            {/* Text Query box */}
            <rect x="10" y="110" width="90" height="40" rx="6" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" />
            <text x="55" y="129" textAnchor="middle" fill="#713F12" fontWeight="600">Text</text>
            <text x="55" y="143" textAnchor="middle" fill="#713F12" fontWeight="600">Query</text>

            {/* Text Encoder */}
            <rect x="130" y="110" width="110" height="40" rx="6" fill="#FFF7ED" stroke="#EA580C" strokeWidth="1.5" />
            <text x="185" y="128" textAnchor="middle" fill="#7C2D12" fontWeight="600">Text Encoder</text>
            <text x="185" y="141" textAnchor="middle" fill="#EA580C" fontSize="9">(BERT)</text>

            {/* Cross-Modal Fusion */}
            <rect x="275" y="40" width="130" height="80" rx="6" fill="#FAF5FF" stroke="#9333EA" strokeWidth="1.5" />
            <text x="340" y="72" textAnchor="middle" fill="#6B21A8" fontWeight="600">Cross-Modal</text>
            <text x="340" y="87" textAnchor="middle" fill="#6B21A8" fontWeight="600">Fusion</text>
            <text x="340" y="102" textAnchor="middle" fill="#9333EA" fontSize="9">(Deformable DETR)</text>

            {/* Output */}
            <rect x="445" y="40" width="100" height="80" rx="6" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.5" />
            <text x="495" y="72" textAnchor="middle" fill="#9F1239" fontWeight="600">Boxes +</text>
            <text x="495" y="87" textAnchor="middle" fill="#9F1239" fontWeight="600">Phrase</text>
            <text x="495" y="102" textAnchor="middle" fill="#9F1239" fontWeight="600">Grounding</text>

            {/* Arrows */}
            <line x1="100" y1="70" x2="130" y2="70" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#arr)" />
            <line x1="100" y1="130" x2="130" y2="130" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#arr)" />
            <line x1="240" y1="70" x2="275" y2="80" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#arr)" />
            <line x1="240" y1="130" x2="275" y2="100" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#arr)" />
            <line x1="405" y1="80" x2="445" y2="80" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#arr)" />

            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#94A3B8" />
              </marker>
            </defs>
          </svg>
        </div>

        <p>
          The image backbone (Swin Transformer) extracts visual features. BERT encodes the text query. A feature enhancer performs bidirectional cross-attention — letting image tokens attend to text and vice versa — so the model understands which image regions correspond to which phrases. The resulting fused representations feed into a detection head that predicts box coordinates and phrase-grounding scores simultaneously.
        </p>
      </section>

      {/* Why it matters */}
      <section>
        <h3 className="font-semibold text-zinc-900 mb-1.5">Why This Matters</h3>
        <ul className="list-disc list-inside space-y-1 text-zinc-600">
          <li>Zero-shot generalization: detects any described object without retraining</li>
          <li>Dramatically reduces the data labeling bottleneck for new categories</li>
          <li>Enables deployment in dynamic environments where object vocabularies change frequently</li>
          <li>Pretrained on large image-caption datasets, giving strong out-of-the-box performance</li>
        </ul>
      </section>

      {/* Limitations */}
      <section>
        <h3 className="font-semibold text-zinc-900 mb-1.5">Limitations</h3>
        <ul className="list-disc list-inside space-y-1 text-zinc-600">
          <li>Performance degrades on very abstract or relational queries (&quot;the leftmost object&quot;)</li>
          <li>Slower inference than single-pass detectors like YOLOv8 (due to language encoding)</li>
          <li>Struggles with fine-grained visual differences without domain-specific fine-tuning</li>
          <li>Phrase grounding quality depends heavily on query phrasing specificity</li>
        </ul>
      </section>

      {/* Citation */}
      <section>
        <h3 className="font-semibold text-zinc-900 mb-1.5">Reference</h3>
        <p className="font-mono text-xs bg-zinc-100 rounded-lg p-3 text-zinc-600 leading-relaxed">
          Liu, S., Zeng, Z., Ren, T., Li, F., Zhang, H., Yang, J., ... & Zhang, L. (2023).{" "}
          <em>Grounding DINO: Marrying DINO with Grounded Pre-Training for Open-Set Object Detection.</em>{" "}
          arXiv:2303.05499.
        </p>
      </section>
    </div>
  );
}
