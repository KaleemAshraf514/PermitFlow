'use client';

// Imports
import { DndContext, useDraggable, DragOverlay, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';
import { RowSelector } from '@/components/custom/RowSelector';

// --- HELPER COMPONENTS ---
function DraggableHeader({ header }: { header: string }) {
    const { attributes, listeners, setNodeRef } = useDraggable({ id: header });
    return ( <div ref={setNodeRef} {...listeners} {...attributes} className="p-2.5 mb-2 rounded-lg border bg-secondary text-secondary-foreground cursor-grab active:cursor-grabbing hover:bg-secondary/80 shadow-sm transition-colors">{header}</div> );
}
function DraggableHeaderOverlay({ header }: { header: string }) {
    return ( <div className="p-2.5 rounded-lg border bg-primary text-primary-foreground shadow-xl ring-1 ring-primary/30">{header}</div> );
}

// --- DYNAMIC IMPORT for Editor ---
const EditorComponent = dynamic(() => import('@/components/custom/Editor'), {  ssr: false, loading: () => <p>Loading Editor...</p> });

// --- MAIN PAGE COMPONENT ---
export default function MappingPage() {
  const router = useRouter();
  const { spreadsheetHeaders, masterTemplateId, addMapping, mappings, spreadsheetFile: storedSpreadsheetFile, templateHtmlPreview } = useAppStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editorInstance, setEditorInstance] = useState<any>(null);
  const [isRowSelectorOpen, setIsRowSelectorOpen] = useState(false);
  const [spreadsheetData, setSpreadsheetData] = useState<any[]>([]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    if (storedSpreadsheetFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
            const data = e.target?.result;
            const xlsx = require('xlsx');
            const workbook = xlsx.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const json = xlsx.utils.sheet_to_json(worksheet);
            setSpreadsheetData(json);
        } catch (error) { toast.error("Failed to read spreadsheet."); }
      };
      reader.readAsArrayBuffer(storedSpreadsheetFile);
    }
  }, [storedSpreadsheetFile]);
  
  useEffect(() => {
    if (!masterTemplateId) { router.push('/dashboard'); }
  }, [masterTemplateId, router]);
  // Dismiss any lingering loading toasts when entering the mapping page
  useEffect(() => {
    toast.dismiss();
  }, []);

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);
  
  const handleDragEnd = (event: DragEndEvent) => {
    const header = event.active.id as string;
    const placeholder = `{{${header.replace(/\s+/g, '_')}}}`;
    const insertEvent = new CustomEvent('insert-placeholder', { detail: { text: placeholder } });
    window.dispatchEvent(insertEvent);
    addMapping({ id: placeholder, placeholder, sheetHeader: header });
    setActiveId(null);
  };
  
  const handleGenerate = async (selectedIndices: number[]) => {
    if (!editorInstance) {
      toast.error("Editor not ready.");
      return;
    }
    
    setIsRowSelectorOpen(false);
    const genToastId = toast.loading("Generating your permits...");

    const htmlTemplate = editorInstance.getData();
    
    try {
        const response = await fetch('http://localhost:3001/permits/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                htmlTemplate,
                mappings,
                spreadsheetData,
                selectedRows: selectedIndices,
            }),
        });
        if (!response.ok) {
            const errorResult = await response.json();
            throw new Error(errorResult.message || 'Failed to generate permits.');
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/zip')) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'permits.zip';
            a.click();
            a.remove();
            toast.success("Permits downloaded!", { id: genToastId });
        } else {
            const result = await response.json();
            if (result.files) {
                result.files.forEach((base64Pdf: string, index: number) => {
                    const byteCharacters = atob(base64Pdf);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) { byteNumbers[i] = byteCharacters.charCodeAt(i); }
                    const byteArray = new Uint8Array(byteNumbers);
                    const blob = new Blob([byteArray], { type: 'application/pdf' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `permit_${index + 1}.pdf`;
                    a.click();
                    a.remove();
                });
                toast.success(`${result.files.length} permits downloaded!`, { id: genToastId });
            }
        }
    } catch (error: any) {
        toast.error(error.message, { id: genToastId });
    }
  };

  const sidebarContent = (
    <>
      <h2 className="text-lg font-semibold mb-4">Spreadsheet Columns</h2>
      <p className="text-sm text-muted-foreground mb-4">Click in the document, then drag and drop a column.</p>
      {spreadsheetHeaders.map((header) => (<DraggableHeader key={header} header={header} />))}
    </>
  );

  const mainContent = (
    <div className="w-full h-full">
      <div className="border rounded-2xl shadow-sm p-4 md:p-6 bg-white dark:bg-white text-black">
        <CKEditor
          data={templateHtmlPreview}
          onReady={(editor: any) => {
              setEditorInstance(editor);
          }}
        />
      </div>
    </div>
  );

  return (
    <>
        <DndContext 
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveId(null)}
        >
            <MappingLayout
              sidebar={sidebarContent}
              mainContent={mainContent}
              isGenerateDisabled={mappings.length === 0}
              onGenerateClick={() => setIsRowSelectorOpen(true)}
            />
            <DragOverlay>
                {activeId ? <DraggableHeaderOverlay header={activeId} /> : null}
            </DragOverlay>
        </DndContext>
        <RowSelector
            isOpen={isRowSelectorOpen}
            onClose={() => setIsRowSelectorOpen(false)}
            headers={spreadsheetHeaders}
            data={spreadsheetData}
            onGenerate={handleGenerate}
        />
    </>
  );
}

// --- LAYOUT AND CKEDITOR WRAPPER COMPONENTS ---
function MappingLayout({ sidebar, mainContent, isGenerateDisabled, onGenerateClick }: any) {
    return (
        <div className="flex flex-col h-screen bg-gradient-to-b from-background to-muted/40 dark:to-muted/20">
            <header className="p-4 md:p-5 border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/60 flex justify-between items-center flex-shrink-0">
                <h1 className="text-2xl font-bold">
                  <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                    Map Your Data
                  </span>
                </h1>
                <Button size="lg" disabled={isGenerateDisabled} onClick={onGenerateClick}>Generate Permits</Button>
            </header>
            <div className="grid grid-cols-4 flex-grow overflow-hidden">
                <aside className="col-span-1 p-4 md:p-5 border-r bg-muted/40 overflow-y-auto">{sidebar}</aside>
                <main className="col-span-3 overflow-y-auto p-4 md:p-6">{mainContent}</main>
            </div>
        </div>
    );
}
const CKEditor = ({ data, onReady }: { data: string, onReady: (editor: any) => void }) => {
    const editorRef = useRef<any>(null);
    const { CKEditor, ClassicEditor } = editorRef.current || {};
    const [isLoaded, setIsLoaded] = useState(false);
    useEffect(() => {
        editorRef.current = {
            CKEditor: require('@ckeditor/ckeditor5-react').CKEditor,
            ClassicEditor: require('@ckeditor/ckeditor5-build-classic')
        };
        setIsLoaded(true);
    }, []);
    if (!isLoaded) return <div>Loading Editor...</div>;
    return (
        <CKEditor
            editor={ClassicEditor}
            data={data}
            onReady={(editor: any) => {
                onReady(editor);
                const handleInsertEvent = (event: Event) => {
                    const customEvent = event as CustomEvent;
                    const { text } = customEvent.detail;
                    if (text && editor) {
                        editor.model.change((writer: any) => {
                            const insertPosition = editor.model.document.selection.getFirstPosition();
                            writer.insertText(text, insertPosition);
                        });
                    }
                };
                window.addEventListener('insert-placeholder', handleInsertEvent);
            }}
        />
    );
};