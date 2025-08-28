import React from 'react';
import { GrFilter } from 'react-icons/gr';

const FilterButton = ({ onClick }) => (
  <>
    <button
      className="filter-btn"
      onClick={onClick}
      style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        zIndex: 10,
        background: '#fff',
        border: 'none',
        borderRadius: '50%',
        width: 48,
        height: 48,
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.25)';
        e.currentTarget.style.background = '#fff';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
        e.currentTarget.style.background = '#fff';
      }}
      onMouseDown={e => {
        e.preventDefault();
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
        e.currentTarget.style.background = '#fff';
      }}
      onMouseUp={e => {
        e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
        e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.25)';
        e.currentTarget.style.background = '#fff';
      }}
    >
      <span style={{ fontSize: '20px', background: 'transparent', color: '#000' }}><GrFilter /></span>
    </button>
    <style>{`
      .filter-btn {
        position: relative;
        -webkit-tap-highlight-color: transparent;
        user-select: none;
      }

      .filter-btn:active, .filter-btn:focus {
        outline: none !important;
        border: none !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;
        background: #fff !important;
      }

      .filter-btn:active *,
      .filter-btn:focus * {
        background: transparent !important;
        background-color: transparent !important;
      }

      .filter-btn svg,
      .filter-btn i {
        background: transparent !important;
        background-color: transparent !important;
      }

      .filter-btn:active svg,
      .filter-btn:focus svg,
      .filter-btn:active i,
      .filter-btn:focus i {
        background: transparent !important;
        background-color: transparent !important;
      }

      .filter-btn::before {
        content: 'Filter Bins';
        position: absolute;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-10px);
        transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        pointer-events: none;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        top: 50%;
        left: 60px;
        transform: translateY(-50%) translateX(-10px);
      }

      .filter-btn::after {
        content: '';
        position: absolute;
        width: 0;
        height: 0;
        border-style: solid;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        pointer-events: none;
        z-index: 1000;
        top: 50%;
        left: 48px;
        transform: translateY(-50%);
        border-width: 6px 0 6px 6px;
        border-color: transparent transparent transparent #667eea;
      }

      .filter-btn:hover::before,
      .filter-btn:hover::after {
        opacity: 1;
        visibility: visible;
        transform: translateY(-50%) translateX(0);
      }

      @keyframes pulse {
        0% { box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
        50% { box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3); }
        100% { box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
      }

      .filter-btn:focus {
        outline: none;
        animation: pulse 2s infinite;
      }
    `}</style>
  </>
);

export default FilterButton;
