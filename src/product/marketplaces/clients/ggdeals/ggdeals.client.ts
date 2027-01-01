import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';

import { DEFAULT_SEARCH_REGION } from '../../regions.js';
import { clientsParams } from '../../params.js';
import { parseAmount } from '../../utils/index.js';
import { CheapSharkClient } from '../cheapshark/index.js';
import type { MarketplaceClient, Offer, SearchOptions } from '../../types.js';

const { pricesUrl, userAgent } = clientsParams.ggdeals;

type GgDealsPrices = {
  currentRetail?: string | null;
  currentKeyshops?: string | null;
  currency?: string;
};

type GgDealsPriceKind = 'retail' | 'keyshops';

type GgDealsGame = {
  title?: string;
  url?: string;
  prices?: GgDealsPrices;
};

type GgDealsResponse = {
  success?: boolean;
  data?: Record<string, GgDealsGame | null>;
};

@Injectable()
export class GgDealsClient implements MarketplaceClient {
  readonly source = 'gg.deals' as const;
  private readonly logger = new Logger(GgDealsClient.name);

  constructor(
    private readonly config: ConfigService,
    private readonly cheapshark: CheapSharkClient,
  ) {}

  async search(query: string, options: SearchOptions): Promise<Offer[]> {
    const apiKey = this.config.get<string>('GGDEALS_API_KEY')?.trim();
    if (!apiKey) {
      this.logger.warn('GGDEALS_API_KEY is not set');
      return [];
    }

    try {
      const steamAppId = await this.cheapshark.findSteamAppId(query);
      if (!steamAppId) {
        return [];
      }

      const region =
        options.region ||
        this.config.get<string>('GGDEALS_REGION')?.trim() ||
        DEFAULT_SEARCH_REGION;
      const url = new URL(pricesUrl);
      url.searchParams.set('key', apiKey);
      url.searchParams.set('ids', steamAppId);
      url.searchParams.set('region', region);

      const payload = await this.getJson<GgDealsResponse>(url);
      const game = payload.data?.[steamAppId];
      if (!game?.url || !game.title) {
        return [];
      }

      return [
        this.toOffer(game, 'retail', region),
        this.toOffer(game, 'keyshops', region),
      ].filter((offer): offer is Offer => offer !== null);
    } catch (error) {
      this.logger.warn(`GG.deals search failed: ${String(error)}`);
      return [];
    }
  }

  private toOffer(
    game: GgDealsGame,
    kind: GgDealsPriceKind,
    region: string,
  ): Offer | null {
    const rawPrice =
      kind === 'keyshops'
        ? game.prices?.currentKeyshops
        : game.prices?.currentRetail;
    if (!rawPrice || !game.title || !game.url) {
      return null;
    }

    const amount = parseAmount(rawPrice);
    if (amount === null) {
      return null;
    }

    return {
      source: `GG.deals ${kind}`,
      title: game.title,
      url: game.url,
      region,
      price: {
        amount,
        currency: game.prices?.currency ?? 'EUR',
      },
      isKeyshop: kind === 'keyshops',
    };
  }

  private async getJson<T>(url: URL): Promise<T> {
    const response = await fetch(url, {
      headers: { 'User-Agent': userAgent },
    });

    if (!response.ok) {
      throw new Error(`GG.deals responded ${response.status}`);
    }

    return (await response.json()) as T;
  }
}
