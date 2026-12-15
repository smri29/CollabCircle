import { Module } from '@nestjs/common';
import { BoloyController } from './boloy.controller';
import { BoloyService } from './boloy.service';

@Module({ controllers: [BoloyController], providers: [BoloyService] })
export class BoloyModule {}
