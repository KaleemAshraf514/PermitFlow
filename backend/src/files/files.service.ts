import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  private readonly tempDir = path.join(__dirname, '..', '..', 'temp');

  constructor() {
    // Ensure the main temp directory exists
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  // --- SPREADSHEET HANDLING ---
  stageFile(fileBuffer: Buffer, extension: 'xlsx' | 'docx'): { fileId: string } {
    const fileId = `${uuidv4()}.${extension}`;
    const filePath = path.join(this.tempDir, fileId);
    fs.writeFileSync(filePath, fileBuffer);
    console.log(`Staged file: ${fileId}`);
    return { fileId };
  }

  getSpreadsheetHeaders(fileId: string): string[] {
    const filePath = path.join(this.tempDir, fileId);
    if (!fs.existsSync(filePath)) throw new Error('Spreadsheet file not found.');
    
    const xlsx = require('xlsx');
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
    
    return jsonData[0] as string[]; // Return the first row as headers
  }

  // --- TEMPLATE HANDLING ---
  async createProofHtml(masterTemplateId: string): Promise<string> {
    const tempInputPath = path.join(this.tempDir, masterTemplateId);
    const tempOutputPath = path.join(this.tempDir, `${uuidv4()}.html`);

    return new Promise((resolve, reject) => {
      const command = `pandoc "${tempInputPath}" -f docx -t html --standalone --embed-resources --wrap=none -o "${tempOutputPath}"`;

      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error(`Pandoc Error: ${stderr}`);
          return reject(new InternalServerErrorException('Failed to convert document. Is Pandoc installed?'));
        }
        if (fs.existsSync(tempOutputPath)) {
          const htmlContent = fs.readFileSync(tempOutputPath, 'utf-8');
          fs.unlinkSync(tempOutputPath); // Clean up the temp HTML file
          console.log(`Created proof HTML for ${masterTemplateId}`);
          resolve(htmlContent);
        } else {
          reject(new InternalServerErrorException('Conversion output file not found.'));
        }
      });
    });
  }
}