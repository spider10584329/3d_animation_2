import React from 'react';
import { BsCheckCircle, BsXCircle, BsExclamationTriangle, BsInfoCircle } from 'react-icons/bs';

function getToastIcon(type) {
  switch (type) {
    case 'success':
      return <BsCheckCircle style={{ fontSize: '18px', marginRight: '8px', flexShrink: 0 }} />;
    case 'error':
      return <BsXCircle style={{ fontSize: '18px', marginRight: '8px', flexShrink: 0 }} />;
    case 'warning':
      return <BsExclamationTriangle style={{ fontSize: '18px', marginRight: '8px', flexShrink: 0 }} />;
    case 'info':
    default:
      return <BsInfoCircle style={{ fontSize: '18px', marginRight: '8px', flexShrink: 0 }} />;
  }
}

export default function ToastContainer({ toasts, removeToast }) {
  return (
    <>
      <style>
        {`
          @keyframes slideInFromTop {
            0% {
              transform: translateY(-100%);
              opacity: 0;
            }
            100% {
              transform: translateY(0);
              opacity: 1;
            }
          }
          
          @keyframes shrink {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            100% {
              transform: scale(0.8);
              opacity: 0;
            }
          }
          
          @keyframes pulse-green {
            0%, 100% {
              background-color: #28a745;
            }
            50% {
              background-color: #34ce57;
            }
          }
        `}
      </style>
      <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      pointerEvents: 'none'
    }}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          style={{
            background: toast.type === 'success' ? '#4caf50' : 
                       toast.type === 'error' ? '#f44336' : 
                       toast.type === 'warning' ? '#ff9800' : '#2196f3',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            maxWidth: '350px',
            fontSize: '14px',
            fontWeight: '500',
            animation: 'slideInFromTop 0.3s ease-out',
            pointerEvents: 'auto',
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center'
          }}
          onClick={() => removeToast(toast.id)}
        >
          {getToastIcon(toast.type)}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '0',
              marginLeft: '8px',
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              transition: 'background-color 0.2s ease',
              flexShrink: 0,
              lineHeight: '1',
              fontFamily: 'Arial, sans-serif'
            }}
            onMouseOver={e => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseOut={e => e.target.style.backgroundColor = 'transparent'}
            onClick={e => {
              e.stopPropagation();
              removeToast(toast.id);
            }}
            title="Close notification"
          >
            ×
          </button>
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              height: '3px',
              background: 'rgba(255,255,255,0.3)',
              animation: 'shrink 12s linear',
              width: '100%'
            }}
          />
        </div>
      ))}
    </div>
    </>
  );
}
