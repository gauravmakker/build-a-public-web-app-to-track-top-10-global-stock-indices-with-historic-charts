import type { IndexDefinition } from "./types";

export const INDEX_DEFINITIONS: IndexDefinition[] = [
  {
    symbol: "^GSPC",
    name: "S&P 500",
    shortName: "S&P 500",
    region: "United States",
    currency: "USD",
    exchange: "SNP"
  },
  {
    symbol: "^DJI",
    name: "Dow Jones Industrial Average",
    shortName: "Dow Jones",
    region: "United States",
    currency: "USD",
    exchange: "DJI"
  },
  {
    symbol: "^IXIC",
    name: "Nasdaq Composite",
    shortName: "Nasdaq",
    region: "United States",
    currency: "USD",
    exchange: "Nasdaq"
  },
  {
    symbol: "^FTSE",
    name: "FTSE 100",
    shortName: "FTSE 100",
    region: "United Kingdom",
    currency: "GBP",
    exchange: "FTSE"
  },
  {
    symbol: "^GDAXI",
    name: "DAX Performance Index",
    shortName: "DAX",
    region: "Germany",
    currency: "EUR",
    exchange: "XETRA"
  },
  {
    symbol: "^FCHI",
    name: "CAC 40",
    shortName: "CAC 40",
    region: "France",
    currency: "EUR",
    exchange: "Euronext Paris"
  },
  {
    symbol: "^N225",
    name: "Nikkei 225",
    shortName: "Nikkei",
    region: "Japan",
    currency: "JPY",
    exchange: "Osaka"
  },
  {
    symbol: "^HSI",
    name: "Hang Seng Index",
    shortName: "Hang Seng",
    region: "Hong Kong",
    currency: "HKD",
    exchange: "HKSE"
  },
  {
    symbol: "000001.SS",
    name: "Shanghai Composite Index",
    shortName: "Shanghai",
    region: "China",
    currency: "CNY",
    exchange: "Shanghai"
  },
  {
    symbol: "^BSESN",
    name: "BSE Sensex",
    shortName: "Sensex",
    region: "India",
    currency: "INR",
    exchange: "BSE"
  }
];
