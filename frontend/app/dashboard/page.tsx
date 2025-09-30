'use client';

import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUpload } from '@/components/custom/FileUpload';
import { toast } from 'sonner';
import { useAppStore } from '@/lib/store';
 
export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState('Loading...');
  const [spreadsheetFile, setSpreadsheetFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  
  const { setSpreadsheetData, setTemplateData } = useAppStore();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) router.push('/');
    else {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserEmail(payload.email);
      } catch (error) {
        localStorage.removeItem('accessToken');
        router.push('/');
      }
    }
  }, [router]);

  const handleSpreadsheetUpload = async (file: File) => {
    setSpreadsheetFile(file);
    const formData = new FormData();
    formData.append('file', file);
    const uploadToastId = toast.loading('Uploading spreadsheet...');
    try {
      const response = await fetch('http://localhost:3001/files/stage-spreadsheet', {
        method: 'POST', body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      
      setSpreadsheetData(result.spreadsheetId, result.headers, file);
      toast.success('Spreadsheet uploaded!', { id: uploadToastId });
    } catch (error: any) {
      toast.error(error.message, { id: uploadToastId });
      setSpreadsheetFile(null);
    }
  };

  const handleTemplateUpload = async (file: File) => {
    setTemplateFile(file);
    const formData = new FormData();
    formData.append('file', file);
    const uploadToastId = toast.loading('Uploading and processing template...');
    try {
      const response = await fetch('http://localhost:3001/files/stage-template', {
        method: 'POST', body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      
      setTemplateData(result.masterTemplateId, result.htmlPreview);
      toast.success('Template processed for preview!', { id: uploadToastId });
    } catch (error: any) {
      toast.error(error.message, { id: uploadToastId });
      setTemplateFile(null);
    }
  };
  
  const handleProceedToMapping = () => {
    toast.dismiss();
    router.push('/mapping');
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/40 dark:to-muted/20 py-12 px-4">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                PermitFlow Dashboard
              </span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome, <span className="font-medium">{userEmail}</span>
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            Log Out
          </Button>
        </header>

        <section className="grid gap-6">
          <FileUpload
            title="Step 1: Upload Beneficiary Data"
            description="Upload an Excel file (.xlsx) containing beneficiary information."
            uploadedFile={spreadsheetFile}
            onFileUpload={handleSpreadsheetUpload}
          />

          <FileUpload
            title="Step 2: Upload Permit Template"
            description="Upload a Word document (.docx) to use as your permit template."
            uploadedFile={templateFile}
            onFileUpload={handleTemplateUpload}
          />
        </section>

        <div className="mt-8 flex justify-center">
          <Button
            size="lg"
            disabled={!spreadsheetFile || !templateFile}
            onClick={handleProceedToMapping}
            className="min-w-56"
          >
            Proceed to Mapping
          </Button>
        </div>
      </div>
    </main>
  );
}