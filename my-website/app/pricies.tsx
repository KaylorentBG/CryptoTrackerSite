

export async function getData() {
  // CoinGecko endpoint for the top 100 coins by market cap
  const fullURL
   ='https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1';

  const response = await fetch(fullURL, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorBody}`);
  }

  const data = await response.json();

  
  return data.map((coin: any) => ({
    id: coin.id,         
    name: coin.name,     
    symbol: coin.symbol  
  }));
}

export default async function getTop100Crypto() {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1'
    );

    if (!res.ok) {
      console.error(`CoinGecko HTTP Error: ${res.status}`);
      return [];
    }

    const data = await res.json();

    
    return data.map((coin: any) => ({
      id: coin.id,        
      name: coin.name,     
      symbol: coin.symbol  
    }));
  } catch (err) {
    console.error('Fetch error:', err);
    return [];
  }
}

export async function getHistory(coinId: string, days: string = '1') {
  if (!coinId) return { history: [], stats: null };

  try {
    const res = await fetch(`/api/history?coinId=${coinId}&days=${days}`);

    if (!res.ok) {
      console.error(`Internal API Error: ${res.status}`);
      return { history: [], stats: null };
    }

    return await res.json();
  } catch (err) {
    console.error('Fetch error:', err);
    return { history: [], stats: null };
  }
}