'use client';

// Common crypto timeframes mapped to CoinGecko 'days' parameter values
export type TimeframeDays = '1' | '7' | '30' | '365';

interface TimeframeSelectorProps {
  selectedDays: TimeframeDays;
  onSelectTimeframe: (days: TimeframeDays) => void;
  isLoading?: boolean;
}

const TIMEFRAME_OPTIONS: { label: string; value: TimeframeDays }[] = [
  { label: '24H', value: '1' },
  { label: '7D', value: '7' },
  { label: '1M', value: '30' },
  { label: '1Y', value: '365' },
];

export default function TimeframeSelector({
  selectedDays,
  onSelectTimeframe,
  isLoading = false,
}: TimeframeSelectorProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        background: '#0f172a',
        padding: '4px',
        borderRadius: '8px',
        border: '1px solid #1e293b',
        width: '260px',
      }}
    >
      {TIMEFRAME_OPTIONS.map((option) => {
        const isActive = selectedDays === option.value;
        return (
          <button
            className="timeFrameButton"
            key={option.value}
            disabled={isLoading}
            onClick={() => onSelectTimeframe(option.value)}

            style={{
              background: isActive ? '#3b82f6' : 'transparent',
              color: isActive ? '#ffffff' : '#94a3b8',
              width: isActive ? '65px':'55px',
              fontWeight: isActive ? 600 : 400,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}