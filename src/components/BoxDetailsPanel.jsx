import React, { useRef, useEffect } from 'react';
import { WAREHOUSE_CONFIG } from '../utils/WarehouseConfig';
import { BsBox } from "react-icons/bs";

export default function BoxDetailsPanel({ selectedBox, position, onClose, onHeightMeasured }) {
  const panelRef = useRef(null);
  useEffect(() => {
    if (panelRef.current && typeof onHeightMeasured === 'function') {
      const rect = panelRef.current.getBoundingClientRect();
      onHeightMeasured(rect.height);
    }
  }, [position, selectedBox]);
  if (!selectedBox) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    // If it's already in a readable format, return as is
    if (dateString.includes('/') || dateString.includes('-')) {
      return dateString;
    }
    return dateString;
  };

  const getLogicalYPosition = (yPosition) => {
    if (!yPosition) return 'N/A';
    // Use the warehouse configuration helper function
    return WAREHOUSE_CONFIG.getLogicalYPosition(yPosition);
  };

  return (
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        left: `${position?.x || 10}px`,
        top: `${position?.y || 10}px`,
        width: '200px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 5px 18px rgba(0, 0, 0, 0.12)',
        border: '1px solid #e9ecef',
        zIndex: 1000,
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        padding: '10px 12px 12px 12px',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '2px 0 4px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
        }}>
          <span style={{ fontSize: '18px', marginRight: '3px' }}><BsBox /></span>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#222', letterSpacing: '0.3px' }}>Bin Details</span>
        </div>
        <button 
          className="close-btn" 
          onClick={onClose} 
          title="Close Info Panel"
          style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            background: '#f8f9fa',
            border: '1px solid #dee2e6',
            fontSize: '13px',
            color: '#6c757d',
            cursor: 'pointer',
            padding: '0',
            borderRadius: '4px',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '18px',
            height: '18px',
            lineHeight: '1',
            fontFamily: 'Arial, sans-serif',
            zIndex: 22,
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)'
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#e9ecef';
            e.target.style.borderColor = '#adb5bd';
            e.target.style.color = '#495057';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#f8f9fa';
            e.target.style.borderColor = '#dee2e6';
            e.target.style.color = '#6c757d';
          }}
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: '2px 0 0 0' }}>
        <div style={{ marginBottom: '6px' }}>
          <div style={{
            display: 'grid',
            gap: '5px',
          }}>
            <DetailRow label="Bin No" value={selectedBox.BinNo} />
            <DetailRow label="Orchard Code" value={selectedBox.OrchardCode} />
            <DetailRow label="Orchard" value={selectedBox.Orchard} />
            <DetailRow label="Block Code" value={selectedBox.BlockCode} />
            <DetailRow label="Subdiv Code" value={selectedBox.SubdivCode} />
            <DetailRow label="Storage Type" value={selectedBox.StorageTypeCode} />
            <DetailRow label="Maturity Code" value={selectedBox.MaturityCode} />
            <DetailRow label="X Position" value={selectedBox.x} />
            <DetailRow label="Y Position" value={getLogicalYPosition(selectedBox.y)} />
            <DetailRow label="Level" value={selectedBox.level} />
            <DetailRow label="Harvest Date" value={formatDate(selectedBox.HarvestDate)} />
            <DetailRow label="Week of Harvest" value={formatDate(selectedBox.WeekofHarvest)} />
            <DetailRow label="Bin Delivery No" value={selectedBox.BinDeliveryNo} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '2px 0',
      borderBottom: '1px solid #f3f3f3',
    }}>
      <span style={{
        fontSize: '12px',
        color: '#555', // light black for label
        minWidth: '70px',
        fontWeight: 400,
      }}>
        {label}
      </span>
      <span style={{
        fontSize: '12px',
        color: '#111', // dark black for value
        textAlign: 'right',
        wordBreak: 'break-word',
        maxWidth: '90px',
        fontWeight: 400,
      }}>
        {value || 'N/A'}
      </span>
    </div>
  );
}
