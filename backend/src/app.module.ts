import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { FilesModule } from './files/files.module';
import { PermitsModule } from './permits/permits.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    FilesModule,
    PermitsModule, // <-- Ensure the new module is included here
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}