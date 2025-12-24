import { NextResponse } from 'next/server';
import { getCurrencies } from '@/lib/currencyUtils';

export async function GET() {
  try {
    const currencies = await getCurrencies();
    const codes = Object.keys(currencies).map(code => code.toUpperCase()).sort();

    return NextResponse.json({
      currencies: codes,
      total: codes.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch currencies' }, { status: 500 });
  }
}