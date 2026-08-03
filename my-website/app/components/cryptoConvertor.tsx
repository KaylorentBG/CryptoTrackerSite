import { useEffect } from 'react';

type CryptoConvertion = {
  coinId: string;
  currentEffectivePrice: number;
  lastEdited: string;
  setLastEdited: (val: any) => void;
  onCryptoAmount: (data: any) => void;
  onUsdAmount: (data: any) => void;
  usdAmount: string;
  cryptoAmount: string;
};

export default function CryptoConverter({
  coinId,
  currentEffectivePrice,
  lastEdited,
  setLastEdited,
  onCryptoAmount,
  onUsdAmount,
  usdAmount,
  cryptoAmount,
}: CryptoConvertion) {
  
  useEffect(() => {
    if (!currentEffectivePrice || currentEffectivePrice === 0) return;

    if (lastEdited === 'usd') {
      const numUsd = parseFloat(usdAmount);
      if (!isNaN(numUsd)) {
       
        onCryptoAmount((numUsd / currentEffectivePrice).toFixed(6));
      }
    } else if (lastEdited === 'crypto') {
      const numCrypto = parseFloat(cryptoAmount);
      if (!isNaN(numCrypto)) {
        
        onUsdAmount((numCrypto * currentEffectivePrice).toFixed(2));
      }
    }
  }, [usdAmount, cryptoAmount, currentEffectivePrice, lastEdited]);

  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '16px',
        marginTop: '16px',
      }}
    >
      <h4 style={{ color: '#e2e8f0', margin: '0 0 12px 0', fontSize: '1rem' }}>
        💱 Live {coinId.toUpperCase()} Converter
      </h4>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        
        {/* USD Input */}
        <div style={{ flex: '1', minWidth: '140px' }}>
          <label style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', marginBottom: '4px' }}>
            USD
          </label>
          <input
            type="number"
            value={usdAmount}
            onChange={(e) => {
              setLastEdited('usd');
              onUsdAmount(e.target.value);
            }}
            style={{
              width: '100%',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '1rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ color: '#64748b', fontWeight: 'bold', fontSize: '1.2rem', marginTop: '16px' }}>
          =
        </div>

        {/* Crypto Input */}
        <div style={{ flex: '1', minWidth: '140px' }}>
          <label style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', marginBottom: '4px' }}>
            {coinId.toUpperCase()}
          </label>
          <input
            type="number"
            value={cryptoAmount}
            onChange={(e) => {
              setLastEdited('crypto');
              onCryptoAmount(e.target.value);
            }}
            style={{
              width: '100%',
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '1rem',
              outline: 'none',
            }}
          />
        </div>
        
      </div>
    </div>
  );
}