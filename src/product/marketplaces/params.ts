const USER_AGENT = 'keywise/0.0.1 (https://github.com/AliakseiMalinouski/keywise)';

export const clientsParams = {
  cheapshark: {
    api: 'https://www.cheapshark.com/api/1.0',
    userAgent: USER_AGENT,
    gameCacheTtlMs: 5 * 60 * 1000,
  },
  ggdeals: {
    pricesUrl: 'https://api.gg.deals/v1/prices/by-steam-app-id/',
    userAgent: USER_AGENT,
  },
  itad: {
    api: 'https://api.isthereanydeal.com',
    userAgent: USER_AGENT,
  },
  nexarda: {
    api: 'https://www.nexarda.com/api/v3',
    userAgent: USER_AGENT,
    supportedCurrencies: new Set(['EUR', 'USD', 'GBP']),
    fallbackCurrency: 'EUR',
    consolePlatform: /^(playstation|xbox|nintendo)/i,
    standardEdition: 'Standard Edition',
  },
} as const;
