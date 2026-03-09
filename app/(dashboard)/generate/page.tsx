"use client";

import { useState } from "react";
import { GenerateForm } from "@/components/hooks/generate-form";
import { HookResults } from "@/components/hooks/hook-results";
import type { GeneratedHook } from "@/types/database";

interface ResultState {
  hooks: GeneratedHook[];
  hookSetId: string;
  productName: string;
  niche: string;
  platform: string;
  tone: string;
}

export default function GeneratePage() {
  const [results, setResults] = useState<ResultState | null>(null);

  // The form collects field values; we need them passed back with results
  // We use a wrapper approach: form calls onResults with hooks + metadata
  function handleResults(
    hooks: GeneratedHook[],
    hookSetId: string,
    meta: { productName: string; niche: string; platform: string; tone: string }
  ) {
    setResults({ hooks, hookSetId, ...meta });
  }

  if (results) {
    return (
      <div className="max-w-3xl">
        <HookResults
          hooks={results.hooks}
          hookSetId={results.hookSetId}
          productName={results.productName}
          niche={results.niche}
          platform={results.platform}
          tone={results.tone}
          onReset={() => setResults(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <GenerateFormWithMeta onResults={handleResults} />
    </div>
  );
}

// Wrapper that captures form metadata alongside the hooks
function GenerateFormWithMeta({
  onResults,
}: {
  onResults: (
    hooks: GeneratedHook[],
    hookSetId: string,
    meta: { productName: string; niche: string; platform: string; tone: string }
  ) => void;
}) {
  const [meta, setMeta] = useState({
    productName: "",
    niche: "",
    platform: "",
    tone: "",
  });

  return (
    <GenerateForm
      onResults={(hooks, hookSetId) => onResults(hooks, hookSetId, meta)}
      onMetaChange={setMeta}
    />
  );
}
