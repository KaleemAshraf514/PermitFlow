import { create } from 'zustand';

export interface Mapping {
  id: string;
  placeholder: string;
  sheetHeader: string;
}

interface AppState {
  spreadsheetId: string | null;
  masterTemplateId: string | null;
  spreadsheetHeaders: string[];
  spreadsheetFile: File | null;
  templateHtmlPreview: string; // The "Proof" HTML
  mappings: Mapping[];
  setSpreadsheetData: (id: string | null, headers: string[], file?: File | null) => void;
  setTemplateData: (id: string | null, htmlPreview: string) => void;
  addMapping: (mapping: Mapping) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  spreadsheetId: null,
  masterTemplateId: null,
  spreadsheetHeaders: [],
  spreadsheetFile: null,
  templateHtmlPreview: '',
  mappings: [],
  setSpreadsheetData: (id, headers, file = null) =>
    set({
      spreadsheetId: id,
      spreadsheetHeaders: headers,
      spreadsheetFile: file,
    }),
  setTemplateData: (id, htmlPreview) =>
    set({ masterTemplateId: id, templateHtmlPreview: htmlPreview, mappings: [] }), // Reset mappings on new template
  addMapping: (newMapping) =>
    set((state) => ({
      mappings: state.mappings.find((m) => m.placeholder === newMapping.placeholder)
        ? state.mappings
        : [...state.mappings, newMapping],
    })),
}));