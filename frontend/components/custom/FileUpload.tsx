'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File as FileIcon, CheckCircle2 } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  uploadedFile: File | null;
  title: string;
  description: string;
}

export function FileUpload({ onFileUpload, uploadedFile, title, description }: FileUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  return (
    <section className="mt-6">
      <div className="border bg-card text-card-foreground rounded-2xl shadow-sm hover:shadow-md transition-shadow p-6 sm:p-8">
        <header className="space-y-1">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight">
            <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
              {title}
            </span>
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </header>

        {uploadedFile ? (
          <div className="mt-5 flex items-center justify-center p-8 border-2 border-dashed rounded-xl bg-emerald-50/60 border-emerald-300">
            <div className="text-center text-emerald-700">
              <CheckCircle2 className="mx-auto h-12 w-12" />
              <p className="mt-2 font-semibold">{uploadedFile.name}</p>
              <p className="text-sm">Upload complete!</p>
            </div>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={`mt-5 flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all outline-none
            ${isDragActive
              ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
              : 'border-border hover:bg-accent/40 hover:border-accent'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex items-center justify-center size-14 rounded-full bg-muted/70 text-muted-foreground">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {isDragActive ? 'Drop the file here…' : "Drag and drop your file here, or click to browse"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}