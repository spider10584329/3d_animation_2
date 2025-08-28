import React from 'react';
import Cube from './Cube';
import { WAREHOUSE_CONFIG } from '../utils/WarehouseConfig';

// Color mapping for WEEK1-WEEK8 based on WeekofHarvest
const weekColorMap = {
  'WEEK1': 'red',
  'WEEK2': 'orange',
  'WEEK3': 'yellow',
  'WEEK4': 'green',
  'WEEK5': 'blue',
  'WEEK6': 'lavender',
  'WEEK7': 'purple',
  'WEEK8': 'pink',
  'empty': 'lightgrey'
};

// Helper function to determine color key from WeekofHarvest
function getColorKeyFromWeekofHarvest(weekofHarvest) {
  if (!weekofHarvest || weekofHarvest.trim() === '') {
    return 'empty';
  }
  
  // Extract week from WeekofHarvest (e.g., "WEEK1", "WEEK 1", "week1", etc.)
  // Handle both "WEEK1" and "WEEK 1" formats
  const weekMatch = weekofHarvest.toUpperCase().match(/WEEK\s*(\d+)/);
  if (weekMatch) {
    const weekKey = `WEEK${weekMatch[1]}`;
    return weekColorMap[weekKey] ? weekColorMap[weekKey] : 'empty';
  }  
  return 'empty';
}

// No Y coordinate conversion needed - animation.json data is already processed

export default function LatticeBox({
  selectedBox,
  setSelectedBox,
  boxData = [],
  boxMatchesFilters,
  viewMode = 'transparent',
}) {
  
  const { width: warehouseWidth, depth: warehouseDepth, height: warehouseLevels, cellWidth, cellHeight, cellDepth } = WAREHOUSE_CONFIG;
  
 
   
  return (
    <group>
      {boxData.map((box, idx) => {
        const isEmpty = !box.WeekofHarvest || box.WeekofHarvest.trim() === '';
        const colorKey = getColorKeyFromWeekofHarvest(box.WeekofHarvest);

        const matchesFilters = boxMatchesFilters ? boxMatchesFilters(box) : true;
        
        // If viewMode is 'hidden' and box doesn't match filters, don't render it at all
        if (viewMode === 'hidden' && !matchesFilters) {
          return null;
        }
        
        // Use Y coordinate directly (no conversion needed - already processed)
        const yPosition = box.y;
        
        // Calculate positions - boxes aligned with warehouse grid
        // Add storage gap offset for boxes after position 5 (freezer area)
        const storageGapOffset = box.x > WAREHOUSE_CONFIG.storageGapAfterX ?
          WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
        
        // Position boxes to align exactly with grid lines - no additional margin
        const posX = -warehouseWidth / 2 + cellWidth / 2 + (box.x - 1) * cellWidth + storageGapOffset;
        const posY = -warehouseDepth / 2 + cellDepth / 2 + (yPosition - 1) * cellDepth;
        const posZ = -warehouseLevels / 2 + cellHeight / 2 + (box.level - 1) * cellHeight;

        return (
          <Cube
            key={idx}
            position={[posX, posZ, posY]}
            colorKey={colorKey}
            selected={selectedBox &&
              selectedBox.x === box.x &&
              selectedBox.y === yPosition &&
              selectedBox.level === box.level}
            onClick={(event) => { setSelectedBox(box, event); }}
            cellWidth={cellWidth}
            cellHeight={cellHeight}
            cellDepth={cellDepth}
            empty={isEmpty}
            filtered={!matchesFilters}
            viewMode={viewMode}
          />
        );
      })}
    </group>
  );
}
