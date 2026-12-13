import { BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BoloyService } from './boloy.service';

describe('BoloyService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  function createService() {
    const config = {
      get: jest.fn(
        (key: string, fallback: string) =>
          ({
            BOLOY_BASE_URL: 'https://boloy.example',
            BOLOY_INTERNAL_TOKEN: 'server-secret',
            BOLOY_ORGANIZATION_ID: 'collabcircle',
            BOLOY_TIMEOUT_MS: '1000',
          })[key] ?? fallback,
      ),
    } as unknown as ConfigService;
    return new BoloyService(config);
  }

  it('forwards the organization and server token without exposing the token in the result', async () => {
    const service = createService();
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ answer: 'Hello', citations: [] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    global.fetch = fetchMock;

    const result = await service.chat({
      message: 'Hi',
      language: 'auto',
      conversation_id: 'conversation-1',
      history: [],
    });

    expect(result).toEqual({
      answer: 'Hello',
      citations: [],
      conversation_id: 'conversation-1',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://boloy.example/v1/chat',
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-Boloy-Token': 'server-secret' }),
      }),
    );
    const requestInit = fetchMock.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toMatchObject({
      organization_id: 'collabcircle',
    });
    expect(JSON.stringify(result)).not.toContain('server-secret');
  });

  it('rejects malformed provider responses', async () => {
    const service = createService();
    global.fetch = jest
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ answer: '' }), { status: 200 }),
      );

    await expect(
      service.chat({
        message: 'Hi',
        language: 'auto',
        conversation_id: 'conversation-1',
        history: [],
      }),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });
});
