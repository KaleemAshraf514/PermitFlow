import { FilesService } from './files.service';
export declare class FilesController {
    private readonly filesService;
    constructor(filesService: FilesService);
    stageSpreadsheet(file: Express.Multer.File): {
        message: string;
        spreadsheetId: string;
        headers: string[];
    };
    stageTemplate(file: Express.Multer.File): Promise<{
        message: string;
        masterTemplateId: string;
        htmlPreview: string;
    }>;
}
