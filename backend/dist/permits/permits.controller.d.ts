import { PermitsService } from './permits.service';
import { Response } from 'express';
export declare class PermitsController {
    private readonly permitsService;
    constructor(permitsService: PermitsService);
    generatePermits(payload: any, res: Response): Promise<void>;
}
