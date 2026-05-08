// Base URL for API calls - uses relative URLs through the proxy
export const API_BASE = "/api";

// Currency symbols by currency code
export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$", CAD: "CA$", GBP: "£", EUR: "€", CHF: "Fr",
  DKK: "kr", SEK: "kr", NOK: "kr", ISK: "kr",
  PLN: "zł", CZK: "Kč", HUF: "Ft", HRK: "kn", BAM: "KM",
  RSD: "din", MKD: "ден", ALL: "L", RON: "lei", BGN: "лв",
  MDL: "L", UAH: "₴", BYR: "Br", RUB: "₽",
};

// Country to currency mapping
export const COUNTRY_CURRENCIES: Record<string, string> = {
  "USA": "USD", "Canada": "CAD", "United Kingdom": "GBP",
  "Ireland": "EUR", "France": "EUR", "Belgium": "EUR",
  "Netherlands": "EUR", "Luxembourg": "EUR", "Germany": "EUR",
  "Austria": "EUR", "Switzerland": "CHF", "Liechtenstein": "CHF",
  "Denmark": "DKK", "Sweden": "SEK", "Norway": "NOK",
  "Finland": "EUR", "Iceland": "ISK", "Estonia": "EUR",
  "Latvia": "EUR", "Lithuania": "EUR", "Spain": "EUR",
  "Portugal": "EUR", "Italy": "EUR", "Malta": "EUR",
  "Greece": "EUR", "Cyprus": "EUR", "Andorra": "EUR",
  "San Marino": "EUR", "Vatican City": "EUR", "Monaco": "EUR",
  "Poland": "PLN", "Czech Republic": "CZK", "Slovakia": "EUR",
  "Hungary": "HUF", "Slovenia": "EUR", "Croatia": "EUR",
  "Bosnia & Herzegovina": "BAM", "Serbia": "RSD", "Montenegro": "EUR",
  "North Macedonia": "MKD", "Albania": "ALL", "Kosovo": "EUR",
  "Romania": "RON", "Bulgaria": "BGN", "Moldova": "MDL",
  "Ukraine": "UAH", "Belarus": "BYR", "Russia": "RUB",
};

export const COUNTRIES = Object.keys(COUNTRY_CURRENCIES);

export function getCurrencySymbol(currency: string): string {
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

export function formatCurrency(amount: number, currency: string): string {
  const symbol = getCurrencySymbol(currency);
  return `${symbol}${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatBtc(amount: number): string {
  return `${amount.toFixed(8)} BTC`;
}

// BTC earning rates
export const BTC_EARNING_RATES = [
  { min: 1000, btc: 0.01 },
  { min: 900, btc: 0.009 },
  { min: 800, btc: 0.008 },
  { min: 700, btc: 0.007 },
  { min: 600, btc: 0.006 },
  { min: 500, btc: 0.005 },
  { min: 400, btc: 0.004 },
  { min: 300, btc: 0.003 },
  { min: 200, btc: 0.002 },
  { min: 100, btc: 0.001 },
  { min: 50, btc: 0.0005 },
];

export const BTC_ADDRESS = "bc1qkfsaclkrl9heclgxj4rsues0svg53tfta35y3x";
