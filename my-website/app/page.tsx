'use client';

import { useState, useEffect } from 'react';
import './globals.css';
import  getTop100Crypto  from './pricies';
import CryptoChart from './getCryptoChart';

interface Coin {
  id: string;
  name: string;
  symbol: string;
}

export default function Home() {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<string>('bitcoin');

  useEffect(() => {
    getTop100Crypto()
      .then((data) => {
        if (data) setCoins(data);
      })
      .catch((err) => console.error('Error fetching top coins:', err));
  }, []);

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#090d16',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Navbar Header */}
      <header
        style={{
          borderBottom: '1px solid #1e293b',
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          padding: '16px 24px',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '1.1rem',
              }}
            >
              ⚡
            </div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0, letterSpacing: '-0.02em' }}>
              CryptoTracker <span style={{ color: '#3b82f6', fontSize: '0.85rem' }}>PRO</span>
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>Markets</span>
            <span>•</span>
            <span style={{ color: '#22c55e', fontWeight: 600 }}>● Live Feed</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div
        style={{
          flex: 1,
          maxWidth: '1200px',
          width: '100%',
          margin: '0 auto',
          padding: '24px 16px',
          boxSizing: 'border-box',
        }}
      >
        {/* Main Chart Dashboard Container */}
        <section
          style={{
            backgroundColor: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
          }}
        >
          <CryptoChart
            coinId={selectedCoin}
            onCoinChange={(newCoinId) => setSelectedCoin(newCoinId)}
          />
        </section>
      </div>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid #1e293b',
          padding: '20px 24px',
          textAlign: 'center',
          color: '#64748b',
          fontSize: '0.8rem',
          marginTop: 'auto',
        }}
      >
        <p style={{ margin: 0 }}>Market data provided for information purposes. Powered by WebSocket & CoinGecko APIs.</p>
      </footer>
    </main>
  );
}