import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BsX } from 'react-icons/bs';
import { WAREHOUSE_CONFIG } from '../utils/WarehouseConfig';

export default function BottomInfoPanels({ boxData, isVisible, onToggleVisibility, onShowAllPanels }) {
  const [visiblePanels, setVisiblePanels] = useState({
    totalWarehouse: true,
    storageRoom1: true,
    storageRoom2: true,
    storageRoom3: true
  });

  // Function to show all individual panels - memoized to prevent recreating on each render
  const showAllIndividualPanels = useCallback(() => {
    setVisiblePanels({
      totalWarehouse: true,
      storageRoom1: true,
      storageRoom2: true,
      storageRoom3: true
    });
  }, []);

  // Expose the showAllIndividualPanels function to parent via callback
  useEffect(() => {
    if (onShowAllPanels) {
      onShowAllPanels(showAllIndividualPanels);
    }
  }, [onShowAllPanels, showAllIndividualPanels]);

  // Show all panels when the component becomes visible
  useEffect(() => {
    if (isVisible) {
      setVisiblePanels({
        totalWarehouse: true,
        storageRoom1: true,
        storageRoom2: true,
        storageRoom3: true
      });
    }
  }, [isVisible]);

  // Get box color - memoized to prevent recreating on each render
  const getBoxColor = useCallback((box) => {
    if (!box.WeekofHarvest) return 'other';
    
    // Extract week from WeekofHarvest (e.g., "WEEK1", "WEEK2", etc.)
    const weekMatch = box.WeekofHarvest.toUpperCase().match(/WEEK(\d+)/);
    if (weekMatch) {
      const weekNum = parseInt(weekMatch[1]);
      const weekColorMap = {
        1: 'red',
        2: 'orange',
        3: 'yellow',
        4: 'green',
        5: 'blue',
        6: 'lavender',
        7: 'purple',
        8: 'pink'
      };
      return weekColorMap[weekNum] || 'other';
    }
    
    return 'other';
  }, []);

  // Get all unique colors present in the data - memoized
  const uniqueColors = useMemo(() => {
    const colors = new Set();
    boxData.forEach(box => {
      colors.add(getBoxColor(box));
    });
    return Array.from(colors).sort();
  }, [boxData, getBoxColor]);

  // Color palette mapping - expanded to handle more colors
  const colorPalette = useMemo(() => ({
    red: '#dc3545',
    green: '#28a745', 
    gold: '#ffc107',
    golden: '#ffc107',
    purple: '#6f42c1',
    orange: '#fd7e14',
    yellow: '#ffc107',
    blue: '#007bff',
    pink: '#e83e8c',
    brown: '#795548',
    white: '#f8f9fa',
    black: '#343a40',
    grey: '#6c757d',
    gray: '#6c757d',
    other: '#868e96'
  }), []);

  // Get color hex code for a color name
  const getColorHex = useCallback((colorName) => {
    return colorPalette[colorName] || '#868e96'; // default gray for unknown colors
  }, [colorPalette]);

  const togglePanel = useCallback((panelKey) => {
    setVisiblePanels(prev => ({
      ...prev,
      [panelKey]: !prev[panelKey]
    }));
  }, []);

  // Memoize warehouse statistics - only recalculate when boxData changes
  const warehouseStats = useMemo(() => {
    // Total capacity: all X (1-27), all logical Y (1-24), all levels (1-9)
    const totalCapacity = 27 * 24 * 9;
    const stats = {
      totalBins: boxData.length,
      totalCapacity,
      freeSpace: totalCapacity - boxData.length,
      colorCounts: {}
    };

    // Initialize color counts for all unique colors
    uniqueColors.forEach(color => {
      stats.colorCounts[color] = 0;
    });

    // Count boxes by color
    boxData.forEach(box => {
      const color = getBoxColor(box);
      stats.colorCounts[color]++;
    });

    return stats;
  }, [boxData, getBoxColor, uniqueColors]);

  // Memoize storage room statistics - only recalculate when boxData changes
  const roomStats = useMemo(() => {
    // Room 1: X=1-5, Logical Y=1-12, Levels 1-9
    const room1Capacity = 5 * 12 * 9;
    // Room 2: X=1-5, Logical Y=13-24, Levels 1-9
    const room2Capacity = 5 * 12 * 9;
    // Room 3: X=6-27, Logical Y=1-24, Levels 1-9
    const room3Capacity = 22 * 24 * 9;

    const calculateRoomStats = (roomNumber) => {
      let roomBoxes = [];
      let totalCapacity = 0;
      // Use Y coordinates directly (no conversion needed - already processed)
      if (roomNumber === 1) {
        roomBoxes = boxData.filter(box => {
          const xPos = parseInt(box.x);
          const yPos = parseInt(box.y);
          return xPos >= 1 && xPos <= 5 && yPos >= 1 && yPos <= 12;
        });
        totalCapacity = room1Capacity;
      } else if (roomNumber === 2) {
        roomBoxes = boxData.filter(box => {
          const xPos = parseInt(box.x);
          const yPos = parseInt(box.y);
          return xPos >= 1 && xPos <= 5 && yPos >= 17 && yPos <= 28; // After passage (13-16 + 4 passage = 17-28)
        });
        totalCapacity = room2Capacity;
      } else if (roomNumber === 3) {
        roomBoxes = boxData.filter(box => {
          const xPos = parseInt(box.x);
          const yPos = parseInt(box.y);
          return xPos >= 6 && xPos <= 27 && ((yPos >= 1 && yPos <= 12) || (yPos >= 17 && yPos <= 28));
        });
        totalCapacity = room3Capacity;
      }

      const stats = {
        totalBins: roomBoxes.length,
        totalCapacity,
        freeSpace: totalCapacity - roomBoxes.length,
        colorCounts: {},
        coordinateDetails: {}
      };

      uniqueColors.forEach(color => {
        stats.colorCounts[color] = 0;
      });

      roomBoxes.forEach(box => {
        const xPos = parseInt(box.x);
        const yPos = parseInt(box.y);
        const level = parseInt(box.level);
        const coordKey = `X${xPos}-Y${yPos}-L${level}`;
        if (!stats.coordinateDetails[coordKey]) {
          stats.coordinateDetails[coordKey] = { total: 0 };
          uniqueColors.forEach(color => {
            stats.coordinateDetails[coordKey][color] = 0;
          });
        }
        const color = getBoxColor(box);
        stats.coordinateDetails[coordKey][color]++;
        stats.coordinateDetails[coordKey].total++;
        stats.colorCounts[color]++;
      });

      return stats;
    };

    return {
      room1: calculateRoomStats(1),
      room2: calculateRoomStats(2),
      room3: calculateRoomStats(3)
    };
  }, [boxData, getBoxColor, uniqueColors]);

  if (!isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '80px', // Moved up from 20px to 80px to leave space for the button
      right: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '10px',
      zIndex: 10,
      pointerEvents: 'auto'
    }}>
      {/* Total Warehouse Panel */}
      {/* {visiblePanels.totalWarehouse && (
        <div style={{
          background: '#fff',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '12px 16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          width: '150px',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              TOTALWAREHOUSE
            </h3>
            <button
              onClick={() => togglePanel('totalWarehouse')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: '#999',
                fontSize: '16px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f5f5f5';
                e.target.style.color = '#666';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#999';
              }}
            >
              <BsX />
            </button>
          </div>
          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
            <div style={{ fontWeight: 600, fontSize: '13px', color: '#3a3a3a' }}>
              Total Bins : {warehouseStats.totalBins} / {warehouseStats.totalCapacity}
            </div>
            <div style={{ color: '#176c2a', fontWeight: 600 }}>
              Free Space : {warehouseStats.freeSpace}
            </div>
            {uniqueColors.filter(color => warehouseStats.colorCounts[color] > 0).map(color => (
              <div key={color} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: getColorHex(color) 
                }}></div>
                <span>{color.charAt(0).toUpperCase() + color.slice(1)} Bins : {warehouseStats.colorCounts[color]}</span>
              </div>
            ))}
          </div>
        </div>
      )} */}

      {/* Storage Room 1 Panel */}
      {visiblePanels.storageRoom1 && (
        <div style={{
          background: '#fff',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '12px 16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          width: '150px',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              SMARTFRESH 1
            </h3>
            <button
              onClick={() => togglePanel('storageRoom1')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: '#999',
                fontSize: '16px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f5f5f5';
                e.target.style.color = '#666';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#999';
              }}
            >
              <BsX />
            </button>
          </div>
          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
            <div style={{ color: '#3a3a3a', fontWeight: 600, fontSize: '13px' }}>
              Total Bins : {roomStats.room1.totalBins} / {roomStats.room1.totalCapacity}
            </div>
            <div style={{ color: '#176c2a', fontWeight: 600 }}>
              Free Space : {roomStats.room1.freeSpace}
            </div>
            {uniqueColors.filter(color => roomStats.room1.colorCounts[color] > 0).map(color => (
              <div key={color} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: getColorHex(color) 
                }}></div>
                <span>{color.charAt(0).toUpperCase() + color.slice(1)} Bins : {roomStats.room1.colorCounts[color]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Storage Room 2 Panel */}
      {visiblePanels.storageRoom2 && (
        <div style={{
          background: '#fff',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '12px 16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          width: '150px',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              SMARTFRESH 2
            </h3>
            <button
              onClick={() => togglePanel('storageRoom2')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: '#999',
                fontSize: '16px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f5f5f5';
                e.target.style.color = '#666';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#999';
              }}
            >
              <BsX />
            </button>
          </div>
          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
            <div style={{ fontWeight: 600, fontSize: '13px', color: '#3a3a3a' }}>
              Total Bins : {roomStats.room2.totalBins} / {roomStats.room2.totalCapacity}
            </div>
            <div style={{ color: '#176c2a', fontWeight: 600 }}>
              Free Space : {roomStats.room2.freeSpace}
            </div>
            {uniqueColors.filter(color => roomStats.room2.colorCounts[color] > 0).map(color => (
              <div key={color} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: getColorHex(color) 
                }}></div>
                <span>{color.charAt(0).toUpperCase() + color.slice(1)} Bins : {roomStats.room2.colorCounts[color]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Storage Room 3 Panel */}
      {visiblePanels.storageRoom3 && (
        <div style={{
          background: '#fff',
          border: '1px solid #dee2e6',
          borderRadius: '8px',
          padding: '12px 16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
          width: '150px',
          position: 'relative'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <h3 style={{
              margin: '0',
              fontSize: '16px',
              fontWeight: '600',
              color: '#333'
            }}>
              COOL STORE
            </h3>
            <button
              onClick={() => togglePanel('storageRoom3')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: '#999',
                fontSize: '16px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f5f5f5';
                e.target.style.color = '#666';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'none';
                e.target.style.color = '#999';
              }}
            >
              <BsX />
            </button>
          </div>
          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
            <div style={{ fontWeight: 600, fontSize: '13px', color: '#3a3a3a' }}>
              Total Bins : {roomStats.room3.totalBins} / {roomStats.room3.totalCapacity}
            </div>
            <div style={{ color: '#176c2a', fontWeight: 600 }}>
              Free Space : {roomStats.room3.freeSpace}
            </div>
            {uniqueColors.filter(color => roomStats.room3.colorCounts[color] > 0).map(color => (
              <div key={color} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: getColorHex(color) 
                }}></div>
                <span>{color.charAt(0).toUpperCase() + color.slice(1)} Bins : {roomStats.room3.colorCounts[color]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
