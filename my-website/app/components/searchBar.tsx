'use client';

import { useState, useEffect, useRef } from 'react';

interface SearchCoinResult {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  market_cap_rank: number | null;
}

export default function CoinSearchBar({
  onSelectCoin,
}: {
  onSelectCoin: (coinId: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchCoinResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(searchQuery)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.coins) {
            setSearchResults(data.coins.slice(0, 7));
          } else {
            setSearchResults([]);
          }
          setIsSearching(false);
          setShowDropdown(true);
        })
        .catch((err) => {
          console.error('Error searching coins:', err);
          setIsSearching(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div ref={searchContainerRef} style={{ position: 'relative', marginBottom: '16px' }}>
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          placeholder="🔍 Search any cryptocurrency (e.g., Cardano, PEPE, Sui)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery.trim() && setShowDropdown(true)}
          style={{
            width: '100%',
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '10px',
            padding: '12px 16px',
            color: '#ffffff',
            fontSize: '0.95rem',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {isSearching && (
          <span
            style={{
              position: 'absolute',
              right: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#64748b',
              fontSize: '0.8rem',
            }}
          >
            Searching...
          </span>
        )}
      </div>

      {showDropdown && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '10px',
            maxHeight: '300px',
            overflowY: 'auto',
            zIndex: 1000,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
          }}
        >
          {searchResults.length > 0 ? (
            searchResults.map((coin) => (
              <div
                key={coin.id}
                onClick={() => {
                  onSelectCoin(coin.id);
                  setShowDropdown(false);
                  setSearchQuery('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
          
                  padding: '10px 16px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #1e293b',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img src={coin.thumb} alt={coin.name} style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                  <span style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '0.9rem' }}>{coin.name}</span>
                  <span style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    {coin.symbol}
                  </span>
                </div>
                {coin.market_cap_rank && (
                  <span
                    style={{
                      background: '#1e293b',
                      color: '#94a3b8',
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    Rank #{coin.market_cap_rank}
                  </span>
                )}
              </div>
            ))
          ) : (
            <div style={{ padding: '16px', color: '#64748b', textAlign: 'center', fontSize: '0.9rem' }}>
              {isSearching ? 'Searching...' : 'No cryptocurrencies found.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}