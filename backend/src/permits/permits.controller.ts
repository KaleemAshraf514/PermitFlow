import { Controller, Post, Body, Res, BadRequestException } from '@nestjs/common';
import { PermitsService } from './permits.service';
import { Response } from 'express';
import * as archiver from 'archiver';

@Controller('permits')
export class PermitsController {
    constructor(private readonly permitsService: PermitsService) {}

    @Post('generate')
    async generatePermits(@Body() payload: any, @Res() res: Response) {
        // --- THIS IS THE FINAL, CORRECT CHECKLIST ---
        if (
            !payload || 
            !payload.htmlTemplate || 
            !payload.spreadsheetData || 
            !payload.selectedRows ||
            !payload.mappings // <-- This check is critical
        ) {
            throw new BadRequestException('Invalid or incomplete payload for permit generation.');
        }
        // ------------------------------------------

        const pdfBuffers = await this.permitsService.generatePdfs(payload);
        if (pdfBuffers.length === 0) { throw new BadRequestException('No PDFs were generated.'); }

        if (pdfBuffers.length > 3) {
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', 'attachment; filename="permits.zip"');
            const archive = archiver('zip', { zlib: { level: 9 } });
            archive.pipe(res);
            pdfBuffers.forEach((buffer, index) => {
                archive.append(buffer, { name: `permit_${index + 1}.pdf` });
            });
            await archive.finalize();
        } else {
            res.setHeader('Content-Type', 'application/json');
            res.send({
                files: pdfBuffers.map(buffer => buffer.toString('base64'))
            });
        }
    }
}