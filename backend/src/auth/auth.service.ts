import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt'; // <-- Import JwtService
import { User } from '@prisma/client'; // <-- Import the User type

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService, // <-- Inject JwtService
  ) {
    console.log('Auth Service is ALIVE!');
  }

  // New method to sign the JWT
  login(user: User) {
    const payload = { email: user.email, sub: user.id };
    return {
      accessToken: this.jwtService.sign(payload),
    };
  }

  async validateUser(details: {
    googleId: string;
    email: string;
    name: string;
    avatarUrl: string;
  }) {
    // ... the rest of the code is the same
    console.log('Validating user:', details.email);
    const user = await this.prisma.user.findUnique({
      where: { googleId: details.googleId },
    });

    if (user) {
      console.log('User found:', user.email);
      return user;
    }

    console.log('User not found, creating new user...');
    // If it's a new user, create an organization for them first
    const newOrganization = await this.prisma.organization.create({
      data: {
        name: `${details.name}'s Organization`,
      },
    });

    const newUser = await this.prisma.user.create({
      data: {
        googleId: details.googleId,
        email: details.email,
        name: details.name,
        avatarUrl: details.avatarUrl,
        organizationId: newOrganization.id,
        // In a real app, you would encrypt these tokens
        accessToken: 'dummy_access_token',
        refreshToken: 'dummy_refresh_token',
      },
    });
    return newUser;
  }
}