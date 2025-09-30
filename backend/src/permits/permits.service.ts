import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
/**
 * Use dynamic import for Puppeteer (ESM-only) while keeping strong types
 */
type Puppeteer = typeof import('puppeteer');
type PuppeteerBrowser = import('puppeteer').Browser;

interface Mapping { placeholder: string; sheetHeader: string; }
interface GenerationPayload {
    htmlTemplate: string;
    mappings: Mapping[];
    spreadsheetData: any[];
    selectedRows: number[];
}

@Injectable()
export class PermitsService {
  private readonly logger = new Logger(PermitsService.name);

  async generatePdfs(payload: GenerationPayload): Promise<Buffer[]> {
    const { htmlTemplate, mappings, spreadsheetData, selectedRows } = payload;
    const generatedPdfs: Buffer[] = [];
    let browser: PuppeteerBrowser | null = null;
    try {
        this.logger.log('--- 1. Launching Puppeteer browser... ---');
        const puppeteerModule = (await import('puppeteer')) as unknown as { default: Puppeteer };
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
            if (pdf.length === 0) { throw new InternalServerErrorException('Puppeteer created an empty PDF.'); }
            generatedPdfs.push(pdf);
            await page.close();
            this.logger.log(`--- 5. Successfully generated PDF for permit ${index + 1}. ---`);
        }
        return generatedPdfs;
    } catch (error) {
        this.logger.error('--- 💥 FATAL BACKEND ERROR 💥 ---', error.stack);
        throw new InternalServerErrorException('Failed to generate PDFs.');
    } finally {
        if (browser) {
            await browser.close();
            this.logger.log('--- 6. Puppeteer browser closed. ---');
        }
    }
  }
}