export type IndexDefinition = {
  symbol: string;
  name: string;
  shortName: string;
  region: string;
  currency: string;
  exchange: string;
};

export type IndexCandle = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

export type IndexQuote = IndexDefinition & {
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  lastUpdated: string | null;
  candles: IndexCandle[];
  error?: string;
};

export type IndicesApiResponse = {
  updatedAt: string;
  indices: IndexQuote[];
};

export type FetchIndexOptions = {
  range?: string;
  interval?: string;
};
