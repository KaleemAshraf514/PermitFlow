import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleStrategy } from './google.strategy';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt'; // <-- Import JwtModule
import { ConfigModule, ConfigService } from '@nestjs/config'; // <-- Import Config
import { JwtStrategy } from './jwt.strategy'; // <-- Import JwtStrategy

@Module({
  imports: [
    PrismaModule,
    // Configure the JWT Module
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' }, // Token expires in 1 day
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, JwtStrategy], // <-- Add JwtStrategy
})
export class AuthModule {}