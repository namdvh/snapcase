import { create } from "zustand";
import { temporal } from "zundo";

export type PhoneModel = {
  id: string;
  name: string;
  width: number;
  height: number;
  borderRadius: number;
};

export const PHONE_MODELS: PhoneModel[] = [
  { id: "iphone-15", name: "iPhone 15", width: 390, height: 844, borderRadius: 45 },
  { id: "iphone-15-pro", name: "iPhone 15 Pro", width: 393, height: 852, borderRadius: 47 },
  { id: "iphone-16", name: "iPhone 16", width: 390, height: 844, borderRadius: 47 },
  { id: "samsung-s24", name: "Samsung Galaxy S24", width: 360, height: 780, borderRadius: 40 },
  { id: "pixel-9", name: "Google Pixel 9", width: 412, height: 892, borderRadius: 40 },
];

type EditorState = {
  selectedPhoneModel: PhoneModel;
  selectedObjectId: string | null;
  canvasJson: string | null;
  thumbnailDataUrl: string | null;
  designTitle: string;
  isSaving: boolean;
  currentDesignId: string | null;

  setPhoneModel: (model: PhoneModel) => void;
  setSelectedObjectId: (id: string | null) => void;
  setCanvasJson: (json: string) => void;
  setThumbnailDataUrl: (url: string) => void;
  setDesignTitle: (title: string) => void;
  setIsSaving: (saving: boolean) => void;
  setCurrentDesignId: (id: string | null) => void;
};

export const useEditorStore = create<EditorState>()(
  temporal(
    (set) => ({
      selectedPhoneModel: PHONE_MODELS[0],
      selectedObjectId: null,
      canvasJson: null,
      thumbnailDataUrl: null,
      designTitle: "Untitled Design",
      isSaving: false,
      currentDesignId: null,

      setPhoneModel: (model) => set({ selectedPhoneModel: model }),
      setSelectedObjectId: (id) => set({ selectedObjectId: id }),
      setCanvasJson: (json) => set({ canvasJson: json }),
      setThumbnailDataUrl: (url) => set({ thumbnailDataUrl: url }),
      setDesignTitle: (title) => set({ designTitle: title }),
      setIsSaving: (saving) => set({ isSaving: saving }),
      setCurrentDesignId: (id) => set({ currentDesignId: id }),
    }),
    {
      partialize: (state) => ({ canvasJson: state.canvasJson }),
    }
  )
);
