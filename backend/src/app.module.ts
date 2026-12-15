import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { ElearnModule } from './elearn/elearn.module';
import { PrismaModule } from './prisma/prisma.module';
import { BoloyModule } from './boloy/boloy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    AuthModule,
    ElearnModule,
    BoloyModule,
  ],
})
export class AppModule {}
