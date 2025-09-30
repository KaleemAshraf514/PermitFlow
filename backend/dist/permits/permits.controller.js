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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermitsController = void 0;
const common_1 = require("@nestjs/common");
const permits_service_1 = require("./permits.service");
const archiver = require("archiver");
let PermitsController = class PermitsController {
    constructor(permitsService) {
        this.permitsService = permitsService;
    }
    async generatePermits(payload, res) {
        if (!payload ||
            !payload.htmlTemplate ||
            !payload.spreadsheetData ||
            !payload.selectedRows ||
            !payload.mappings) {
            throw new common_1.BadRequestException('Invalid or incomplete payload for permit generation.');
        }
        const pdfBuffers = await this.permitsService.generatePdfs(payload);
        if (pdfBuffers.length === 0) {
            throw new common_1.BadRequestException('No PDFs were generated.');
        }
        if (pdfBuffers.length > 3) {
            res.setHeader('Content-Type', 'application/zip');
            res.setHeader('Content-Disposition', 'attachment; filename="permits.zip"');
            const archive = archiver('zip', { zlib: { level: 9 } });
            archive.pipe(res);
            pdfBuffers.forEach((buffer, index) => {
                archive.append(buffer, { name: `permit_${index + 1}.pdf` });
            });
            await archive.finalize();
        }
        else {
            res.setHeader('Content-Type', 'application/json');
            res.send({
                files: pdfBuffers.map(buffer => buffer.toString('base64'))
            });
        }
    }
};
exports.PermitsController = PermitsController;
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PermitsController.prototype, "generatePermits", null);
exports.PermitsController = PermitsController = __decorate([
    (0, common_1.Controller)('permits'),
    __metadata("design:paramtypes", [permits_service_1.PermitsService])
], PermitsController);
//# sourceMappingURL=permits.controller.js.map