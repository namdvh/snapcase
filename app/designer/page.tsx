"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Canvas as FabricCanvas } from "fabric";
import { useEditorStore } from "@/lib/editor-store";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";

const EditorCanvas = dynamic(() => import("@/components/editor/Canvas"), { ssr: false });
const Toolbar = dynamic(() => import("@/components/editor/Toolbar"), { ssr: false });
const PropertyPanel = dynamic(() => import("@/components/editor/PropertyPanel"), { ssr: false });
const PhoneCase3D = dynamic(() => import("@/components/preview/PhoneCase3D"), { ssr: false });

export default function DesignerPage() {
  const [canvas, setCanvas] = useState<FabricCanvas | null>(null);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const {
    designTitle,
    setDesignTitle,
    thumbnailDataUrl,
    canvasJson,
    selectedPhoneModel,
    currentDesignId,
    setCurrentDesignId,
  } = useEditorStore();

  const handleCanvasReady = useCallback((c: FabricCanvas) => {
    setCanvas(c);
  }, []);

  async function handleSave() {
    if (!session) {
      router.push("/login");
      return;
    }
    if (!canvas) return;
    setSaving(true);
    setSaved(false);

    const canvasData = JSON.parse(canvasJson ?? "{}");
    const method = currentDesignId ? "PUT" : "POST";
    const url = currentDesignId ? `/api/designs/${currentDesignId}` : "/api/designs";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: designTitle,
        canvasData,
        thumbnailUrl: thumbnailDataUrl ?? "",
        phoneModel: selectedPhoneModel.id,
      }),
    });

    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setCurrentDesignId(data.id);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  }

  function handleUndo() {
    useEditorStore.temporal.getState().undo();
  }
  function handleRedo() {
    useEditorStore.temporal.getState().redo();
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      <Header />

      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2 bg-white border-b border-slate-200 shadow-sm shrink-0">
        <input
          type="text"
          value={designTitle}
          onChange={(e) => setDesignTitle(e.target.value)}
          className="w-48 px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="Design title..."
        />

        <div className="flex items-center gap-1 ml-auto">
          <button onClick={handleUndo} className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Undo">
            ↩ Undo
          </button>
          <button onClick={handleRedo} className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="Redo">
            ↪ Redo
          </button>

          {/* Edit / 3D toggle */}
          <div className="flex items-center gap-0.5 ml-3 p-0.5 bg-slate-100 rounded-lg border border-slate-200">
            <button
              onClick={() => setMode("edit")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === "edit" ? "bg-white shadow text-indigo-600" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => setMode("preview")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === "preview" ? "bg-white shadow text-indigo-600" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              📱 3D Preview
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className={`ml-3 px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${
              saved ? "bg-green-500 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"
            } disabled:opacity-50`}
          >
            {saving ? "Saving..." : saved ? "✓ Saved!" : session ? "💾 Save" : "🔐 Sign in to Save"}
          </button>
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex flex-1 overflow-hidden">
        {mode === "edit" ? (
          <>
            {/* Left toolbar */}
            <div className="w-56 shrink-0 p-4 overflow-y-auto border-r border-slate-200 bg-white">
              <Toolbar canvas={canvas} />
            </div>

            {/* Canvas area */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-auto bg-slate-100">
              <EditorCanvas onCanvasReady={handleCanvasReady} />
            </div>

            {/* Right property panel */}
            <div className="w-56 shrink-0 p-4 overflow-y-auto border-l border-slate-200 bg-white">
              <PropertyPanel canvas={canvas} />
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-hidden">
            <PhoneCase3D thumbnailDataUrl={thumbnailDataUrl} />
          </div>
        )}
      </div>
    </div>
  );
}
