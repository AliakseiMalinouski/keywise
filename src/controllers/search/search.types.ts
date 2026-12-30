import type { BestOffer, SourceResult } from '../../product/marketplaces/types.js';
import type {
  GameRating,
  GameRequirements,
} from '../../product/steam/steam.client.types.js';

export type WishlistGame = {
  appid: number;
  title: string | null;
  selected: boolean;
};

export type SearchResponse = {
  result: SourceResult[];
  best: BestOffer | null;
  rating: GameRating | null;
  requirements: GameRequirements | null;
  image?: string;
  wishlist?: WishlistGame[];
};
