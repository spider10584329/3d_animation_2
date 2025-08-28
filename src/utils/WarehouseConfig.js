// Warehouse dimensions and grid configuration
export const WAREHOUSE_CONFIG = {
  // Warehouse size setting unit according to box size
  binX: 27,
  binY: 24,
  binZ: 9,

  // Passage configuration
  passageStartY: 13, // Y position where passage begins (boxes 1-12 are before passage)
  passageWidth: 4,   // Width of the passage in box units

  // Storage room gap configuration
  storageGapAfterX: 5, // Gap after X position 5 (between storage rooms and freezer)
  storageGapWidth: 0.5,  // Width of the gap in box units (0.5 units = 1/2)

   // Grid divisions
  divisionsX: 27,  // this.binX,
  divisionsY: 28,  // this.binY + this.passageWidth, 
  divisionsZ: 9, // this.binZ,  // Levels

  // Dimensions (add extra width for the storage gap)
  width: 55, // 27 boxes * 2 units + 0.5 gap units = 54 + 1 = 55 (maintains original box size + 0.5 unit gap)
  depth: 58, // this.divisionsY * 2,
  height: 12, // this.divisionsZ * 2,

  // Calculate cell dimensions
  get cellWidth() { return 2; }, // Keep original box width of 2 units
  get cellHeight() { return this.height / this.divisionsZ; },
  get cellDepth() { return this.depth / this.divisionsY; },
  
  // Helper functions to calculate positions
  getHalfWidth() { return this.width / 2; },
  getHalfHeight() { return this.height / 2; },
  getHalfDepth() { return this.depth / 2; },
  
  // Get floor position (lowered by floor thickness so lattice sits on top)
  getFloorY() { return -this.height / 2 - 0.2; }, // Floor thickness is 0.2
  
  // Passage helper functions
  isYPositionAfterPassage(yPos) {
    return yPos >= this.passageStartY;
  },
  
  // Get visual Y position (adds passage width offset if needed)
  getVisualYPosition(logicalY) {
    return logicalY >= this.passageStartY ? logicalY + this.passageWidth : logicalY;
  },
  
  // Get logical Y position (removes passage width offset if needed)
  getLogicalYPosition(visualY) {
    return visualY >= (this.passageStartY) ? visualY - this.passageWidth : visualY;
  },

  // Storage gap helper functions
  isXPositionAfterGap(xPos) {
    return xPos > this.storageGapAfterX;
  },

  // Get visual X position (adds storage gap offset if needed)
  getVisualXPosition(logicalX) {
    return logicalX > this.storageGapAfterX ? logicalX + this.storageGapWidth : logicalX;
  },

  // Get logical X position (removes storage gap offset if needed) 
  getLogicalXPosition(visualX) {
    return visualX > (this.storageGapAfterX + this.storageGapWidth) ? visualX - this.storageGapWidth : visualX;
  }
};

// Export individual constants for direct imports
export const {
  binX,
  binY,
  binZ,
  width,
  height,
  depth,
  divisionsX,
  divisionsY,
  divisionsZ,
  cellWidth,
  cellHeight,
  cellDepth,
  passageStartY,
  passageWidth,
  storageGapAfterX,
  storageGapWidth
} = WAREHOUSE_CONFIG;
