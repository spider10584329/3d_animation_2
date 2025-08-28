import React, { useState } from 'react';
import { BsBox, BsBorder, BsBoxArrowDown, BsBoxArrowRight, BsBoxArrowUp,  BsCalendar2Check, BsCalendar2Heart, BsUpcScan, BsUiChecks, BsUiChecksGrid, BsBox2, BsClipboardData, BsPersonCheck } from "react-icons/bs";
import { GrFilter } from "react-icons/gr";
import { WAREHOUSE_CONFIG } from '../utils/WarehouseConfig';

//

// Helper function to determine color key from WeekofHarvest
function getColorKeyFromWeekofHarvest(weekofHarvest) {
  if (!weekofHarvest || typeof weekofHarvest !== 'string' || weekofHarvest.trim() === '') {
    return 'empty';
  }
  
  // Extract week from WeekofHarvest - handle various formats like "WEEK 1", "WEEK1", "Week 1", etc.
  const weekMatch = weekofHarvest.toUpperCase().match(/WEEK\s*(\d+)/);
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
    return weekColorMap[weekNum] || 'empty';
  }
  
  // If no week pattern found, try to extract just numbers
  const numberMatch = weekofHarvest.match(/(\d+)/);
  if (numberMatch) {
    const weekNum = parseInt(numberMatch[1]);
    if (weekNum >= 1 && weekNum <= 8) {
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
      return weekColorMap[weekNum] || 'empty';
    }
  }
  
  return 'empty';
}

// No Y coordinate conversion needed - animation.json data is already processed

// Helper function to get color display name
function getColorDisplayName(colorKey) {
  const displayNames = {
    red: 'Week 1 (Red)',
    orange: 'Week 2 (Orange)',
    yellow: 'Week 3 (Yellow)',
    green: 'Week 4 (Green)',
    blue: 'Week 5 (Blue)',
    lavender: 'Week 6 (Lavender)',
    purple: 'Week 7 (Purple)',
    pink: 'Week 8 (Pink)',
    lightgrey: 'Empty/Other'
  };
  return displayNames[colorKey] || colorKey;
}


export default function FilterPanel({ open, onClose, boxData, onFilterApply, onViewModeChange, addToast }) {
  const [filters, setFilters] = useState({
    binName: '',
    areaName: '',
    level: '',
    storedAt: '',
    growerName: '',
    varietyName: '',
    xPosition: '',
    yPosition: '',
    binDeliveryNo: '',
    blockCode: '',
    subdivCode: '',
    harvestDate: '',
    maturityCode: ''
  });

  const [viewMode, setViewMode] = useState('transparent'); // 'transparent' or 'hidden'

  // Clear all filters
  const clearAllFilters = () => {
    const clearedFilters = {
      binName: '',
      areaName: '',
      level: '',
      storedAt: '',
      growerName: '',
      varietyName: '',
      xPosition: '',
      yPosition: '',
      binDeliveryNo: '',
      blockCode: '',
      subdivCode: '',
      harvestDate: '',
      maturityCode: ''
    };
    setFilters(clearedFilters);
    onFilterApply(clearedFilters);
    
    // Show toast with all boxes when filters are cleared
    calculateAndShowFilteredResults(clearedFilters);
  };

  // Get unique values for dropdowns from boxData
  const getUniqueValues = (field) => {
    if (!boxData || boxData.length === 0) return [];
    return [...new Set(boxData.map(box => box[field]).filter(Boolean))];
  };

  // Get unique Y positions from actual data (already processed)
  const getUniqueYPositions = () => {
    if (!boxData || boxData.length === 0) return [];
    return [...new Set(boxData.map(box => box.y).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
  };

  // Helper function to convert numeric position (1-24) to letter (A-X)
  const convertNumberToYLetter = (number) => {
    if (number >= 1 && number <= 24) {
      return String.fromCharCode(64 + number); // 65 is 'A', so 64 + 1 = 'A'
    }
    return number.toString();
  };

  // Get unique dates and sort them chronologically
  const getUniqueDates = () => {
    if (!boxData || boxData.length === 0) return [];
    // Use the correct field name 'WeekofHarvest' to match the new data format
    const dates = [...new Set(boxData.map(box => box.WeekofHarvest).filter(val => val && typeof val === 'string'))];
    // Ensure all values are strings before comparing
    return dates.sort((a, b) => String(b).localeCompare(String(a)));
  };

  // Get unique harvest dates and sort them chronologically
  const getUniqueHarvestDates = () => {
    if (!boxData || boxData.length === 0) return [];
    const dates = [...new Set(boxData.map(box => box.HarvestDate).filter(val => val && typeof val === 'string'))];
    return dates.sort((a, b) => String(b).localeCompare(String(a)));
  };

  // Function to calculate and display filtered results
  const calculateAndShowFilteredResults = (filters) => {
    if (!boxData || boxData.length === 0) return;

    // Apply the same filter logic as in App.jsx
    const filteredBoxes = boxData.filter(box => {
      // If no filters are active, show all boxes
      if (!filters || Object.values(filters).every(filter => !filter)) {
        return true;
      }

      // Check each filter condition with new field names
      if (filters.binName &&
          !box.BinNo?.toLowerCase().includes(filters.binName.toLowerCase())) {
        return false;
      }

      if (filters.areaName &&
          box.OrchardCode !== filters.areaName) {
        return false;
      }

      if (filters.level &&
          box.level?.toString() !== filters.level) {
        return false;
      }

      if (filters.storedAt &&
          box.WeekofHarvest !== filters.storedAt) {
        return false;
      }

      if (filters.growerName &&
          box.Orchard !== filters.growerName) {
        return false;
      }

      if (filters.varietyName &&
          box.StorageTypeCode !== filters.varietyName) {
        return false;
      }

      if (filters.xPosition &&
          box.x?.toString() !== filters.xPosition) {
        return false;
      }

      if (filters.yPosition &&
          box.y?.toString() !== filters.yPosition) {
        return false;
      }

      // New filter conditions
      if (filters.binDeliveryNo &&
          box.BinDeliveryNo !== filters.binDeliveryNo) {
        return false;
      }

      if (filters.blockCode &&
          box.BlockCode !== filters.blockCode) {
        return false;
      }

      if (filters.subdivCode &&
          box.SubdivCode !== filters.subdivCode) {
        return false;
      }

      if (filters.harvestDate &&
          box.HarvestDate !== filters.harvestDate) {
        return false;
      }

      if (filters.maturityCode &&
          box.MaturityCode !== filters.maturityCode) {
        return false;
      }

      return true;
    });

    // Calculate color breakdown using StorageTypeCode instead of VarietyName
    const colorCounts = {};
    filteredBoxes.forEach(box => {
      const colorKey = getColorKeyFromWeekofHarvest(box.WeekofHarvest);
      colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
    });

    // Create toast message
    const totalCount = filteredBoxes.length;
    const totalBoxes = boxData.length;
    
    if (totalCount === 0) {
      addToast('No boxes match the current filters', 'warning');
      return;
    }

    if (totalCount === totalBoxes) {
      // No filters applied or all boxes match
      const colorBreakdown = Object.entries(colorCounts)
        .map(([colorKey, count]) => `${getColorDisplayName(colorKey)}: ${count}`)
        .join(', ');
      addToast(`Showing all ${totalCount} boxes - ${colorBreakdown}`, 'info');
    } else {
      // Filters are applied
      const colorBreakdown = Object.entries(colorCounts)
        .map(([colorKey, count]) => `${getColorDisplayName(colorKey)}: ${count}`)
        .join(', ');
      addToast(`Filtered ${totalCount} of ${totalBoxes} boxes - ${colorBreakdown}`, 'success');
    }
  };

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...filters,
      [field]: value
    };
    setFilters(newFilters);
    onFilterApply(newFilters);
    
    // Calculate and show filtered results in toast
    calculateAndShowFilteredResults(newFilters);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    if (onViewModeChange) {
      onViewModeChange(mode);
    }
  };

  if (!open) return null;

  return (
    <>
      <style>
        {`
          .close-btn:hover {
            background-color: #e9ecef !important;
            border-color: #adb5bd !important;
            color: #495057 !important;
          }
        `}
      </style>
      <div style={{
      position: 'fixed',
      bottom: '10px',
      left: '10px',
      width: '250px',
      maxHeight: 'calc(100vh - 100px)',
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
      border: '1px solid #e9ecef',
      zIndex: 10,
      overflow: 'hidden',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
       
        padding: '10px 10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          paddingTop : '10px',
          gap: '8px'
        }}>
          <span style={{ fontSize: '22px', color: '#555' }}><GrFilter /></span>
          <h3 style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: '600',
            color: '#000'
          }}>
            Filter Panel
          </h3>
        </div>
        <button 
        className="close-btn" 
        onClick={onClose} 
        title="Close Info Panel"
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: '#f8f9fa',
          border: '1px solid #dee2e6',
          fontSize: '18px',
          color: '#6c757d',
          cursor: 'pointer',
          padding: '0',
          borderRadius: '6px',
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          lineHeight: '1',
          fontFamily: 'Arial, sans-serif',
          zIndex: 22,
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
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
      <div style={{ 
        padding: '0 20px 20px 20px',
        maxHeight: 'calc(100vh - 200px)',
        overflowY: 'auto'
      }}>
        {/* Clear All Filters Button and Toggle */}
        <div style={{         
          borderBottom: '1px solid #e9ecef',
          marginBottom: '10px'
        }}>
        <div style={{
          margin:'5px',
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
          <button
            onClick={clearAllFilters}
            style={{
              flex: 1,
              padding: '10px 16px',
              backgroundColor: '#f6f8fa',
              border: '1px solid #d0d7de',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              color: '#24292f',
              transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              outline: 'none'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#f3f4f6';
              e.target.style.borderColor = '#8c959f';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = '#f6f8fa';
              e.target.style.borderColor = '#d0d7de';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#0969da';
              e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#d0d7de';
              e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}
          >
            Clear All Filters
          </button>
        </div>
        <div style={{
          marginBottom:'10px',
          display: 'flex',
          gap: '12px',
          
          alignItems: 'center'
        }}> 
          {/* Toggle Button */}
          <div style={{
            display: 'flex',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            overflow: 'hidden',
            backgroundColor: '#f6f8fa',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            width: '100%'
          }}>
            <button
              onClick={() => handleViewModeChange('transparent')}
              style={{
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: '500',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'transparent' ? '#0969da' : 'transparent',
                color: viewMode === 'transparent' ? '#ffffff' : '#656d76',
                transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
                position: 'relative',
                minWidth: '85px',
                textAlign: 'center',
                width: '100%',
                borderRadius: viewMode === 'transparent' ? '5px 0 0 5px' : '0',
                boxShadow: viewMode === 'transparent' ? '0 1px 3px rgba(9, 105, 218, 0.3)' : 'none',
                transform: viewMode === 'transparent' ? 'translateY(-1px)' : 'translateY(0)',
                outline: 'none'
              }}
              onMouseOver={(e) => {
                if (viewMode !== 'transparent') {
                  e.target.style.backgroundColor = '#f3f4f6';
                  e.target.style.color = '#24292f';
                }
              }}
              onMouseOut={(e) => {
                if (viewMode !== 'transparent') {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#656d76';
                }
              }}
              onFocus={(e) => {
                if (viewMode !== 'transparent') {
                  e.target.style.boxShadow = '0 0 0 2px rgba(9, 105, 218, 0.2)';
                }
              }}
              onBlur={(e) => {
                if (viewMode !== 'transparent') {
                  e.target.style.boxShadow = 'none';
                }
              }}
            >
              Transparent
            </button>
            <div style={{
              width: '1px',
              backgroundColor: '#d0d7de',
              alignSelf: 'stretch'
            }}></div>
            <button
              onClick={() => handleViewModeChange('hidden')}
              style={{
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: '500',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'hidden' ? '#0969da' : 'transparent',
                color: viewMode === 'hidden' ? '#ffffff' : '#656d76',
                transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
                position: 'relative',
                minWidth: '85px',
                width: '100%',
                textAlign: 'center',
                borderRadius: viewMode === 'hidden' ? '0 5px 5px 0' : '0',
                boxShadow: viewMode === 'hidden' ? '0 1px 3px rgba(9, 105, 218, 0.3)' : 'none',
                transform: viewMode === 'hidden' ? 'translateY(-1px)' : 'translateY(0)',
                outline: 'none'
              }}
              onMouseOver={(e) => {
                if (viewMode !== 'hidden') {
                  e.target.style.backgroundColor = '#f3f4f6';
                  e.target.style.color = '#24292f';
                }
              }}
              onMouseOut={(e) => {
                if (viewMode !== 'hidden') {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#656d76';
                }
              }}
              onFocus={(e) => {
                if (viewMode !== 'hidden') {
                  e.target.style.boxShadow = '0 0 0 2px rgba(9, 105, 218, 0.2)';
                }
              }}
              onBlur={(e) => {
                if (viewMode !== 'hidden') {
                  e.target.style.boxShadow = 'none';
                }
              }}
            >
              Hidden
            </button>
          </div>
        </div>
      </div>

      {/* Bin Name Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.binName ? '#088a0f' : '#555'
          }}><BsBox /></span>
          {/* <label htmlFor="bin-name-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Bin Name
          </label> */}
        </div>
        <input
          id="bin-name-filter"
          type="text"
          placeholder="bin number..."
          value={filters.binName}
          onChange={(e) => handleFilterChange('binName', e.target.value)}
          style={{
            flex: 1,
            width : '100%' ,
            padding: '8px 12px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            color: '#333',
            backgroundColor: '#ffffff'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        />
      </div>

      {/* Area Name Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.areaName ? '#088a0f' : '#555'
          }}><BsBorder /></span>
          {/* <label htmlFor="area-name-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Area Name
          </label> */}
        </div>
        <select
          id="area-name-filter"
          value={filters.areaName}
          onChange={(e) => handleFilterChange('areaName', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Orchard Codes</option>
          {getUniqueValues('OrchardCode').map(area => (
            <option key={area} value={area}>{area}</option>
          ))}
        </select>
      </div>
      
      {/* Operator Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.growerName ? '#088a0f' : '#555'
          }}><BsPersonCheck /></span>
          {/* <label htmlFor="grower-name-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Grower Name
          </label> */}
        </div>
        <select
          id="grower-name-filter"
          value={filters.growerName}
          onChange={(e) => handleFilterChange('growerName', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            maxWidth: '180px',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Orchards</option>
          {getUniqueValues('Orchard').map(grower => (
            <option key={grower} value={grower}>{grower}</option>
          ))}
        </select>
      </div>

      {/* X-axis Position Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.xPosition ? '#088a0f' : '#555'
          }}><BsBoxArrowDown /></span>
          {/* <label htmlFor="x-position-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            X-axis
          </label> */}
        </div>
        <select
          id="x-position-filter"
          value={filters.xPosition}
          onChange={(e) => handleFilterChange('xPosition', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All X Positions</option>
          {getUniqueValues('x').sort((a, b) => Number(a) - Number(b)).map(xPos => (
            <option key={xPos} value={xPos}>{xPos}</option>
          ))}
        </select>
      </div>

      {/* Y-axis Position Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.yPosition ? '#088a0f' : '#555'
          }}><BsBoxArrowRight /></span>
          {/* <label htmlFor="y-position-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Y-axis
          </label> */}
        </div>
        <select
          id="y-position-filter"
          value={filters.yPosition}
          onChange={(e) => handleFilterChange('yPosition', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Y Positions</option>
          {getUniqueYPositions().map(yPos => (
            <option key={yPos} value={yPos}>{yPos}</option>
          ))}
        </select>
      </div>

      {/* Level Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.level ? '#088a0f' : '#555'
          }}><BsBoxArrowUp /></span>
          {/* <label htmlFor="level-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Level
          </label> */}
        </div>
        <select
          id="level-filter"
          value={filters.level}
          onChange={(e) => handleFilterChange('level', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="" style={{color:"#555"}}>All Levels</option>
          {getUniqueValues('level')
            .map(level => ({ original: level, numeric: parseInt(level) || 0 }))
            .sort((a, b) => a.numeric - b.numeric)
            .map(({ original }) => (
              <option key={original} value={original}>{original}</option>
            ))}
        </select>
      </div>
      
      {/* Harvest Date Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.harvestDate ? '#088a0f' : '#555'
          }}><BsCalendar2Heart /></span>
        </div>
        <select
          id="harvest-date-filter"
          value={filters.harvestDate}
          onChange={(e) => handleFilterChange('harvestDate', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Harvest Dates</option>
          {getUniqueHarvestDates().map(harvestDate => (
            <option key={harvestDate} value={harvestDate}>{harvestDate}</option>
          ))}
        </select>
      </div>

      {/* Stored Date Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.storedAt ? '#088a0f' : '#555'
          }}>< BsCalendar2Check /></span>
          {/* <label htmlFor="stored-date-filter" style={{
            fontSize: '14px',
            fontWeight: '500',
            color: '#333',
            whiteSpace: 'nowrap'
          }}>
            Stored Date
          </label> */}
        </div>
        <select
          id="stored-date-filter"
          value={filters.storedAt}
          onChange={(e) => handleFilterChange('storedAt', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Week of Harvest</option>
          {getUniqueDates().map(date => (
            <option key={date} value={date}>
              {date}
            </option>
          ))}
        </select>
      </div>      
            

      {/* Variety Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.varietyName ? '#088a0f' : '#555'
          }}><BsClipboardData /></span>
        
        </div>
        <select
          id="variety-filter"
          value={filters.varietyName}
          onChange={(e) => handleFilterChange('varietyName', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Storage Types</option>
          {getUniqueValues('StorageTypeCode').map(variety => (
            <option key={variety} value={variety}>{variety}</option>
          ))}
        </select>
      </div>

      {/* Bin Delivery Number Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.binDeliveryNo ? '#088a0f' : '#555'
          }}><BsBox2 /></span>
        </div>
        <select
          id="bin-delivery-filter"
          value={filters.binDeliveryNo}
          onChange={(e) => handleFilterChange('binDeliveryNo', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Delivery Numbers</option>
          {getUniqueValues('BinDeliveryNo').map(deliveryNo => (
            <option key={deliveryNo} value={deliveryNo}>{deliveryNo}</option>
          ))}
        </select>
      </div>

      {/* Block Code Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.blockCode ? '#088a0f' : '#555'
          }}><BsUiChecksGrid  /></span>
        </div>
        <select
          id="block-code-filter"
          value={filters.blockCode}
          onChange={(e) => handleFilterChange('blockCode', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Block Codes</option>
          {getUniqueValues('BlockCode').map(blockCode => (
            <option key={blockCode} value={blockCode}>{blockCode}</option>
          ))}
        </select>
      </div>

      {/* Subdivision Code Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.subdivCode ? '#088a0f' : '#555'
          }}><BsUiChecks /></span>
        </div>
        <select
          id="subdiv-code-filter"
          value={filters.subdivCode}
          onChange={(e) => handleFilterChange('subdivCode', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Subdiv Codes</option>
          {getUniqueValues('SubdivCode').map(subdivCode => (
            <option key={subdivCode} value={subdivCode}>{subdivCode}</option>
          ))}
        </select>
      </div>

      

      {/* Maturity Code Filter */}
      <div style={{ 
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: '20px'
        }}>
          <span style={{ 
            fontSize: '20px',
            color: filters.maturityCode ? '#088a0f' : '#555'
          }}><BsUpcScan /></span>
        </div>
        <select
          id="maturity-code-filter"
          value={filters.maturityCode}
          onChange={(e) => handleFilterChange('maturityCode', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px 8px 12px',
            paddingRight: '8px',
            border: '1px solid #d0d7de',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box',
            transition: 'all 0.2s cubic-bezier(0.3, 0, 0.5, 1)',
            outline: 'none',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
            color: '#333',
            backgroundPosition: 'right 8px center'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#0969da';
            e.target.style.boxShadow = '0 0 0 3px rgba(9, 105, 218, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#d0d7de';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="">All Maturity Codes</option>
          {getUniqueValues('MaturityCode').map(maturityCode => (
            <option key={maturityCode} value={maturityCode}>{maturityCode}</option>
          ))}
        </select>
      </div>

      {/* Color Legend */}
      {/* <div style={{ marginTop: '24px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '500',
          color: '#666',
          marginBottom: '12px'
        }}>
          Color Legend:
        </label>
        <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              display: 'inline-block', 
              width: '12px', 
              height: '12px', 
              backgroundColor: '#fcc857ff', 
              borderRadius: '50%' 
            }}></span>
            <span style={{ color: '#666' }}>Gold Kiwifruit</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              display: 'inline-block', 
              width: '12px', 
              height: '12px', 
              backgroundColor: '#28d628', 
              borderRadius: '50%' 
            }}></span>
            <span style={{ color: '#666' }}>Green Kiwifruit</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              display: 'inline-block', 
              width: '12px', 
              height: '12px', 
              backgroundColor: '#ff3d4d', 
              borderRadius: '50%' 
            }}></span>
            <span style={{ color: '#666' }}>Red Kiwifruit</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              display: 'inline-block', 
              width: '12px', 
              height: '12px', 
              backgroundColor: '#883ef7', 
              borderRadius: '50%' 
            }}></span>
            <span style={{ color: '#666' }}>Purple Kiwifruit</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ 
              display: 'inline-block', 
              width: '12px', 
              height: '12px', 
              backgroundColor: '#fd843eff', 
              borderRadius: '50%' 
            }}></span>
            <span style={{ color: '#666' }}>Orange Kiwifruit</span>
          </div>
        </div>
      </div> */}
      </div>
    </div>
    </>
  );
}
