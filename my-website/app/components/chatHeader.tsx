'use client';

import TimeframeSelector, { TimeframeDays } from './timeFrame';

interface ChartHeaderProps {
  coinId: string;
  currentPrice: number;
  priceChange24h: number;
  isWsConnected: boolean;
  hoveredTime?: string;
  showSMA: boolean;
  onToggleSMA: () => void;
  selectedDays: TimeframeDays;
  onSelectTimeframe: (days: TimeframeDays) => void;
  isLoadingTimeframe: boolean;
}

export default function ChartHeader({
  coinId,
  currentPrice,
  priceChange24h,
  isWsConnected,
  hoveredTime,
  showSMA,
  onToggleSMA,
  selectedDays,
  onSelectTimeframe,
  isLoadingTimeframe,
}: ChartHeaderProps) {
  const isUp = priceChange24h >= 0;

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h3 style={{ color: '#e2e8f0', margin: 0, fontSize: '1.25rem' }}>
            {coinId.toUpperCase()}
          </h3>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.7rem',
              padding: '2px 6px',
              borderRadius: '4px',
              background: isWsConnected ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 116, 139, 0.2)',
              color: isWsConnected ? '#22c55e' : '#94a3b8',
              fontWeight: 'bold',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: isWsConnected ? '#22c55e' : '#94a3b8',
              }}
            />
            {isWsConnected ? 'LIVE' : 'PAUSED'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          <span style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '1.5rem' }}>
            ${currentPrice ? currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
          </span>
          <span
            style={{
              color: isUp ? '#22c55e' : '#ef4444',
              background: isUp ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              padding: '2px 8px',
              borderRadius: '6px',
              fontWeight: 'bold',
              fontSize: '0.875rem',
            }}
          >
            {isUp ? '▲ +' : '▼ '}{priceChange24h.toFixed(2)}%
          </span>
        </div>

        <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '4px', height: '16px' }}>
          {hoveredTime || 'Current Period Overview'}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          className="showSMA"
          onClick={onToggleSMA}
          style={{
            background: showSMA ? 'rgba(245, 158, 11, 0.2)' : '#1e293b',
            color: showSMA ? '#f59e0b' : '#94a3b8',
            border: showSMA ? '1px solid #f59e0b' : '1px solid #334155',
            width: showSMA? '150px' : '120px',
            padding: '6px 12px',
            marginRight: showSMA?'0px':'15px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 'bold',
            transition: 'all 0.4s',
          }}
        >
          {showSMA ? '📈 20 SMA On' : '+ 20 SMA'}
        </button>

        <TimeframeSelector
          selectedDays={selectedDays}
          onSelectTimeframe={onSelectTimeframe}
          isLoading={isLoadingTimeframe}
        />
      </div>
    </div>
  );
}