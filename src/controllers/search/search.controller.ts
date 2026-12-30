import {
  BadRequestException,
  Controller,
  Get,
  Header,
  Query,
} from '@nestjs/common';

import { CONTENT_SECURITY_POLICY } from '../../infrastructure/csp/index.js';
import { parseSearchRegion } from '../../product/marketplaces/regions.js';
import { parseReviewLanguages } from '../../product/steam/index.js';
import { SearchService } from './search.service.js';

@Controller('search')
export class SearchController {
  constructor(private readonly service: SearchService) {}

  @Get()
  @Header('Cache-Control', 'private, max-age=300')
  @Header('Content-Security-Policy', CONTENT_SECURITY_POLICY)
  search(
    @Query('q') query?: string,
    @Query('region') region?: string,
    @Query('steam') steam?: string,
    @Query('reviewLang') reviewLang?: string,
  ) {
    const q = query?.trim();

    if (!q) {
      throw new BadRequestException('Query parameter "q" is required');
    }

    return this.service.search(
      q,
      parseSearchRegion(region),
      steam?.trim() || undefined,
      parseReviewLanguages(reviewLang),
    );
  }
}
