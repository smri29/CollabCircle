import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  TooManyRequestsException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { BoloyChatDto } from './boloy.dto';
import { BoloyService } from './boloy.service';

type RateEntry = { count: number; resetAt: number };

@Controller('boloy')
export class BoloyController {
  private readonly requests = new Map<string, RateEntry>();

  constructor(private readonly boloy: BoloyService) {}

  private checkRateLimit(request: Request) {
    const key = request.ip || request.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const current = this.requests.get(key);
    if (!current || current.resetAt <= now) {
      this.requests.set(key, { count: 1, resetAt: now + 60_000 });
      return;
    }
    if (current.count >= 20)
      throw new TooManyRequestsException('Too many chat requests.');
    current.count += 1;
  }

  @Post('chat')
  async chat(@Req() request: Request, @Body() dto: BoloyChatDto) {
    this.checkRateLimit(request);
    return this.boloy.chat(dto);
  }

  @Post('chat/stream')
  async stream(
    @Req() request: Request,
    @Body() dto: BoloyChatDto,
    @Res() response: Response,
  ) {
    try {
      this.checkRateLimit(request);
    } catch {
      response.status(429).json({ message: 'Too many chat requests.' });
      return;
    }
    return this.boloy.stream(dto, response);
  }

  @Get('health')
  health() {
    return this.boloy.health();
  }

  @Get('ready')
  ready() {
    return this.boloy.ready();
  }
}
