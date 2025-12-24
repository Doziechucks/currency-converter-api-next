import { NextRequest, NextResponse } from 'next/server';
import { getRate, resolveCurrency, getCurrencyName } from '@/lib/currencyUtils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { from_currency, to_currency } = body;

    if (!from_currency || !to_currency) {
      return NextResponse.json(
        { error: 'Missing from_currency or to_currency' },
        { status: 400 }
      );
    }
    const rate = await getRate(from_currency, to_currency); // 1 from = rate * to

    const fromCode = (await resolveCurrency(from_currency))!.toUpperCase();
    const toCode = (await resolveCurrency(to_currency))!.toUpperCase();

    const fromName = await getCurrencyName(fromCode.toLowerCase());
    const toName = await getCurrencyName(toCode.toLowerCase());

    
    let message: string;
    if (rate >= 1) {
      
      message = `1 ${fromName} makes ${rate.toFixed(6)} ${toName}`;
    } else {
      
      const inverseRate = 1 / rate;
      message = `1 ${toName} makes ${inverseRate.toFixed(6)} ${fromName}`;
    }

    return NextResponse.json({
      message,
      rate,
      base: fromCode,
      to: toCode,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to get rate' },
      { status: 500 }
    );
  }
}

