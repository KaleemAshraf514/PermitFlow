interface Mapping {
    placeholder: string;
    sheetHeader: string;
}
interface GenerationPayload {
    htmlTemplate: string;
    mappings: Mapping[];
    spreadsheetData: any[];
    selectedRows: number[];
}
export declare class PermitsService {
    private readonly logger;
    generatePdfs(payload: GenerationPayload): Promise<Buffer[]>;
}
export {};
