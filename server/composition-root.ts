import { ChatWithAssistant } from "./application/ai/ChatWithAssistant";
import { GetCryptoGlobal, GetCryptoMarkets, GetCryptoOrderBook } from "./application/market/GetCrypto";
import { GetEarningsCalendar, GetEconCalendar } from "./application/market/GetCalendar";
import { GetEarningsHistory } from "./application/market/GetEarningsHistory";
import { GetInsiderTransactions, GetShortVolume } from "./application/market/GetFilings";
import { GetHistory } from "./application/market/GetHistory";
import { GetMacro } from "./application/market/GetMacro";
import { GetHeatmap, GetScreener, GetSectors } from "./application/market/GetMarketViews";
import { GetMarketRows } from "./application/market/GetMarketRows";
import { GetNews } from "./application/market/GetNews";
import { GetOptionChain } from "./application/market/GetOptionChain";
import { GetQuotes } from "./application/market/GetQuotes";
import { GetRecap } from "./application/market/GetRecap";
import { GetStatus } from "./application/market/GetStatus";
import {
  AddTransaction,
  CreatePortfolio,
  DeletePortfolio,
  DeleteTransaction,
  GetPositions,
  ListPortfolios,
  ListTransactions,
} from "./application/portfolio/PortfolioUseCases";
import { SearchSymbols } from "./application/market/SearchSymbols";
import { readEnv } from "./infrastructure/config/env";
import { AnthropicChat } from "./infrastructure/ai/AnthropicChat";
import { MemoryCache } from "./infrastructure/cache/MemoryCache";
import { HistoryResolver } from "./infrastructure/market/HistoryResolver";
import {
  CryptoGlobalResolverImpl,
  CryptoMarketsResolverImpl,
  CryptoOrderBookResolverImpl,
  EarningsCalendarResolverImpl,
  EarningsHistoryResolverImpl,
  EconCalendarResolverImpl,
  InsiderResolverImpl,
  MacroSeriesResolverImpl,
  MarketScanResolverImpl,
  NewsResolverImpl,
  OptionsResolverImpl,
  SearchResolverImpl,
  ShortVolumeResolverImpl,
} from "./infrastructure/market/OtherResolvers";
import { QuoteResolver } from "./infrastructure/market/QuoteResolver";
import { ProviderHealthTracker } from "./infrastructure/observability/ProviderHealthTracker";
import { BunSqlitePortfolioRepository } from "./infrastructure/persistence/BunSqlitePortfolioRepository";

const env = readEnv();
const cache = new MemoryCache();
const health = new ProviderHealthTracker();

const quoteResolver = new QuoteResolver(health);
const historyResolver = new HistoryResolver(health);
const searchResolver = new SearchResolverImpl(health);
const newsResolver = new NewsResolverImpl(health);
const optionsResolver = new OptionsResolverImpl(health);
const cryptoMarketsResolver = new CryptoMarketsResolverImpl(health);
const cryptoGlobalResolver = new CryptoGlobalResolverImpl(health);
const cryptoOrderBookResolver = new CryptoOrderBookResolverImpl(health);
const macroResolver = new MacroSeriesResolverImpl(health);
const marketScanResolver = new MarketScanResolverImpl(health);
const econCalendarResolver = new EconCalendarResolverImpl(health);
const earningsCalendarResolver = new EarningsCalendarResolverImpl(health);
const earningsHistoryResolver = new EarningsHistoryResolverImpl(health);
const shortVolumeResolver = new ShortVolumeResolverImpl(health);
const insiderResolver = new InsiderResolverImpl(health);

const getQuotes = new GetQuotes(cache, quoteResolver);
const getHistory = new GetHistory(cache, historyResolver);
const getNews = new GetNews(cache, newsResolver);
const getMarketRows = new GetMarketRows(cache, marketScanResolver, macroResolver);
const getMacro = new GetMacro(cache, macroResolver, getQuotes);
const getRecap = new GetRecap(cache, macroResolver, getQuotes, getMarketRows, getNews);

const portfolioRepository = new BunSqlitePortfolioRepository(env.dataDir);
const ai = new AnthropicChat({
  apiKey: env.anthropicApiKey,
  baseURL: env.anthropicBaseUrl,
  model: env.anthropicModel,
});

export const useCases = {
  market: {
    getQuotes,
    getHistory,
    searchSymbols: new SearchSymbols(cache, searchResolver),
    getNews,
    getOptionChain: new GetOptionChain(cache, optionsResolver),
    getCryptoMarkets: new GetCryptoMarkets(cache, cryptoMarketsResolver),
    getCryptoGlobal: new GetCryptoGlobal(cache, cryptoGlobalResolver),
    getCryptoOrderBook: new GetCryptoOrderBook(cache, cryptoOrderBookResolver),
    getMacro,
    getMarketRows,
    getHeatmap: new GetHeatmap(getMarketRows),
    getScreener: new GetScreener(getMarketRows),
    getSectors: new GetSectors(getMarketRows),
    getRecap,
    getEconCalendar: new GetEconCalendar(cache, econCalendarResolver),
    getEarningsCalendar: new GetEarningsCalendar(cache, earningsCalendarResolver),
    getEarningsHistory: new GetEarningsHistory(cache, earningsHistoryResolver, historyResolver),
    getShortVolume: new GetShortVolume(cache, shortVolumeResolver),
    getInsiderTransactions: new GetInsiderTransactions(cache, insiderResolver),
    getStatus: new GetStatus(health, ai.available),
  },
  portfolio: {
    listPortfolios: new ListPortfolios(portfolioRepository),
    createPortfolio: new CreatePortfolio(portfolioRepository),
    deletePortfolio: new DeletePortfolio(portfolioRepository),
    listTransactions: new ListTransactions(portfolioRepository),
    addTransaction: new AddTransaction(portfolioRepository),
    deleteTransaction: new DeleteTransaction(portfolioRepository),
    getPositions: new GetPositions(portfolioRepository),
  },
  ai: {
    chat: new ChatWithAssistant(ai),
  },
};
