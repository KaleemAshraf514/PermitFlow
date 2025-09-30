"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PermitsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermitsService = void 0;
const common_1 = require("@nestjs/common");
let PermitsService = PermitsService_1 = class PermitsService {
    constructor() {
        this.logger = new common_1.Logger(PermitsService_1.name);
    }
    async generatePdfs(payload) {
        const { htmlTemplate, mappings, spreadsheetData, selectedRows } = payload;
        const generatedPdfs = [];
        let browser = null;
        try {
            this.logger.log('--- 1. Launching Puppeteer browser... ---');
            const puppeteerModule = (await Promise.resolve().then(() => require('puppeteer')));
            const puppeteer = puppeteerModule.default;
            browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
            const dataToProcess = selectedRows
                .map((rowIndex) => spreadsheetData[rowIndex])
                .filter((row) => row != null);
            for (const [index, rowData] of dataToProcess.entries()) {
                this.logger.log(`--- 2. Processing permit ${index + 1}... ---`);
                const page = await browser.newPage();
                let finalHtml = htmlTemplate;
                for (const mapping of mappings) {
                    const dataValue = rowData[mapping.sheetHeader] || '';
                    const placeholderRegex = new RegExp(mapping.placeholder.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
                    finalHtml = finalHtml.replace(placeholderRegex, String(dataValue));
                }
                const fullPageHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body>${finalHtml}</body></html>`;
                this.logger.log(`--- 3. Loading HTML for permit ${index + 1}... ---`);
                await page.setContent(fullPageHtml, { waitUntil: 'networkidle0' });
                this.logger.log(`--- 4. Generating PDF for permit ${index + 1}... ---`);
                const pdfBytes = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '25px', right: '25px', bottom: '25px', left: '25px' } });
                const pdf = Buffer.isBuffer(pdfBytes) ? pdfBytes : Buffer.from(pdfBytes);
                if (pdf.length === 0) {
                    throw new common_1.InternalServerErrorException('Puppeteer created an empty PDF.');
                }
                generatedPdfs.push(pdf);
                await page.close();
                this.logger.log(`--- 5. Successfully generated PDF for permit ${index + 1}. ---`);
            }
            return generatedPdfs;
        }
        catch (error) {
            this.logger.error('--- 💥 FATAL BACKEND ERROR 💥 ---', error.stack);
            throw new common_1.InternalServerErrorException('Failed to generate PDFs.');
        }
        finally {
            if (browser) {
                await browser.close();
                this.logger.log('--- 6. Puppeteer browser closed. ---');
            }
        }
    }
};
exports.PermitsService = PermitsService;
exports.PermitsService = PermitsService = PermitsService_1 = __decorate([
    (0, common_1.Injectable)()
], PermitsService);
//# sourceMappingURL=permits.service.js.map