"use client";

import { useEffect, useRef, useCallback } from "react";
import { Canvas as FabricCanvas, Rect } from "fabric";
import { useEditorStore } from "@/lib/editor-store";

type CanvasProps = {
  onCanvasReady: (canvas: FabricCanvas) => void;
};

const CANVAS_WIDTH = 320;
const CANVAS_HEIGHT = 568;

function getThumb(canvas: FabricCanvas): string {
  return (canvas as unknown as { toDataURL: (opts: object) => string }).toDataURL({
    format: "jpeg",
    quality: 0.5,
    multiplier: 0.5,
  });
}

export default function EditorCanvas({ onCanvasReady }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const { selectedPhoneModel, setSelectedObjectId, setCanvasJson, setThumbnailDataUrl } = useEditorStore();

  const drawCaseMask = useCallback((canvas: FabricCanvas) => {
    const outline = new Rect({
      left: 0,
      top: 0,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      rx: 40,
      ry: 40,
      fill: "transparent",
      stroke: "#6366f1",
      strokeWidth: 3,
      strokeDashArray: [8, 4],
      selectable: false,
      evented: false,
    });
    canvas.add(outline);
    canvas.sendObjectToBack(outline);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      backgroundColor: "#ffffff",
      selection: true,
      preserveObjectStacking: true,
    });

    fabricRef.current = canvas;
    drawCaseMask(canvas);

    const onSelection = () => {
      const active = canvas.getActiveObject();
      setSelectedObjectId((active as { id?: string } | null)?.id ?? null);
    };
    const onSelectionCleared = () => setSelectedObjectId(null);
    const onModified = () => {
      setCanvasJson(JSON.stringify(canvas.toObject(["id"])));
      setThumbnailDataUrl(getThumb(canvas));
    };

    const disposers = [
      canvas.on("selection:created", onSelection),
      canvas.on("selection:updated", onSelection),
      canvas.on("selection:cleared", onSelectionCleared),
      canvas.on("object:modified", onModified),
      canvas.on("object:added", onModified),
    ];

    onCanvasReady(canvas);

    return () => {
      disposers.forEach((d) => d());
      canvas.dispose();
      fabricRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!fabricRef.current) return;
    fabricRef.current.renderAll();
  }, [selectedPhoneModel]);

  return (
    <div className="relative flex items-center justify-center">
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          boxShadow: "0 0 0 8px #1e293b, 0 0 0 12px #334155, 0 25px 50px -12px rgba(0,0,0,0.5)",
          borderRadius: "2.5rem",
        }}
      />
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-6 bg-slate-800 rounded-full z-20 pointer-events-none" />
      <canvas
        ref={canvasRef}
        className="rounded-[2.5rem] cursor-crosshair"
        style={{ display: "block" }}
      />
    </div>
  );
}
