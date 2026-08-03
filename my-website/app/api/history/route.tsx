
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coinId = searchParams.get('coinId');
  const days = searchParams.get('days') || '1';

  if (!coinId) {
    return NextResponse.json({ error: 'coinId is required' }, { status: 400 });
  }

  const cleanCoinId = coinId.toLowerCase();

  try {
    // Fetch market chart and detailed coin data in parallel
    const [chartRes, coinRes] = await Promise.all([
      fetch(
        `https://api.coingecko.com/api/v3/coins/${cleanCoinId}/market_chart?vs_currency=usd&days=${days}`,
        { next: { revalidate: 300 } }
      ),
      fetch(
        `https://api.coingecko.com/api/v3/coins/${cleanCoinId}?localization=false&tickers=false&community_data=false&developer_data=false`,
        { next: { revalidate: 300 } }
      ),
    ]);

    if (!chartRes.ok) {
      return NextResponse.json(
        { error: `CoinGecko error: ${chartRes.status}` },
        { status: chartRes.status }
      );
    }

    const chartJson = await chartRes.json();
    const coinJson = coinRes.ok ? await coinRes.json() : null;

    // Formatted historical prices
    const historyData = chartJson.prices.map(([timestamp, price]: [number, number]) => ({
      priceUsd: price.toString(),
      time: timestamp,
    }));

    // Extract market metrics safely
    const stats = coinJson?.market_data
      ? {
          marketCap: coinJson.market_data.market_cap?.usd ?? 0,
          totalVolume: coinJson.market_data.total_volume?.usd ?? 0,
          high24h: coinJson.market_data.high_24h?.usd ?? 0,
          low24h: coinJson.market_data.low_24h?.usd ?? 0,
        }
      : null;

    return NextResponse.json({ history: historyData, stats });
  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: 'Failed to fetch coin data' }, { status: 500 });
  }
}