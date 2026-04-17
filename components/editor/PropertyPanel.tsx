"use client";

import { useEffect, useState } from "react";
import { Canvas as FabricCanvas, FabricText } from "fabric";
import { useEditorStore } from "@/lib/editor-store";

type Props = {
  canvas: FabricCanvas | null;
};

type ObjProps = {
  fill: string;
  opacity: number;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  text?: string;
  angle: number;
  left: number;
  top: number;
};

const FONTS = ["Arial", "Georgia", "Courier New", "Impact", "Verdana", "Comic Sans MS", "Times New Roman"];

function getThumb(canvas: FabricCanvas): string {
  return (canvas as unknown as { toDataURL: (opts: object) => string }).toDataURL({
    format: "jpeg", quality: 0.5, multiplier: 0.5,
  });
}

export default function PropertyPanel({ canvas }: Props) {
  const [props, setProps] = useState<ObjProps | null>(null);
  const [isText, setIsText] = useState(false);
  const { setCanvasJson, setThumbnailDataUrl } = useEditorStore();

  function syncProps() {
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (!obj) { setProps(null); return; }
    const isTextObj = obj.type === "text" || obj.type === "i-text";
    setIsText(isTextObj);
    setProps({
      fill: (obj.fill as string) ?? "#000000",
      opacity: Math.round((obj.opacity ?? 1) * 100),
      fontSize: isTextObj ? (obj as FabricText).fontSize : undefined,
      fontFamily: isTextObj ? (obj as FabricText).fontFamily : undefined,
      fontWeight: isTextObj ? String((obj as FabricText).fontWeight ?? "normal") : undefined,
      fontStyle: isTextObj ? ((obj as FabricText).fontStyle ?? "normal") : undefined,
      text: isTextObj ? (obj as FabricText).text : undefined,
      angle: Math.round(obj.angle ?? 0),
      left: Math.round(obj.left ?? 0),
      top: Math.round(obj.top ?? 0),
    });
  }

  useEffect(() => {
    if (!canvas) return;
    const disposers = [
      canvas.on("selection:created", syncProps),
      canvas.on("selection:updated", syncProps),
      canvas.on("selection:cleared", () => setProps(null)),
      canvas.on("object:modified", syncProps),
    ];
    return () => disposers.forEach((d) => d());
  }, [canvas]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateProp(key: string, value: unknown) {
    if (!canvas || !props) return;
    const obj = canvas.getActiveObject();
    if (!obj) return;
    obj.set(key, value);
    obj.setCoords();
    canvas.requestRenderAll();
    syncProps();
    setCanvasJson(JSON.stringify(canvas.toObject(["id"])));
    setThumbnailDataUrl(getThumb(canvas));
  }

  const L = "block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1";
  const I = "w-full px-2 py-1.5 border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400";

  if (!props) {
    return (
      <div className="w-48">
        <p className="text-xs text-slate-400 text-center mt-8 px-4">Select an element to edit its properties</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 w-48 overflow-y-auto">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Properties</p>

      {isText && props.text !== undefined && (
        <div>
          <label className={L}>Text</label>
          <textarea value={props.text} onChange={(e) => updateProp("text", e.target.value)} className={`${I} resize-none h-16`} />
        </div>
      )}

      <div>
        <label className={L}>Color</label>
        <div className="flex items-center gap-2">
          <input type="color"
            value={props.fill.startsWith("#") ? props.fill : "#000000"}
            onChange={(e) => updateProp("fill", e.target.value)}
            className="w-8 h-8 rounded border border-slate-200 cursor-pointer"
          />
          <span className="text-sm text-slate-600 font-mono">{props.fill}</span>
        </div>
      </div>

      <div>
        <label className={L}>Opacity — {props.opacity}%</label>
        <input type="range" min={0} max={100} value={props.opacity}
          onChange={(e) => updateProp("opacity", parseInt(e.target.value) / 100)}
          className="w-full accent-indigo-600" />
      </div>

      {isText && (
        <>
          <div>
            <label className={L}>Font</label>
            <select value={props.fontFamily ?? "Arial"} onChange={(e) => updateProp("fontFamily", e.target.value)} className={I}>
              {FONTS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className={L}>Size</label>
            <input type="number" min={8} max={120} value={props.fontSize ?? 24}
              onChange={(e) => updateProp("fontSize", parseInt(e.target.value))}
              className={I} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => updateProp("fontWeight", props.fontWeight === "bold" ? "normal" : "bold")}
              className={`flex-1 py-1.5 text-sm font-bold rounded-lg border transition-colors ${props.fontWeight === "bold" ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
            >B</button>
            <button
              onClick={() => updateProp("fontStyle", props.fontStyle === "italic" ? "normal" : "italic")}
              className={`flex-1 py-1.5 text-sm italic rounded-lg border transition-colors ${props.fontStyle === "italic" ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
            >I</button>
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-2">
        {(["left", "top"] as const).map((k) => (
          <div key={k}>
            <label className={L}>{k.toUpperCase()}</label>
            <input type="number" value={k === "left" ? props.left : props.top}
              onChange={(e) => updateProp(k, parseInt(e.target.value))}
              className={I} />
          </div>
        ))}
      </div>

      <div>
        <label className={L}>Rotation — {props.angle}°</label>
        <input type="range" min={0} max={360} value={props.angle}
          onChange={(e) => updateProp("angle", parseInt(e.target.value))}
          className="w-full accent-indigo-600" />
      </div>
    </div>
  );
}
