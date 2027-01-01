import { afterEach, describe, expect, it, vi } from 'vitest';

import { CheapSharkClient } from '../cheapshark/index.js';
import { NexardaClient } from './nexarda.client.js';

describe('NexardaClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns an empty list when CheapShark has no Steam app id', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const client = createClient(async () => null);

    await expect(client.search('unknown', { region: 'pl' })).resolves.toEqual(
      [],
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns an empty list when NEXARDA does not know the Steam app', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({ success: false, code: 'game_not_found' }),
      ),
    );

    await expect(
      createClient().search('doom', { region: 'pl' }),
    ).resolves.toEqual([]);
  });

  it('maps available PC offers, sorted by price', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('/find')) {
        expect(url).toContain('steam=2183900');
        return jsonResponse({ game: { id: 2263 } });
      }

      expect(url).toContain('id=2263');
      expect(url).toContain('currency=USD');
      return jsonResponse({
        info: { name: 'Space Marine 2' },
        prices: {
          currency: 'USD',
          list: [
            item({
              store: 'Eneba',
              price: 12.81,
              url: 'https://nexarda.co/plg/1',
            }),
            item({
              store: 'Difmark',
              price: 9.18,
              url: 'https://nexarda.co/plg/2',
            }),
            item({ store: 'Out', price: -1, url: 'https://nexarda.co/plg/3' }),
            item({
              store: 'Missing',
              price: -99,
              available: false,
              url: 'https://nexarda.co/plg/4',
            }),
            item({
              store: 'Sony',
              price: 5,
              platform: 'PlayStation',
              url: 'https://nexarda.co/plg/5',
            }),
            item({
              store: 'Fanatical',
              official: true,
              price: 20,
              edition: '2-Year Anniversary Edition',
              url: 'https://nexarda.co/plg/6',
            }),
          ],
        },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      createClient().search('space marine 2', { region: 'us' }),
    ).resolves.toEqual([
      {
        source: 'Difmark',
        title: 'Space Marine 2',
        url: 'https://nexarda.co/plg/2',
        region: 'us',
        price: { amount: 9.18, currency: 'USD' },
        isKeyshop: true,
      },
      {
        source: 'Eneba',
        title: 'Space Marine 2',
        url: 'https://nexarda.co/plg/1',
        region: 'us',
        price: { amount: 12.81, currency: 'USD' },
        isKeyshop: true,
      },
      {
        source: 'Fanatical',
        title: 'Space Marine 2 — 2-Year Anniversary Edition',
        url: 'https://nexarda.co/plg/6',
        region: 'us',
        price: { amount: 20, currency: 'USD' },
        isKeyshop: false,
      },
    ]);
  });

  it('requests EUR for regions whose currency NEXARDA does not support', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('/find')) {
        return jsonResponse({ game: { id: 1 } });
      }

      expect(url).toContain('currency=EUR');
      return jsonResponse({
        info: { name: 'Game' },
        prices: {
          currency: 'EUR',
          list: [
            item({
              store: 'Eneba',
              price: 10,
              url: 'https://nexarda.co/plg/1',
            }),
          ],
        },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const offers = await createClient().search('game', { region: 'pl' });

    expect(offers[0]?.price).toEqual({ amount: 10, currency: 'EUR' });
  });

  it('returns an empty list when NEXARDA fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500 }) as Response),
    );

    await expect(
      createClient().search('doom', { region: 'pl' }),
    ).resolves.toEqual([]);
  });
});

function createClient(
  findSteamAppId: () => Promise<string | null> = async () => '2183900',
): NexardaClient {
  return new NexardaClient({ findSteamAppId } as unknown as CheapSharkClient);
}

function item({
  store,
  price,
  url,
  available = true,
  platform = 'Steam',
  edition = 'Standard Edition',
  official,
}: {
  store: string;
  price: number;
  url: string;
  available?: boolean;
  platform?: string;
  edition?: string;
  official?: boolean;
}) {
  return {
    store: { name: store, official },
    price,
    url,
    available,
    platform,
    edition,
  };
}

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    json: async () => body,
  } as Response;
}
