import React from 'react';
import { AiFillHome } from 'react-icons/ai';

export default function WarehouseSelector({ selectedWarehouse, onSelect }) {
  return (
    <div style={{
      position: 'absolute',
      top: 10,
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '18px',
      zIndex: 20
    }}>
      {[1,2,3,4,5,6].map(num => (
        <button
          key={num}
          onClick={() => onSelect(num)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: 54,
            height: 54,
            background: selectedWarehouse === num ? '#e3f2fd' : '#fff',
            border: selectedWarehouse === num ? '2px solid #1976d2' : '1.5px solid #bbb',
            borderRadius: 12,
            boxShadow: selectedWarehouse === num ? '0 4px 16px rgba(25,118,210,0.10)' : '0 2px 8px rgba(0,0,0,0.08)',
            cursor: 'pointer',
            transition: 'all 0.2s',
            padding: 0,
            margin: 0
          }}
        >
          <AiFillHome style={{ fontSize: 24, color: selectedWarehouse === num ? '#1976d2' : '#888' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#333', marginTop: 2 }}>WH{num}</span>
        </button>
      ))}
    </div>
  );
}
