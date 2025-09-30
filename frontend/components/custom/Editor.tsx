'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import DOMPurify from 'dompurify';

const EditorComponent: React.FC = () => {
  const { templateHtmlPreview } = useAppStore();
  const editorRef = useRef<{ CKEditor: any; ClassicEditor: any } | null>(null);
  const [isEditorLoaded, setIsEditorLoaded] = useState(false);
  const editorInstanceRef = useRef<any | null>(null);

  const sanitizedHtml = DOMPurify.sanitize(templateHtmlPreview);

  useEffect(() => {
    const classicModule = require('@ckeditor/ckeditor5-build-classic');
    editorRef.current = {
      CKEditor: require('@ckeditor/ckeditor5-react').CKEditor,
      ClassicEditor: classicModule?.default ?? classicModule,
    };
    setIsEditorLoaded(true);
  }, []);

  useEffect(() => {
    const handleInsertEvent = (event: Event) => {
      const customEvent = event as CustomEvent;
      const detail = (customEvent.detail || {}) as { text?: string };
      const text = detail.text;
      const editor = editorInstanceRef.current;
      if (text && editor) {
        editor.model.change((writer: any) => {
          const insertPosition = editor.model.document.selection.getFirstPosition();
          if (insertPosition) {
            writer.insertText(text, insertPosition);
          }
        });
      }
    };
    window.addEventListener('insert-placeholder', handleInsertEvent);
    return () => {
      window.removeEventListener('insert-placeholder', handleInsertEvent);
    };
  }, []);

  useEffect(() => {
    // Sync editor when the template changes after initial mount
    if (!editorInstanceRef.current) return;
    const safe = DOMPurify.sanitize(templateHtmlPreview || '');
    try {
      editorInstanceRef.current.setData(safe);
    } catch (e) {
      // Editor might be mid-destroy during fast navigations; ignore
      console.warn('CKEditor setData failed:', e);
    }
  }, [templateHtmlPreview]);
  if (!isEditorLoaded || !editorRef.current) return <div>Initializing Editor...</div>;
  const { CKEditor, ClassicEditor } = editorRef.current;

  return (
    <div className="prose max-w-none w-full h-full">
      <CKEditor
        editor={ClassicEditor}
        data={sanitizedHtml}
        onReady={(editor: any) => {
          console.log('CKEditor is ready.');
          editorInstanceRef.current = editor;
        }}
      />
    </div>
  );
};

export default EditorComponent;