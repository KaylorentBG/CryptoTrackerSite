'use client';

import { useState, useEffect } from 'react';

// Map CoinGecko IDs to Binance trading pair symbols
const BINANCE_SYMBOL_MAP: Record<string, string> = {
  bitcoin: 'btcusdt',
  ethereum: 'ethusdt',
  solana: 'solusdt',
  cardano: 'adausdt',
  ripple: 'xrpusdt',
  // Add any additional coin mappings here
};

interface UseCryptoWebSocketProps {
  coinId: string;
  seriesRef: React.MutableRefObject<any>;
  historyLength: number;
}

export function useCryptoWebSocket({
  coinId,
  seriesRef,
  historyLength,
}: UseCryptoWebSocketProps) {
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [isWsConnected, setIsWsConnected] = useState<boolean>(false);

  useEffect(() => {
    const symbol = BINANCE_SYMBOL_MAP[coinId.toLowerCase()];
    
    if (!symbol) {
      setIsWsConnected(false);
      setLivePrice(null);
      return;
    }

    const cleanSymbol = symbol.toLowerCase();
    const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${cleanSymbol}@ticker`);

    ws.onopen = () => setIsWsConnected(true);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data && data.c) {
          const currentPrice = parseFloat(data.c);
          setLivePrice(currentPrice);

          // Real-time canvas append via seriesRef
          if (seriesRef.current && historyLength > 0) {
            const nowSeconds = Math.floor(Date.now() / 1000);
            seriesRef.current.update({
              time: nowSeconds as any,
              value: currentPrice,
            });
          }
        }
      } catch (err) {
        console.error('Failed to parse WebSocket data:', err);
      }
    };

    ws.onerror = (error) => {
      console.error(`WebSocket Error for ${cleanSymbol}:`, error);
    };

    ws.onclose = () => {
      setIsWsConnected(false);
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    };
  }, [coinId, historyLength, seriesRef]);

 
  return { livePrice, isWsConnected };
}