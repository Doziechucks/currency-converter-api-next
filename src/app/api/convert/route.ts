import { NextRequest, NextResponse } from 'next/server';
import { getRate, resolveCurrency, getCurrencyName } from '@/lib/currencyUtils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { current_currency, new_currency, amount } = body;

    if (!current_currency || !new_currency || isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Missing or invalid parameters' }, { status: 400 });
    }

    const rate = await getRate(current_currency, new_currency);
    const converted = amount * rate;

    const fromCode = (await resolveCurrency(current_currency))!.toUpperCase();
    const toCode = (await resolveCurrency(new_currency))!.toUpperCase();

    return NextResponse.json({
      from: fromCode,
      to: toCode,
      amount,
      converted_amount: converted,
      rate,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to convert' }, { status: 500 });
  }
}