import { NextResponse } from 'next/server';

const API_BASE = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1';

let cachedCurrencies: Record<string, string> = {}; // lowercase code -> full name
let cachedCodeMap: Record<string, string> = {};    // normalized input -> lowercase code

async function getCurrencies(): Promise<Record<string, string>> {
  if (Object.keys(cachedCurrencies).length > 0) {
    return cachedCurrencies;
  }

  const res = await fetch(`${API_BASE}/currencies.json`, { cache: 'force-cache' });
  if (!res.ok) {
    throw new Error('Failed to fetch currencies list');
  }

  const data = (await res.json()) as Record<string, string>;

  cachedCurrencies = {};
  cachedCodeMap = {};

  for (const [code, name] of Object.entries(data)) {
    const lowerCode = code.toLowerCase();
    cachedCurrencies[lowerCode] = name;

    // Map code and full name
    cachedCodeMap[lowerCode] = lowerCode;
    cachedCodeMap[name.toLowerCase()] = lowerCode;

    // Map individual words (e.g., "japanese", "yen", "us", "dollar")
    const words = name.toLowerCase().split(' ');
    for (const word of words) {
      if (word.length >= 2) {  // Lowered to 2 to catch short words like "us"
        cachedCodeMap[word] = lowerCode;
      }
    }

    // Special manual overrides for common concatenated inputs
    if (lowerCode === 'usd') {
      cachedCodeMap['usdollar'] = 'usd';
      cachedCodeMap['usdollars'] = 'usd';
      cachedCodeMap['usdollar'] = 'usd';
    }
    if (lowerCode === 'jpy') {
      cachedCodeMap['japaneseyen'] = 'jpy';
    }
    if (lowerCode === 'eur') {
      cachedCodeMap['euro'] = 'eur';  // Direct, but ensures
    }
    if (lowerCode === 'ngn') {
      cachedCodeMap['naira'] = 'ngn';
      cachedCodeMap['nigeriannaira'] = 'ngn';
    }
    if (lowerCode === 'gbp') {
      cachedCodeMap['pound'] = 'gbp';
      cachedCodeMap['britishpound'] = 'gbp';
    }
  }

  return cachedCurrencies;
}

async function resolveCurrency(input: string): Promise<string | null> {
  await getCurrencies();

  const lowerInput = input.toLowerCase();

  // 1. Direct match (code, full name, or single word like "yen")
  if (cachedCodeMap[lowerInput]) {
    return cachedCodeMap[lowerInput];
  }

  // 2. Spaces removed (e.g., "japanese yen" → "japaneseyen")
  const noSpace = lowerInput.replace(/ /g, '');
  if (cachedCodeMap[noSpace]) {
    return cachedCodeMap[noSpace];
  }

  // 3. If still no match, return null
  return null;
}

async function getCurrencyName(code: string): Promise<string> {
  const currencies = await getCurrencies();
  const lowerCode = code.toLowerCase();
  return currencies[lowerCode] || code.toUpperCase();
}

async function getRate(from: string, to: string): Promise<number> {
  const fromCode = await resolveCurrency(from);
  const toCode = await resolveCurrency(to);

  if (!fromCode || !toCode) {
    throw new Error('Invalid currency code or name');
  }

  const res = await fetch(`${API_BASE}/currencies/${fromCode}.json`, {
    next: { revalidate: 86400 },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch exchange rates');
  }

  const data = await res.json();
  const rate = data[fromCode][toCode];

  if (typeof rate !== 'number') {
    throw new Error('Exchange rate not available for this pair');
  }

  return rate;
}

export {
  getCurrencies,
  resolveCurrency,
  getCurrencyName,
  getRate,
};