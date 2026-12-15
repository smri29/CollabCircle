import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response as ExpressResponse } from 'express';
import type { BoloyChatRequest, BoloyChatResponse } from './boloy.types';

@Injectable()
export class BoloyService {
  private readonly logger = new Logger(BoloyService.name);
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly organizationId: string;
  private readonly timeoutMs: number;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config
      .get<string>('BOLOY_BASE_URL', 'https://boloy.onrender.com')
      .replace(/\/$/, '');
    this.token = this.config.get<string>('BOLOY_INTERNAL_TOKEN', '');
    this.organizationId = this.config.get<string>(
      'BOLOY_ORGANIZATION_ID',
      'collabcircle',
    );
    this.timeoutMs =
      Number(this.config.get<string>('BOLOY_TIMEOUT_MS', '120000')) || 120000;
  }

  private assertConfigured() {
    if (!this.token) {
      this.logger.error('Boloy token is not configured.');
      throw new ServiceUnavailableException('Boloy is not configured.');
    }
  }

  private async request(path: string, init: RequestInit) {
    this.assertConfigured();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await fetch(`${this.baseUrl}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Boloy-Token': this.token,
          ...init.headers,
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new GatewayTimeoutException('Boloy took too long to respond.');
      }
      this.logger.warn(
        `Boloy request failed: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
      throw new ServiceUnavailableException(
        'Boloy is temporarily unavailable.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  private async parseResponse(response: globalThis.Response): Promise<unknown> {
    const text = await response.text();
    if (!response.ok) {
      this.logger.warn(`Boloy returned HTTP ${response.status}.`);
      if (response.status === 429)
        throw new ServiceUnavailableException(
          'Boloy is receiving too many requests.',
        );
      throw new BadGatewayException('Boloy could not answer this request.');
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new BadGatewayException('Boloy returned an invalid response.');
    }
  }

  private normalizeResponse(
    body: unknown,
    conversationId: string,
  ): BoloyChatResponse {
    const record = body as Record<string, unknown> | null;
    const answer =
      typeof record?.answer === 'string'
        ? record.answer
        : typeof record?.response === 'string'
          ? record.response
          : typeof record?.message === 'string'
            ? record.message
            : '';
    if (!answer.trim())
      throw new BadGatewayException('Boloy returned an empty answer.');
    const rawCitations = Array.isArray(record?.citations)
      ? record.citations
      : [];
    const citations = rawCitations.flatMap((citation) => {
      if (!citation || typeof citation !== 'object') return [];
      const item = citation as Record<string, unknown>;
      const source =
        typeof item.source === 'string'
          ? item.source
          : typeof item.title === 'string'
            ? item.title
            : '';
      if (!source) return [];
      return [
        {
          source,
          ...(typeof item.page === 'number' ? { page: item.page } : {}),
        },
      ];
    });
    return { answer, citations, conversation_id: conversationId };
  }

  async chat(payload: BoloyChatRequest) {
    const response = await this.request('/v1/chat', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        organization_id: this.organizationId,
      }),
    });
    return this.normalizeResponse(
      await this.parseResponse(response),
      payload.conversation_id,
    );
  }

  async stream(payload: BoloyChatRequest, clientResponse: ExpressResponse) {
    this.assertConfigured();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const upstream = await fetch(`${this.baseUrl}/v1/chat/stream`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Accept: 'text/event-stream',
          'Content-Type': 'application/json',
          'X-Boloy-Token': this.token,
        },
        body: JSON.stringify({
          ...payload,
          organization_id: this.organizationId,
        }),
      });
      if (!upstream.ok || !upstream.body) {
        this.logger.warn(`Boloy stream returned HTTP ${upstream.status}.`);
        throw new BadGatewayException('Boloy streaming is unavailable.');
      }
      clientResponse.status(200);
      clientResponse.setHeader(
        'Content-Type',
        upstream.headers.get('content-type') ?? 'text/event-stream',
      );
      clientResponse.setHeader('Cache-Control', 'no-cache, no-transform');
      clientResponse.setHeader('Connection', 'keep-alive');
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          clientResponse.write(decoder.decode(value, { stream: true }));
        }
      } finally {
        reader.releaseLock();
      }
      clientResponse.end();
    } catch (error) {
      if (clientResponse.headersSent) {
        clientResponse.end();
        return;
      }
      if (error instanceof Error && error.name === 'AbortError')
        throw new GatewayTimeoutException('Boloy took too long to respond.');
      throw error instanceof BadGatewayException
        ? error
        : new ServiceUnavailableException(
            'Boloy streaming is temporarily unavailable.',
          );
    } finally {
      clearTimeout(timeout);
    }
  }

  async health() {
    const response = await this.request('/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return this.parseResponse(response);
  }

  async ready() {
    const response = await this.request('/ready', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return this.parseResponse(response);
  }
}
