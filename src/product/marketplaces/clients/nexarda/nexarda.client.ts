import { Injectable, Logger } from '@nestjs/common';

import { regionCurrency } from '../../regions.js';
import { OFFERS_PER_SOURCE_LIMIT } from '../../limits.js';
import { clientsParams } from '../../params.js';
import type { MarketplaceClient, Offer, SearchOptions } from '../../types.js';
import { CheapSharkClient } from '../cheapshark/index.js';

const {
  api,
  userAgent,
  supportedCurrencies,
  fallbackCurrency,
  consolePlatform,
  standardEdition,
} = clientsParams.nexarda;

type NexardaFindResponse = {
  game?: { id?: number };
};

type NexardaPriceItem = {
  url?: string;
  store?: { name?: string; official?: boolean };
  edition?: string;
  platform?: string;
  available?: boolean;
  price?: number;
};

type NexardaPricesResponse = {
  info?: { name?: string };
  prices?: {
    currency?: string;
    list?: NexardaPriceItem[];
  };
};

@Injectable()
export class NexardaClient implements MarketplaceClient {
  readonly source = 'nexarda' as const;
  private readonly logger = new Logger(NexardaClient.name);

  constructor(private readonly cheapshark: CheapSharkClient) {}

  async search(query: string, options: SearchOptions): Promise<Offer[]> {
    try {
      const steamAppId = await this.cheapshark.findSteamAppId(query);
      if (!steamAppId) {
        return [];
      }

      const gameId = await this.findGameId(steamAppId);
      if (gameId === null) {
        return [];
      }

      const wanted = regionCurrency(options.region);
      const currency = supportedCurrencies.has(wanted)
        ? wanted
        : fallbackCurrency;
      const payload = await this.getJson<NexardaPricesResponse>(
        `${api}/prices?type=game&id=${gameId}&currency=${currency}`,
      );

      return this.toOffers(payload, options.region);
    } catch (error) {
      this.logger.warn(`NEXARDA search failed: ${String(error)}`);
      return [];
    }
  }

  private async findGameId(steamAppId: string): Promise<number | null> {
    const payload = await this.getJson<NexardaFindResponse>(
      `${api}/find?steam=${encodeURIComponent(steamAppId)}&output=json`,
    );

    return payload.game?.id ?? null;
  }

  private toOffers(payload: NexardaPricesResponse, region: string): Offer[] {
    const name = payload.info?.name;
    const currency = payload.prices?.currency;
    if (!name || !currency) {
      return [];
    }

    return (payload.prices?.list ?? [])
      .map((item) => this.toOffer(item, name, currency, region))
      .filter((offer): offer is Offer => offer !== null)
      .sort((left, right) => left.price.amount - right.price.amount)
      .slice(0, OFFERS_PER_SOURCE_LIMIT);
  }

  private toOffer(
    item: NexardaPriceItem,
    name: string,
    currency: string,
    region: string,
  ): Offer | null {
    const store = item.store?.name;
    const amount = item.price;

    // NEXARDA marks missing prices with -99 and out-of-stock with -1.
    if (
      !item.available ||
      !store ||
      !item.url ||
      amount === undefined ||
      amount <= 0 ||
      (item.platform && consolePlatform.test(item.platform))
    ) {
      return null;
    }

    return {
      source: store,
      title:
        item.edition && item.edition !== standardEdition
          ? `${name} — ${item.edition}`
          : name,
      url: item.url,
      region,
      price: { amount, currency },
      isKeyshop: item.store?.official !== true,
    };
  }

  private async getJson<T>(url: string): Promise<T> {
    const response = await fetch(url, {
      headers: { 'User-Agent': userAgent },
    });

    if (!response.ok) {
      throw new Error(`NEXARDA responded ${response.status}`);
    }

    return (await response.json()) as T;
  }
}
