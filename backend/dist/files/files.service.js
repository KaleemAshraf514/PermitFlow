"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const child_process_1 = require("child_process");
const fs = require("fs");
const path = require("path");
const uuid_1 = require("uuid");
let FilesService = class FilesService {
    constructor() {
        this.tempDir = path.join(__dirname, '..', '..', 'temp');
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }
    stageFile(fileBuffer, extension) {
        const fileId = `${(0, uuid_1.v4)()}.${extension}`;
        const filePath = path.join(this.tempDir, fileId);
        fs.writeFileSync(filePath, fileBuffer);
        console.log(`Staged file: ${fileId}`);
        return { fileId };
    }
    getSpreadsheetHeaders(fileId) {
        const filePath = path.join(this.tempDir, fileId);
        if (!fs.existsSync(filePath))
            throw new Error('Spreadsheet file not found.');
        const xlsx = require('xlsx');
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
        return jsonData[0];
    }
    async createProofHtml(masterTemplateId) {
        const tempInputPath = path.join(this.tempDir, masterTemplateId);
        const tempOutputPath = path.join(this.tempDir, `${(0, uuid_1.v4)()}.html`);
        return new Promise((resolve, reject) => {
            const command = `pandoc "${tempInputPath}" -f docx -t html --standalone --embed-resources --wrap=none -o "${tempOutputPath}"`;
            (0, child_process_1.exec)(command, (error, stdout, stderr) => {
                if (error) {
                    console.error(`Pandoc Error: ${stderr}`);
                    return reject(new common_1.InternalServerErrorException('Failed to convert document. Is Pandoc installed?'));
                }
                if (fs.existsSync(tempOutputPath)) {
                    const htmlContent = fs.readFileSync(tempOutputPath, 'utf-8');
                    fs.unlinkSync(tempOutputPath);
                    console.log(`Created proof HTML for ${masterTemplateId}`);
                    resolve(htmlContent);
                }
                else {
                    reject(new common_1.InternalServerErrorException('Conversion output file not found.'));
                }
            });
        });
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], FilesService);
//# sourceMappingURL=files.service.js.map