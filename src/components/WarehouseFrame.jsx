import React, { useMemo } from 'react';
import { Text } from '@react-three/drei';
import { WAREHOUSE_CONFIG } from '../utils/WarehouseConfig';

// Draws the static warehouse grid, frame, and floor only (no boxes)
export default function WarehouseFrame({ 
  width = WAREHOUSE_CONFIG.width, 
  height = WAREHOUSE_CONFIG.height, 
  depth = WAREHOUSE_CONFIG.depth 
}) {
  const { divisionsX, divisionsY, divisionsZ } = WAREHOUSE_CONFIG;
  
  // Add small buffer to warehouse dimensions to ensure boundaries are always visible
  const frameBuffer = 0.2; // Small buffer to keep frame visible when boxes are against walls
  const frameWidth = width + frameBuffer;
  const frameHeight = height + frameBuffer; 
  const frameDepth = depth + frameBuffer;
  
  // Use original warehouse dimensions for grid line calculations to align with box positions
  // Use the same cellWidth from config to ensure perfect alignment
  const cellWidth = WAREHOUSE_CONFIG.cellWidth;
  const cellHeight = height / divisionsZ;
  const cellDepth = depth / divisionsY;

  // Warehouse floor (positioned so lattice sits on top of floor surface)
  const floorThickness = 0.2;
  const floorY = -height / 2 - floorThickness; // Lower floor by its thickness
  const extraWidth = width * 0.1; // 25% extra width on left side only
  const floorWidth = width + extraWidth;
  const floorPositionX = -extraWidth / 2; // Shift floor left to extend only on left side
  const floor = (
    <mesh position={[floorPositionX, floorY, 0]} receiveShadow renderOrder={0}>
      <boxGeometry args={[floorWidth, floorThickness, depth]} />
      <meshStandardMaterial 
        color="#80ccff" 
        depthTest={true}
        depthWrite={true}
      />
    </mesh>
  );

  // Central hallway floor (configurable width and position)
  const hallwayWidth = WAREHOUSE_CONFIG.passageWidth * cellDepth; // Use configured passage width
  const hallwayY = floorY + 0.05; // Slightly above main floor to prevent z-fighting
  // Position hallway based on configured passage start position
  const passageStartPosition = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth; // Convert to world position
  const hallwayZ = -depth / 2 + passageStartPosition + hallwayWidth / 2; // Centered in the passage gap
  const hallwayFloorWidth = floorWidth; // Same width as main floor (includes left extension)
  const hallwayPositionX = floorPositionX; // Same position as main floor
  const hallwayFloor = (
    <mesh position={[hallwayPositionX, hallwayY, hallwayZ]} receiveShadow renderOrder={1}>
      <boxGeometry args={[hallwayFloorWidth, floorThickness, hallwayWidth]} />
      <meshStandardMaterial 
        color="#4bacec" 
        depthTest={true}
        depthWrite={true}
      />
    </mesh>
  );

  // Helper to draw grid lines on a face
  function FaceGrid({ face }) {
    const w = frameWidth / 2;
    const h = frameHeight / 2;
    const d = frameDepth / 2;
    
    const regularLines = [];
    const emphasizedLines = [];
    
    if (face === 'top') {
      for (let i = 1; i < divisionsX; i++) {
        // Add storage gap offset for grid lines after position 5 (freezer area)
        const storageGapOffset = i > WAREHOUSE_CONFIG.storageGapAfterX ? 
          WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
        
        // Use same reference point as boxes: -width/2 + i * cellWidth + gap
        const x = -width / 2 + i * cellWidth + storageGapOffset;
        // Calculate passage boundaries using configuration
        const beforePassageEnd = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth;
        const afterPassageStart = (WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth - 1) * cellDepth;
        
        const lineSegments = [
          [[x, h, -d + (frameBuffer/2)], [x, h, (-d + (frameBuffer/2) + beforePassageEnd)]],
          [[x, h, (-d + (frameBuffer/2) + afterPassageStart)], [x, h, d - (frameBuffer/2)]]
        ];
        // Every 3rd vertical line is emphasized
        if (i % 3 === 0) {
          emphasizedLines.push(...lineSegments);
        } else {
          regularLines.push(...lineSegments);
        }
      }
      for (let j = 1; j < divisionsY; j++) {
        const z = -d + (frameBuffer/2) + j * cellDepth; // Use expanded frame coordinate system
        // Only draw lines outside the passage area (using configuration)
        const beforePassageMax = WAREHOUSE_CONFIG.passageStartY - 1;
        const afterPassageMin = beforePassageMax + WAREHOUSE_CONFIG.passageWidth;
        
        if (j <= beforePassageMax || j >= afterPassageMin) {
          const lineSegment = [[-w + (frameBuffer/2), h, z], [w - (frameBuffer/2), h, z]];
          // Every 4th horizontal line is emphasized
          if (j % 4 === 0) {
            emphasizedLines.push(lineSegment);
          } else {
            regularLines.push(lineSegment);
          }
        }
      }
    }
    if (face === 'front') {
      for (let i = 1; i < divisionsX; i++) {
        // Add storage gap offset for grid lines after position 5 (freezer area)
        const storageGapOffset = i > WAREHOUSE_CONFIG.storageGapAfterX ? 
          WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
        // Use same reference point as boxes: -width/2 + i * cellWidth + gap
        const x = -width / 2 + i * cellWidth + storageGapOffset;
        const lineSegment = [[x, -h, -d], [x, h, -d]];
        // Every 3rd vertical line is emphasized (consistent with other faces)
        if (i % 3 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
      for (let j = 1; j < divisionsZ; j++) {
        const y = -h + (frameBuffer/2) + j * cellHeight; // Use expanded frame coordinate system
        const lineSegment = [[-w + (frameBuffer/2), y, -d], [w - (frameBuffer/2), y, -d]];
        // Every 3rd horizontal line is emphasized (to connect with left/right faces)
        if (j % 3 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
    }
    if (face === 'back') {
      for (let i = 1; i < divisionsX; i++) {
        // Add storage gap offset for grid lines after position 5 (freezer area)
        const storageGapOffset = i > WAREHOUSE_CONFIG.storageGapAfterX ? 
          WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
        
        // Use same reference point as boxes: -width/2 + i * cellWidth + gap
        const x = -width / 2 + i * cellWidth + storageGapOffset;
        const lineSegment = [[x, -h, d], [x, h, d]];
        // Every 3rd vertical line is emphasized (consistent with other faces)
        if (i % 3 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
      for (let j = 1; j < divisionsZ; j++) {
        const y = -h + (frameBuffer/2) + j * cellHeight; // Use expanded frame coordinate system
        const lineSegment = [[-w + (frameBuffer/2), y, d], [w - (frameBuffer/2), y, d]];
        // Every 3rd horizontal line is emphasized (to connect with left/right faces)
        if (j % 3 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
    }
    if (face === 'left') {
      for (let i = 1; i < divisionsY; i++) {
        const z = -d + (frameBuffer/2) + i * cellDepth; // Use expanded frame coordinate system
        // Only draw lines outside the passage area (using configuration)
        const beforePassageMax = WAREHOUSE_CONFIG.passageStartY - 1;
        const afterPassageMin = WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth;
        
        if (i <= beforePassageMax || i >= afterPassageMin) {
          const lineSegment = [[-w, -h, z], [-w, h, z]];
          if (i % 4 === 0) {
            emphasizedLines.push(lineSegment);
          } else {
            regularLines.push(lineSegment);
          }
        }
      }
      for (let j = 1; j < divisionsZ; j++) {
        const y = -h + (frameBuffer/2) + j * cellHeight; // Use expanded frame coordinate system
        // Calculate passage boundaries using configuration
        const beforePassageEnd = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth;
        const afterPassageStart = (WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth - 1) * cellDepth;
        
        const lineSegments = [
          [[-w, y, -d + (frameBuffer/2)], [-w, y, (-d + (frameBuffer/2) + beforePassageEnd)]],
          [[-w, y, (-d + (frameBuffer/2) + afterPassageStart)], [-w, y, d - (frameBuffer/2)]]
        ];
        if (j % 3 === 0) {
          emphasizedLines.push(...lineSegments);
        } else {
          regularLines.push(...lineSegments);
        }
      }
    }
    if (face === 'right') {
      for (let i = 1; i < divisionsY; i++) {
        const z = -d + (frameBuffer/2) + i * cellDepth; // Use expanded frame coordinate system
        const lineSegment = [[w, -h, z], [w, h, z]];
        if (i % 4 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
      for (let j = 1; j < divisionsZ; j++) {
        const y = -h + (frameBuffer/2) + j * cellHeight; // Use expanded frame coordinate system
        const lineSegment = [[w, y, -d + (frameBuffer/2)], [w, y, d - (frameBuffer/2)]];
        if (j % 3 === 0) {
          emphasizedLines.push(lineSegment);
        } else {
          regularLines.push(lineSegment);
        }
      }
    }
    
    return (
      <>
        {/* Regular grid lines */}
        {regularLines.map(([start, end], idx) => (
          <line key={`regular-${idx}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={2}
                array={new Float32Array([...start, ...end])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial 
              color="#e9e9e9" 
              opacity={0.15} 
              transparent={true}
              depthTest={true}
              depthWrite={false}
            />
          </line>
        ))}
        {/* Emphasized grid lines (every 4th line) */}
        {emphasizedLines.map(([start, end], idx) => (
          <line key={`emphasized-${idx}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={2}
                array={new Float32Array([...start, ...end])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial 
              color="#e0e0e0" 
              opacity={0.6} 
              transparent={true}
              depthTest={true}
              depthWrite={false}
            />
          </line>
        ))}
      </>
    );
  }

  // Only draw the outer edges (frame)
  const edges = useMemo(() => {
    const w = frameWidth / 2;
    const h = frameHeight / 2;
    const d = frameDepth / 2;
    return [
      [[-w, -h, -d], [-w, h, -d]],
      [[w, -h, -d], [w, h, -d]],
      [[-w, -h, d], [-w, h, d]],
      [[w, -h, d], [w, h, d]],
      [[-w, h, -d], [w, h, -d]],
      [[w, h, -d], [w, h, d]],
      [[w, h, d], [-w, h, d]],
      [[-w, h, d], [-w, h, -d]],
      [[-w, -h, -d], [w, -h, -d]],
      [[w, -h, -d], [w, h, -d]],
      [[w, h, -d], [-w, h, -d]],
      [[-w, h, -d], [-w, -h, -d]],
      [[-w, -h, d], [w, -h, d]],
      [[w, -h, d], [w, h, d]],
      [[w, h, d], [-w, h, d]],
      [[-w, h, d], [-w, -h, d]],
      [[-w, -h, -d], [-w, -h, d]],
      [[-w, -h, d], [-w, h, d]],
      [[-w, h, d], [-w, h, -d]],
      [[-w, h, -d], [-w, -h, -d]],
      [[w, -h, -d], [w, -h, d]],
      [[w, -h, d], [w, h, d]],
      [[w, h, d], [w, h, -d]],
      [[w, h, -d], [w, -h, -d]],
    ];
  }, [frameWidth, frameHeight, frameDepth]);

  return (
    <group renderOrder={10}>
      {floor}
      {hallwayFloor}
      
      {/* Warehouse perimeter outline - only outer edges, no diagonal lines */}
      {(() => {
        const w = frameWidth / 2;
        const h = frameHeight / 2;
        const d = frameDepth / 2;      
        const outerEdges = [
          // Bottom edges
          [[-w, -h, -d], [w, -h, -d]],   // front bottom
          [[w, -h, -d], [w, -h, d]],     // right bottom
          [[w, -h, d], [-w, -h, d]],     // back bottom
          [[-w, -h, d], [-w, -h, -d]],   // left bottom
          // Top edges
          [[-w, h, -d], [w, h, -d]],     // front top
          [[w, h, -d], [w, h, d]],       // right top
          [[w, h, d], [-w, h, d]],       // back top
          [[-w, h, d], [-w, h, -d]],     // left top
          // Vertical edges
          [[-w, -h, -d], [-w, h, -d]],   // front left
          [[w, -h, -d], [w, h, -d]],     // front right
          [[w, -h, d], [w, h, d]],       // back right
          [[-w, -h, d], [-w, h, d]]      // back left
        ];
        
        return outerEdges.map(([[x1, y1, z1], [x2, y2, z2]], idx) => {
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          const midZ = (z1 + z2) / 2;
          
          return (
            <mesh key={`outer-${idx}`} position={[midX, midY, midZ]}>
              <boxGeometry args={[
                Math.abs(x2-x1) || 0.05, 
                Math.abs(y2-y1) || 0.05, 
                Math.abs(z2-z1) || 0.05
              ]} />
              <meshBasicMaterial color="#555" opacity={0.8} transparent={false} />
            </mesh>
          );
        });
      })()}
      
      {/* Storage Room Box Outlines - Two 6×12×6 hexahedrons */}
      {(() => {
        const w = frameWidth / 2;
        const h = frameHeight / 2;
        const d = frameDepth / 2;
        const storageBoxes = [];
        
        // Ensure frameBuffer is properly accessible - create local copy
        const bufferOffset = frameBuffer / 2; // 0.1 when frameBuffer is 0.2
        
        // Storage room dimensions based on warehouse divisions and passage configuration
        // Room 1: Left side, upper - before passage area
        // Room 2: Left side, lower - after passage area
        
        const beforePassageMax = WAREHOUSE_CONFIG.passageStartY - 1;
        const afterPassageMin = beforePassageMax + WAREHOUSE_CONFIG.passageWidth;
        
        // Room 1 boundaries (left side, upper - before passage) - expand by frameBuffer to match warehouse frame
        const room1_xMin = -w;                                  // Left boundary - expanded to warehouse left edge
        const room1_xMax = -w + 5 * cellWidth + bufferOffset;  // Right boundary - expanded outward by bufferOffset
        const room1_yMin = -d;                                  // Front boundary - expanded to warehouse front edge
        const room1_yMax = -d + beforePassageMax * cellDepth + bufferOffset;  // Back boundary - expanded outward by bufferOffset
        const room1_zMin = -h;                                  // Bottom boundary - expanded to warehouse bottom edge (full frameBuffer down)
        const room1_zMax = -height/2 + divisionsZ * cellHeight + frameBuffer/2;  // Top boundary - expanded upward by frameBuffer/2
        
        // Room 2 boundaries (left side, lower - after passage) - expand by frameBuffer to match warehouse frame
        const room2_xMin = -w;                                  // Left boundary - expanded to warehouse left edge
        const room2_xMax = -w + 5 * cellWidth + bufferOffset;  // Right boundary - expanded outward by bufferOffset
        const room2_yMin = -d + afterPassageMin * cellDepth + bufferOffset;  // Front boundary - starts after passage area
        const room2_yMax = depth/2 + frameBuffer/2;                             // Back boundary - original warehouse back boundary
        const room2_zMin = -h ;                  // Bottom boundary - expanded to warehouse bottom edge (full frameBuffer down)
        const room2_zMax = -height/2 + divisionsZ * cellHeight + frameBuffer/2;  // Top boundary - expanded upward by frameBuffer/2
        
        // Room 1 box outline (left side, upper 6×12×6)
        const room1Box = [
          // Bottom face edges
          [[room1_xMin, room1_zMin, room1_yMin], [room1_xMax, room1_zMin, room1_yMin]], // front bottom
          [[room1_xMax, room1_zMin, room1_yMin], [room1_xMax, room1_zMin, room1_yMax]], // right bottom
          [[room1_xMax, room1_zMin, room1_yMax], [room1_xMin, room1_zMin, room1_yMax]], // back bottom
          [[room1_xMin, room1_zMin, room1_yMax], [room1_xMin, room1_zMin, room1_yMin]], // left bottom
          // Top face edges
          [[room1_xMin, room1_zMax, room1_yMin], [room1_xMax, room1_zMax, room1_yMin]], // front top
          [[room1_xMax, room1_zMax, room1_yMin], [room1_xMax, room1_zMax, room1_yMax]], // right top
          [[room1_xMax, room1_zMax, room1_yMax], [room1_xMin, room1_zMax, room1_yMax]], // back top
          [[room1_xMin, room1_zMax, room1_yMax], [room1_xMin, room1_zMax, room1_yMin]], // left top
          // Vertical edges
          [[room1_xMin, room1_zMin, room1_yMin], [room1_xMin, room1_zMax, room1_yMin]], // front left
          [[room1_xMax, room1_zMin, room1_yMin], [room1_xMax, room1_zMax, room1_yMin]], // front right
          [[room1_xMax, room1_zMin, room1_yMax], [room1_xMax, room1_zMax, room1_yMax]], // back right (facing passage)
          [[room1_xMin, room1_zMin, room1_yMax], [room1_xMin, room1_zMax, room1_yMax]], // back left
        ];
        
        // Room 2 box outline (left side, lower, below central passage)
        const room2Box = [
          // Bottom face edges
          [[room2_xMin, room2_zMin, room2_yMin], [room2_xMax, room2_zMin, room2_yMin]], // front bottom
          [[room2_xMax, room2_zMin, room2_yMin], [room2_xMax, room2_zMin, room2_yMax]], // right bottom
          [[room2_xMax, room2_zMin, room2_yMax], [room2_xMin, room2_zMin, room2_yMax]], // back bottom
          [[room2_xMin, room2_zMin, room2_yMax], [room2_xMin, room2_zMin, room2_yMin]], // left bottom
          // Top face edges
          [[room2_xMin, room2_zMax, room2_yMin], [room2_xMax, room2_zMax, room2_yMin]], // front top
          [[room2_xMax, room2_zMax, room2_yMin], [room2_xMax, room2_zMax, room2_yMax]], // right top
          [[room2_xMax, room2_zMax, room2_yMax], [room2_xMin, room2_zMax, room2_yMax]], // back top
          [[room2_xMin, room2_zMax, room2_yMax], [room2_xMin, room2_zMax, room2_yMin]], // left top
          // Vertical edges
          [[room2_xMin, room2_zMin, room2_yMin], [room2_xMin, room2_zMax, room2_yMin]], // front left
          [[room2_xMax, room2_zMin, room2_yMin], [room2_xMax, room2_zMax, room2_yMin]], // front right
          [[room2_xMax, room2_zMin, room2_yMax], [room2_xMax, room2_zMax, room2_yMax]], // back right
          [[room2_xMin, room2_zMin, room2_yMax], [room2_xMin, room2_zMax, room2_yMax]], // back left
        ];
        


        // Refrigerator/Freezer box outline (right side, columns 6-27)
        const startX = 6; // Start from 6th column
        const endX = 27;  // End at 27th column
        const fridgeWidth = (endX - startX + 1) * cellWidth; // Width for columns 6-27
        
        // Calculate position with storage gap offset
        const gapOffset = WAREHOUSE_CONFIG.storageGapWidth * cellWidth;
        const fridgeXMin = -width / 2 + (startX - 1) * cellWidth + gapOffset +bufferOffset;
        const fridgeXMax = fridgeXMin + fridgeWidth;
        const fridgeYMin = -d;                                  // Front boundary - full depth
        const fridgeYMax = depth/2 + frameBuffer/2;             // Back boundary - full depth
        const fridgeZMin = -h;                                  // Bottom boundary - full height
        const fridgeZMax = -height/2 + divisionsZ * cellHeight + frameBuffer/2; // Top boundary - full height
        
        const fridgeBox = [
          // Bottom face edges
          [[fridgeXMin, fridgeZMin, fridgeYMin], [fridgeXMax, fridgeZMin, fridgeYMin]], // front bottom
          [[fridgeXMax, fridgeZMin, fridgeYMin], [fridgeXMax, fridgeZMin, fridgeYMax]], // right bottom
          [[fridgeXMax, fridgeZMin, fridgeYMax], [fridgeXMin, fridgeZMin, fridgeYMax]], // back bottom
          [[fridgeXMin, fridgeZMin, fridgeYMax], [fridgeXMin, fridgeZMin, fridgeYMin]], // left bottom
          // Top face edges
          [[fridgeXMin, fridgeZMax, fridgeYMin], [fridgeXMax, fridgeZMax, fridgeYMin]], // front top
          [[fridgeXMax, fridgeZMax, fridgeYMin], [fridgeXMax, fridgeZMax, fridgeYMax]], // right top
          [[fridgeXMax, fridgeZMax, fridgeYMax], [fridgeXMin, fridgeZMax, fridgeYMax]], // back top
          [[fridgeXMin, fridgeZMax, fridgeYMax], [fridgeXMin, fridgeZMax, fridgeYMin]], // left top
          // Vertical edges
          [[fridgeXMin, fridgeZMin, fridgeYMin], [fridgeXMin, fridgeZMax, fridgeYMin]], // front left
          [[fridgeXMax, fridgeZMin, fridgeYMin], [fridgeXMax, fridgeZMax, fridgeYMin]], // front right
          [[fridgeXMax, fridgeZMin, fridgeYMax], [fridgeXMax, fridgeZMax, fridgeYMax]], // back right
          [[fridgeXMin, fridgeZMin, fridgeYMax], [fridgeXMin, fridgeZMax, fridgeYMax]], // back left
        ];
        
        storageBoxes.push(...room1Box, ...room2Box, ...fridgeBox);
        
        return (
          <>
            {/* Storage Room 1 lines */}
            {room1Box.map(([[x1, y1, z1], [x2, y2, z2]], idx) => {
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const midZ = (z1 + z2) / 2;
              
              return (
                <mesh key={`room1-${idx}`} position={[midX, midY, midZ]}>
                  <boxGeometry args={[
                    Math.abs(x2-x1) || 0.05, 
                    Math.abs(y2-y1) || 0.05, 
                    Math.abs(z2-z1) || 0.05
                  ]} />
                  <meshBasicMaterial color="#555" opacity={0.9} transparent={false} />
                </mesh>
              );
            })}
            {/* Storage Room 2 lines */}
            {room2Box.map(([[x1, y1, z1], [x2, y2, z2]], idx) => {
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const midZ = (z1 + z2) / 2;
              
              return (
                <mesh key={`room2-${idx}`} position={[midX, midY, midZ]}>
                  <boxGeometry args={[
                    Math.abs(x2-x1) || 0.05, 
                    Math.abs(y2-y1) || 0.05, 
                    Math.abs(z2-z1) || 0.05
                  ]} />
                  <meshBasicMaterial color="#555" opacity={0.9} transparent={false} />
                </mesh>
              );
            })}
            {/* Refrigerator/Freezer lines */}
            {fridgeBox.map(([[x1, y1, z1], [x2, y2, z2]], idx) => {
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;
              const midZ = (z1 + z2) / 2;
              
              return (
                <mesh key={`fridge-${idx}`} position={[midX, midY, midZ]}>
                  <boxGeometry args={[
                    Math.abs(x2-x1) || 0.05, 
                    Math.abs(y2-y1) || 0.05, 
                    Math.abs(z2-z1) || 0.05
                  ]} />
                  <meshBasicMaterial color="#555" opacity={0.9} transparent={false} />
                </mesh>
              );
            })}
          </>
        );
      })()}
      
      {/* Number Labels - positioned along the front edge (X-axis direction) */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        const labelZ = -depth / 2 - 2.0; // Position further in front of the warehouse
        
        // Generate number labels for each X division (1, 2, 3, ...)
        for (let i = 0; i < divisionsX; i++) {
          const number = (i + 1).toString(); // 1, 2, 3, ..., 27
          
          // Add storage gap offset for numbers after position 5 (freezer area)
          const storageGapOffset = (i + 1) > WAREHOUSE_CONFIG.storageGapAfterX ? 
            WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
          
          const labelX = -width / 2 + (i + 0.5) * cellWidth + storageGapOffset; // Center in each cell with gap
          
          labels.push(
            <Text
              key={`x-label-front-${number}`}
              position={[labelX, labelY, labelZ]}
              fontSize={1.0}
              color="#333"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on ground - original orientation
              renderOrder={100}
            >
              {number}
            </Text>
          );
        }
        
        return labels;
      })()}

      {/* Number Labels - positioned along the back edge (X-axis direction) - OPPOSITE SIDE */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        const labelZ = depth / 2 + 2.0; // Position further behind the warehouse (opposite to front)
        
        // Generate number labels for each X division (1, 2, 3, ...)
        for (let i = 0; i < divisionsX; i++) {
          const number = (i + 1).toString(); // 1, 2, 3, ..., 27
          
          // Add storage gap offset for numbers after position 5 (freezer area)
          const storageGapOffset = (i + 1) > WAREHOUSE_CONFIG.storageGapAfterX ? 
            WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
          
          const labelX = -width / 2 + (i + 0.5) * cellWidth + storageGapOffset; // Center in each cell with gap
          
          labels.push(
            <Text
              key={`x-label-back-${number}`}
              position={[labelX, labelY, labelZ]}
              fontSize={1.0}
              color="#333"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on ground and invert opposite direction
              renderOrder={100}
            >
              {number}
            </Text>
          );
        }
        
        return labels;
      })()}
      
      {/* Alphabet Labels - positioned along the left edge (Y-axis direction) */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        const labelX = -width / 2 - 2.0; // Position further to the left of the warehouse
        
        // Calculate passage boundaries
        const beforePassageMax = WAREHOUSE_CONFIG.passageStartY - 1; // Y positions 1-12
        const afterPassageMin = WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth; // Y positions 17-28
        
        let letterIndex = 0;
        
        // Generate alphabet labels for Y divisions, skipping the passage area
        for (let i = 0; i < divisionsY; i++) {
          const logicalY = i + 1; // Convert to 1-based logical Y position
          
          // Skip the passage area (logical Y positions 13-16 based on config)
          if (logicalY >= WAREHOUSE_CONFIG.passageStartY && 
              logicalY < WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth) {
            continue; // Skip passage area
          }
          
          const letter = String.fromCharCode(65 + letterIndex); // A, B, C, ...
          letterIndex++;
          
          // Calculate physical Z position (convert from logical Y to world coordinates)
          let physicalZ;
          if (logicalY <= beforePassageMax) {
            // Before passage area
            physicalZ = -depth / 2 + (logicalY - 1 + 0.5) * cellDepth;
          } else {
            // After passage area - account for passage width in physical positioning
            physicalZ = -depth / 2 + (logicalY - 1 + 0.5) * cellDepth;
          }
          
          labels.push(
            <Text
              key={`y-label-left-${letter}`}
              position={[labelX, labelY, physicalZ]}
              fontSize={1.0}
              color="#333"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on ground - original orientation
              renderOrder={100}
            >
              {letter}
            </Text>
          );
        }
        
        return labels;
      })()}

      {/* Alphabet Labels - positioned along the right edge (Y-axis direction) - OPPOSITE SIDE */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        const labelX = width / 2 + 2.0; // Position further to the right of the warehouse (opposite to left)
        
        // Calculate passage boundaries
        const beforePassageMax = WAREHOUSE_CONFIG.passageStartY - 1; // Y positions 1-12
        const afterPassageMin = WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth; // Y positions 17-28
        
        let letterIndex = 0;
        
        // Generate alphabet labels for Y divisions, skipping the passage area
        for (let i = 0; i < divisionsY; i++) {
          const logicalY = i + 1; // Convert to 1-based logical Y position
          
          // Skip the passage area (logical Y positions 13-16 based on config)
          if (logicalY >= WAREHOUSE_CONFIG.passageStartY && 
              logicalY < WAREHOUSE_CONFIG.passageStartY + WAREHOUSE_CONFIG.passageWidth) {
            continue; // Skip passage area
          }
          
          const letter = String.fromCharCode(65 + letterIndex); // A, B, C, ...
          letterIndex++;
          
          // Calculate physical Z position (convert from logical Y to world coordinates)
          let physicalZ;
          if (logicalY <= beforePassageMax) {
            // Before passage area
            physicalZ = -depth / 2 + (logicalY - 1 + 0.5) * cellDepth;
          } else {
            // After passage area - account for passage width in physical positioning
            physicalZ = -depth / 2 + (logicalY - 1 + 0.5) * cellDepth;
          }
          
          labels.push(
            <Text
              key={`y-label-right-${letter}`}
              position={[labelX, labelY, physicalZ]}
              fontSize={1.0}
              color="#333"
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on ground and invert opposite direction
              renderOrder={100}
            >
              {letter}
            </Text>
          );
        }
        
        return labels;
      })()}

      {/* Passage Edge Number Labels - positioned along the top edge of the passage */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        // Calculate the Z position for the top edge of the passage (inside the aisle)
        const passageStartPosition = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth;
        const labelZ = -depth / 2 + passageStartPosition + 1.0; // Inside the passage, near the top edge
        
        // Generate number labels for each X division across the passage
        for (let i = 0; i < divisionsX; i++) {
          const number = (i + 1).toString(); // 1, 2, 3, ..., 27
          
          // Add storage gap offset for numbers after position 5 (freezer area)
          const storageGapOffset = (i + 1) > WAREHOUSE_CONFIG.storageGapAfterX ? 
            WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
          
          const labelX = -width / 2 + (i + 0.5) * cellWidth + storageGapOffset; // Center in each cell with gap
          
          labels.push(
            <Text
              key={`x-label-passage-top-${number}`}
              position={[labelX, labelY, labelZ]}
              fontSize={1.0}
              color="#80ccff" // Same color as main floor
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, 0]} // Rotate to lay flat on ground
              renderOrder={100}
            >
              {number}
            </Text>
          );
        }
        
        return labels;
      })()}

      {/* Passage Edge Number Labels - positioned along the bottom edge of the passage */}
      {(() => {
        const labels = [];
        const labelY = floorY + 0.3; // Position slightly above the floor
        // Calculate the Z position for the bottom edge of the passage (inside the aisle)
        const passageStartPosition = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth;
        const passageWidth = WAREHOUSE_CONFIG.passageWidth * cellDepth;
        const labelZ = -depth / 2 + passageStartPosition + passageWidth - 1.0; // Inside the passage, near the bottom edge
        
        // Generate number labels for each X division across the passage
        for (let i = 0; i < divisionsX; i++) {
          const number = (i + 1).toString(); // 1, 2, 3, ..., 27
          
          // Add storage gap offset for numbers after position 5 (freezer area)
          const storageGapOffset = (i + 1) > WAREHOUSE_CONFIG.storageGapAfterX ? 
            WAREHOUSE_CONFIG.storageGapWidth * cellWidth : 0;
          
          const labelX = -width / 2 + (i + 0.5) * cellWidth + storageGapOffset; // Center in each cell with gap
          
          labels.push(
            <Text
              key={`x-label-passage-bottom-${number}`}
              position={[labelX, labelY, labelZ]}
              fontSize={1.0}
              color="#80ccff" // Same color as main floor
              anchorX="center"
              anchorY="middle"
              rotation={[-Math.PI / 2, 0, Math.PI]} // Rotate to lay flat on ground and face opposite direction
              renderOrder={100}
            >
              {number}
            </Text>
          );
        }
        
        return labels;
      })()}
      
      <FaceGrid face="top" />
      <FaceGrid face="front" />
      <FaceGrid face="back" />
      <FaceGrid face="left" />
      <FaceGrid face="right" />
      
      {/* Center aisle lines on left face of fridge */}
      {(() => {
        // Fridge left face X position
        const startX = 6;
        const gapOffset = WAREHOUSE_CONFIG.storageGapWidth * cellWidth;
        const fridgeXMin = -width / 2 + (startX - 1) * cellWidth + gapOffset + frameBuffer / 2;

        // Fridge Z range (vertical)
        const fridgeZMin = -height / 2;
        const fridgeZMax = -height / 2 + divisionsZ * cellHeight + frameBuffer / 2;
        const length = fridgeZMax - fridgeZMin;
        const midZ = (fridgeZMin + fridgeZMax) / 2;

        // Aisle (passage) Z positions
        const passageStart = (WAREHOUSE_CONFIG.passageStartY - 1) * cellDepth;
        const passageWidth = WAREHOUSE_CONFIG.passageWidth * cellDepth;
        const aisleZ1 = -depth / 2 + passageStart; // Top of aisle
        const aisleZ2 = aisleZ1 + passageWidth;    // Bottom of aisle

        // Use the same thickness as your border lines (0.05)
        const thickness = 0.05;

        return (
          <>
            {/* Top aisle line */}
            <mesh position={[fridgeXMin, midZ, aisleZ1]}>
              <boxGeometry args={[thickness, length, thickness]} />
              <meshBasicMaterial color="#555" opacity={0.9} transparent={false} />
            </mesh>
            {/* Bottom aisle line */}
            <mesh position={[fridgeXMin, midZ, aisleZ2]}>
              <boxGeometry args={[thickness, length, thickness]} />
              <meshBasicMaterial color="#555" opacity={0.9} transparent={false} />
            </mesh>
          </>
        );
      })()}
    </group>
  );
}
