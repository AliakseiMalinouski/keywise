import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import {
  CheapSharkClient,
  GgDealsClient,
  ItadClient,
  NexardaClient,
} from './marketplaces/clients/index.js';
import { SearchController, SearchService } from './controllers/search/index.js';
import { SteamClient } from './steam/index.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
  ],
  controllers: [SearchController],
  providers: [
    CheapSharkClient,
    GgDealsClient,
    ItadClient,
    NexardaClient,
    SteamClient,
    SearchService,
  ],
})
export class AppModule {}
