import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(user: User): {
        accessToken: string;
    };
    validateUser(details: {
        googleId: string;
        email: string;
        name: string;
        avatarUrl: string;
    }): Promise<{
        name: string;
        id: string;
        email: string;
        avatarUrl: string | null;
        googleId: string;
        accessToken: string;
        refreshToken: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
}
