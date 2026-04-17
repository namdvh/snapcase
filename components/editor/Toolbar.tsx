"use client";

import { useRef } from "react";
import { Canvas as FabricCanvas, FabricText, FabricImage, Rect, Circle, Triangle } from "fabric";
import { useEditorStore, PHONE_MODELS } from "@/lib/editor-store";

type ToolbarProps = {
  canvas: FabricCanvas | null;
};

const PRESET_COLORS = [
  "#ffffff", "#000000", "#ef4444", "#f97316", "#eab308",
  "#22c55e", "#06b6d4", "#6366f1", "#a855f7", "#ec4899",
];

function getThumb(canvas: FabricCanvas): string {
  return (canvas as unknown as { toDataURL: (opts: object) => string }).toDataURL({
    format: "jpeg", quality: 0.5, multiplier: 0.5,
  });
}

export default function Toolbar({ canvas }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { selectedPhoneModel, setPhoneModel, setCanvasJson, setThumbnailDataUrl } = useEditorStore();

  function saveState() {
    if (!canvas) return;
    setCanvasJson(JSON.stringify(canvas.toObject(["id"])));
    setThumbnailDataUrl(getThumb(canvas));
  }

  function addText() {
    if (!canvas) return;
    const text = new FabricText("Edit me", {
      left: 80, top: 240, fontSize: 28, fontFamily: "Arial", fill: "#1e293b",
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  }

  function addRect() {
    if (!canvas) return;
    const rect = new Rect({ left: 80, top: 180, width: 160, height: 100, fill: "#6366f1", rx: 12, ry: 12 });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
  }

  function addCircle() {
    if (!canvas) return;
    const circle = new Circle({ left: 100, top: 200, radius: 60, fill: "#a855f7" });
    canvas.add(circle);
    canvas.setActiveObject(circle);
    canvas.renderAll();
  }

  function addTriangle() {
    if (!canvas) return;
    const tri = new Triangle({ left: 90, top: 180, width: 140, height: 140, fill: "#f97316" });
    canvas.add(tri);
    canvas.setActiveObject(tri);
    canvas.renderAll();
  }

  function setBackground(color: string) {
    if (!canvas) return;
    canvas.backgroundColor = color;
    canvas.renderAll();
    saveState();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!canvas || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    const url = URL.createObjectURL(file);
    const img = await FabricImage.fromURL(url, { crossOrigin: "anonymous" });
    const scale = Math.min(280 / (img.width ?? 1), 480 / (img.height ?? 1));
    img.scale(scale);
    img.set({ left: 20, top: 40 });
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.renderAll();
    e.target.value = "";
  }

  function deleteSelected() {
    if (!canvas) return;
    canvas.getActiveObjects().forEach((obj) => canvas.remove(obj));
    canvas.discardActiveObject();
    canvas.renderAll();
    saveState();
  }

  function bringForward() {
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (obj) { canvas.bringObjectForward(obj); canvas.renderAll(); }
  }

  function sendBackward() {
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (obj) { canvas.sendObjectBackwards(obj); canvas.renderAll(); }
  }

  return (
    <div className="flex flex-col gap-4 w-48">
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone Model</p>
        <select
          value={selectedPhoneModel.id}
          onChange={(e) => {
            const m = PHONE_MODELS.find((m) => m.id === e.target.value);
            if (m) setPhoneModel(m);
          }}
          className="w-full text-sm px-2 py-1.5 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {PHONE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Add Elements</p>
        <div className="grid grid-cols-2 gap-2">
          <ToolBtn icon="T" label="Text" onClick={addText} />
          <ToolBtn icon="▭" label="Rect" onClick={addRect} />
          <ToolBtn icon="●" label="Circle" onClick={addCircle} />
          <ToolBtn icon="▲" label="Triangle" onClick={addTriangle} />
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          🖼️ Upload Image
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Background</p>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setBackground(color)}
              className="w-7 h-7 rounded-md border border-slate-300 hover:scale-110 transition-transform"
              style={{ background: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Arrange</p>
        <div className="grid grid-cols-2 gap-2">
          <ToolBtn icon="↑" label="Forward" onClick={bringForward} />
          <ToolBtn icon="↓" label="Back" onClick={sendBackward} />
        </div>
        <button onClick={deleteSelected} className="mt-2 w-full px-3 py-2 text-sm font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
          🗑 Delete Selected
        </button>
      </div>
    </div>
  );
}

function ToolBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-0.5 px-2 py-2.5 text-xs font-medium bg-slate-50 text-slate-700 rounded-lg hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 transition-colors"
    >
      <span className="text-base leading-none">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
