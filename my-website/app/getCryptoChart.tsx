'use client';

import { useEffect, useState, useRef } from 'react';
import { getHistory } from './pricies';
import ChartCanvas from './components/chartCanvas';
import { useCryptoWebSocket } from './hooks/useCryptoWebSocket';
import CryptoConverter from './components/cryptoConvertor';
import TimeframeSelector, { TimeframeDays } from './components/timeFrame';
import ChartHeader from './components/chatHeader';
import CoinSearchBar from './components/searchBar';

const POPULAR_COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
];

interface HoverInfo {
  price: number;
  time: string;
  percentChange: number;
}

interface StatsInfo {
  marketCap: number;
  totalVolume: number;
  high24h: number;
  low24h: number;
}

export default function CryptoChart({
  coinId: initialCoinId,
  onCoinChange,
}: {
  coinId: string;
  onCoinChange?: (newCoinId: string) => void;
}) {
  const [coinId, setCoinId] = useState(initialCoinId || 'bitcoin');
  const [days, setDays] = useState<TimeframeDays>('1');
  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState<StatsInfo | null>(null);
  const [active, setActive] = useState(true);
  const [hoverData, setHoverData] = useState<HoverInfo | null>(null);

  // Moving Average Toggle State
  const [showSMA, setShowSMA] = useState(false);

  // Converter State
  const [usdAmount, setUsdAmount] = useState<string>('100');
  const [cryptoAmount, setCryptoAmount] = useState<string>('0');
  const [lastEdited, setLastEdited] = useState<'usd' | 'crypto'>('usd');

  const seriesRef = useRef<any>(null);

  // Live WebSocket state hook
  const { livePrice, isWsConnected } = useCryptoWebSocket({
    coinId,
    seriesRef,
    historyLength: history.length,
  });

  // Handle external prop changes
  useEffect(() => {
    if (initialCoinId) setCoinId(initialCoinId);
  }, [initialCoinId]);

  const handleSelectCoin = (newId: string) => {
    setCoinId(newId);
    if (onCoinChange) onCoinChange(newId);
  };

  const formatCompactNumber = (num: number) => {
    if (!num) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(num);
  };

  // Fetch History & Stats
  useEffect(() => {
    if (!coinId) return;
    setActive(true);

    getHistory(coinId, days)
      .then((res) => {
        const data = res?.history || [];
        setStats(res?.stats || null);

        if (Array.isArray(data) && data.length > 0) {
          const timeMap = new Map<number, number>();

          data.forEach((point: any) => {
            const unixSec = point.time > 1e11 ? Math.floor(point.time / 1000) : point.time;
            const price = parseFloat(point.priceUsd);

            if (!isNaN(unixSec) && !isNaN(price)) {
              timeMap.set(unixSec, price);
            }
          });

          const cleanData = Array.from(timeMap.entries())
            .map(([time, value]) => ({ time: time as any, value }))
            .sort((a, b) => a.time - b.time);

          setHistory(cleanData);
        } else {
          setHistory([]);
        }
        setActive(false);
      })
      .catch((err) => {
        console.error('Error loading history:', err);
        setActive(false);
      });
  }, [coinId, days]);

  // Calculations for current prices and price percentages
  const currentEffectivePrice = livePrice || (history.length > 0 ? history[history.length - 1].value : 0);
  const firstPrice = history.length > 0 ? history[0].value : 0;
  const overallPct = firstPrice ? ((currentEffectivePrice - firstPrice) / firstPrice) * 100 : 0;

  return (
    <div style={{ width: '100%', maxWidth: '800px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      
      {/* Live Autocomplete Search Bar */}
      <CoinSearchBar onSelectCoin={handleSelectCoin} />

      {/* Quick Popular Coin Selector Bar */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '12px',
          marginBottom: '16px',
          scrollbarWidth: 'none',
        }}
      >
        {POPULAR_COINS.map((c) => {
          const isSelected = coinId.toLowerCase() === c.id;
          return (
            <button
              className="popular-coins"
              key={c.id}
              onClick={() => handleSelectCoin(c.id)}
              style={{
                background: isSelected ? '#3b82f6' : '#1e293b',
                color: isSelected ? '#ffffff' : '#94a3b8',
                border: isSelected ? '1px solid #60a5fa' : '1px solid #334155',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              {c.symbol}
            </button>
          );
        })}
      </div>

      {/* Chart Header Bar */}
      <ChartHeader
        coinId={coinId}
        currentPrice={hoverData ? hoverData.price : currentEffectivePrice}
        priceChange24h={hoverData ? hoverData.percentChange : overallPct}
        isWsConnected={isWsConnected}
        hoveredTime={hoverData?.time ?? ''}
        showSMA={showSMA}
        onToggleSMA={() => setShowSMA(!showSMA)}
        selectedDays={days}
        onSelectTimeframe={(newDays:any) => setDays(newDays)}
        isLoadingTimeframe={active}
      />

      {/* Main Chart Canvas */}
      <ChartCanvas
        history={history}
        showSMA={showSMA}
        onHover={setHoverData}
        seriesRef={seriesRef}
        active={active}
      />

      {/* Converter Card */}
      <CryptoConverter
        coinId={coinId}
        currentEffectivePrice={currentEffectivePrice}
        lastEdited={lastEdited}
        setLastEdited={setLastEdited}
        onCryptoAmount={setCryptoAmount}
        onUsdAmount={setUsdAmount}
        usdAmount={usdAmount}
        cryptoAmount={cryptoAmount}
      />

      {/* Dashboard Stats Grid */}
      {stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '12px',
            marginTop: '16px',
          }}
        >
          <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '12px 16px' }}>
            <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>MARKET CAP</div>
            <div style={{ color: '#f8fafc', fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px' }}>
              {formatCompactNumber(stats.marketCap)}
            </div>
          </div>

          <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '12px 16px' }}>
            <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>24H VOLUME</div>
            <div style={{ color: '#f8fafc', fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px' }}>
              {formatCompactNumber(stats.totalVolume)}
            </div>
          </div>

          <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '12px 16px' }}>
            <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>24H HIGH</div>
            <div style={{ color: '#22c55e', fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px' }}>
              ${stats.high24h.toLocaleString()}
            </div>
          </div>

          <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '12px 16px' }}>
            <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>24H LOW</div>
            <div style={{ color: '#ef4444', fontSize: '1.1rem', fontWeight: 'bold', marginTop: '4px' }}>
              ${stats.low24h.toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}