import React, { useState } from 'react';
import { BsPlay, BsStop, BsArrowRepeat, BsSpeedometer2, BsInfoCircle } from "react-icons/bs";

export default function InfoPanel({ 
  open, 
  onClose, 
  addToast,
  // Animation control props
  allAnimationData = [],
  currentBoxIndex = 0,
  isAnimating = false,
  animationSpeed = 1000,
  startAnimation,
  stopAnimation,
  resetAnimation,
  setSpeed,
  loadAnimationData
}) {
  const [selectedSpeed, setSelectedSpeed] = useState(animationSpeed || 200);

  // Speed options in milliseconds
  const speedOptions = [
    { label: 'Ultra Fast', value: 50 },
    { label: 'Super Fast', value: 100 },
    { label: 'Very Fast', value: 200 },
    { label: 'Fast', value: 400 },
    { label: 'Normal', value: 800 },
    { label: 'Slow', value: 1500 }
  ];

  const handleSpeedChange = (newSpeed) => {
    setSelectedSpeed(newSpeed);
    if (setSpeed) {
      setSpeed(newSpeed);
    }
  };

  const handleStart = () => {
    if (startAnimation) {
      startAnimation();
    }
  };

  const handleStop = () => {
    if (stopAnimation) {
      stopAnimation();
    }
  };

  const handleReset = () => {
    if (resetAnimation) {
      resetAnimation();
    }
  };

  const handleReload = () => {
    if (loadAnimationData) {
      loadAnimationData();
    }
  };

  if (!open) return null;

  const totalBoxes = allAnimationData.length;
  const progress = totalBoxes > 0 ? (currentBoxIndex / totalBoxes) * 100 : 0;

  return (
    <>
      <style>
        {`
          .info-panel {
            position: fixed;
            left: -350px;
            top: 0;
            width: 400px;
            height: 100vh;
            background-color: #fff;
            border-radius: 0;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
            border-right: 1px solid #e9ecef;
            border-top: none;
            border-bottom: none;
            border-left: none;
            padding: 20px;
            z-index: 100;
            transition: left 0.5s cubic-bezier(0.4, 0, 0.2, 1);
            overflow-y: auto;
            font-family: system-ui, -apple-system, sans-serif;
            pointer-events: none;
            opacity: 0;
          }
          .info-panel.open {
            left: 0;
            border-radius: 0;
            pointer-events: auto;
            opacity: 1;
          }
          .close-btn {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            font-size: 18px;
            color: #6c757d;
            cursor: pointer;
            padding: 0;
            border-radius: 6px;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            line-height: 1;
            font-family: Arial, sans-serif;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .close-btn:hover {
            background-color: #e9ecef;
            border-color: #adb5bd;
            color: #495057;
          }
          .control-button {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px 20px;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            justify-content: center;
            min-height: 44px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .control-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
          .primary-button {
            background-color: #007acc;
            color: white;
          }
          .primary-button:hover:not(:disabled) {
            background-color: #005a9e;
          }
          .secondary-button {
            background-color: #6c757d;
            color: white;
          }
          .secondary-button:hover:not(:disabled) {
            background-color: #5a6268;
          }
          .danger-button {
            background-color: #dc3545;
            color: white;
          }
          .danger-button:hover:not(:disabled) {
            background-color: #c82333;
          }
          .info-button {
            background-color: #17a2b8;
            color: white;
          }
          .info-button:hover:not(:disabled) {
            background-color: #138496;
          }
          .progress-bar {
            width: 100%;
            height: 8px;
            background-color: #e9ecef;
            border-radius: 4px;
            overflow: hidden;
            margin: 16px 0;
          }
          .progress-fill {
            height: 100%;
            background-color: #007acc;
            transition: width 0.3s ease;
            border-radius: 4px;
          }
          .stats-card {
            background-color: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 16px;
            margin: 16px 0;
          }
          .speed-grid {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 6px;
            margin-top: 12px;
          }
          .speed-button {
            padding: 6px 8px;
            border: 1px solid #dee2e6;
            border-radius: 4px;
            background-color: #fff;
            cursor: pointer;
            font-size: 11px;
            transition: all 0.2s ease;
            text-align: center;
          }
          .speed-button.active {
            background-color: #007acc;
            color: white;
            border-color: #007acc;
          }
          .speed-button:hover:not(.active) {
            background-color: #f8f9fa;
            border-color: #adb5bd;
          }
        `}
      </style>
      <div className={`info-panel${open ? ' open' : ''}`}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          paddingTop: '0px'
        }}>
          <h2 style={{ margin: '0', fontSize: '20px', fontWeight: '600', color: '#333' }}>
            Warehouse Animation
          </h2>
          <button 
            className="close-btn" 
            onClick={onClose} 
            title="Close Animation Panel"
          >
            ×
          </button>
        </div>

        {/* Animation Statistics */}
        <div className="stats-card">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '18px', color: '#007acc' }}><BsInfoCircle /></span>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              Animation Status
            </h3>
          </div>
          
          <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
            <div><strong>Total Boxes:</strong> {totalBoxes.toLocaleString()}</div>
            <div><strong>Boxes Displayed:</strong> {currentBoxIndex.toLocaleString()}</div>
            <div><strong>Remaining:</strong> {(totalBoxes - currentBoxIndex).toLocaleString()}</div>
            <div><strong>Status:</strong> {isAnimating ? 'Running' : 'Stopped'}</div>
            <div><strong>Speed:</strong> {animationSpeed}ms per batch</div>
          </div>

          {/* Progress Bar */}
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div style={{ 
            fontSize: '12px', 
            color: '#666', 
            textAlign: 'center',
            marginTop: '4px'
          }}>
            {progress.toFixed(1)}% Complete
          </div>
        </div>

        {/* Animation Controls */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{
            margin: '0 0 12px 0',
            fontSize: '16px',
            fontWeight: '600',
            color: '#333'
          }}>
            Controls
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              className="control-button primary-button"
              onClick={handleStart}
              disabled={isAnimating || totalBoxes === 0}
            >
              <BsPlay style={{ fontSize: '16px' }} />
              Start Animation
            </button>

            <button
              className="control-button danger-button"
              onClick={handleStop}
              disabled={!isAnimating}
            >
              <BsStop style={{ fontSize: '16px' }} />
              Stop Animation
            </button>

            <button
              className="control-button secondary-button"
              onClick={handleReset}
              disabled={isAnimating}
            >
              <BsArrowRepeat style={{ fontSize: '16px' }} />
              Reset Animation
            </button>

            <button
              className="control-button info-button"
              onClick={handleReload}
              disabled={isAnimating}
            >
              <BsArrowRepeat style={{ fontSize: '16px' }} />
              Reload Data
            </button>
          </div>
        </div>

        {/* Speed Control */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '16px', color: '#007acc' }}><BsSpeedometer2 /></span>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              Animation Speed
            </h3>
          </div>

          <div className="speed-grid">
            {speedOptions.map(option => (
              <button
                key={option.value}
                className={`speed-button ${selectedSpeed === option.value ? 'active' : ''}`}
                onClick={() => handleSpeedChange(option.value)}
                disabled={isAnimating}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div style={{
          padding: '16px',
          backgroundColor: '#e8f4fd',
          border: '1px solid #b8daff',
          borderRadius: '8px',
          fontSize: '14px',
          color: '#004085',
          lineHeight: '1.5'
        }}>
          <strong>How it works:</strong><br/>
          • Click "Start Animation" to begin progressive stacking<br/>
          • Boxes appear in groups of 3 over time<br/>
          • Adjust speed before starting animation<br/>
          • Use "Reset" to start over from the beginning
        </div>
      </div>
    </>
  );
}
