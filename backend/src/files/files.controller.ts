import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('stage-spreadsheet')
  @UseInterceptors(FileInterceptor('file'))
  stageSpreadsheet(@UploadedFile() file: Express.Multer.File) {
    const { fileId } = this.filesService.stageFile(file.buffer, 'xlsx');
    const headers = this.filesService.getSpreadsheetHeaders(fileId);
    return {
      message: 'Spreadsheet staged successfully!',
      spreadsheetId: fileId,
      headers: headers,
    };
  }

  @Post('stage-template')
  @UseInterceptors(FileInterceptor('file'))
  async stageTemplate(@UploadedFile() file: Express.Multer.File) {
    const { fileId } = this.filesService.stageFile(file.buffer, 'docx');
    const htmlPreview = await this.filesService.createProofHtml(fileId);
    return {
      message: 'Template staged successfully!',
      masterTemplateId: fileId,
      htmlPreview: htmlPreview,
    };
  }
}