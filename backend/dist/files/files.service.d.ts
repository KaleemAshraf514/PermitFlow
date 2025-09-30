export declare class FilesService {
    private readonly tempDir;
    constructor();
    stageFile(fileBuffer: Buffer, extension: 'xlsx' | 'docx'): {
        fileId: string;
    };
    getSpreadsheetHeaders(fileId: string): string[];
    createProofHtml(masterTemplateId: string): Promise<string>;
}
