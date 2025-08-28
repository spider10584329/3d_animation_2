import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, SphereGeometry } from 'three';
import { brightenColor, fruitColors, getBorderColor } from '../utils/Colors';

// Create shared geometry outside component for optimal performance
const sharedParticleGeometry = new SphereGeometry(0.05, 6, 6); // Very low poly for real-time performance


export default function Cube({
  position,
  colorKey,
  selected,
  onClick,
  cellWidth,
  cellHeight,
  cellDepth,
  empty = false,
  filtered = false,
  viewMode = 'transparent',
}) {
  const color = fruitColors[colorKey];
  const borderColor = getBorderColor(colorKey); 
 
  
  // Handle click
  const handleClick = (e) => {
    e.stopPropagation();
    // In hidden mode, don't allow clicking on filtered boxes (but this shouldn't happen since they won't be rendered)
    // In transparent mode, allow clicking only on non-filtered boxes
    if (!filtered || viewMode === 'transparent') {
      // Call the original onClick handler with the event
      onClick(e);
    }
  };

  // Particle system for selection effect
  const [particles, setParticles] = useState([]);
  const [isParticleSystemActive, setIsParticleSystemActive] = useState(false);
  const particleSystemRef = useRef();
  
  // Create particles only when box becomes truly selected (not just on prop change)
  useEffect(() => {
    // Only create particles if this box is selected AND not filtered AND actually clickable
    const shouldCreateParticles = selected && !filtered && !empty;
    
    if (shouldCreateParticles && !isParticleSystemActive) {
      setIsParticleSystemActive(true);
      const newParticles = [];
      const particleCount = 20; // Further reduced from 30 to 20 for real-time performance
      
      // Reduced color array for better performance
      const brightColors = [
        '#ff0080', '#00ff80', '#8000ff', '#ff8000', '#00d4ff', '#ffff00'
      ];
      
      for (let i = 0; i < particleCount; i++) {
        // Create particles at different height levels for better side illumination
        const angle = (Math.PI * 2 * i) / particleCount;
        const radius = 1.5 + Math.random() * 1.5;
        
        // Create particles at 3 distinct height levels for better coverage
        let yPosition;
        if (i < particleCount / 3) {
          yPosition = -0.3 + Math.random() * 0.6; // Bottom third: around box center level (-0.3 to +0.3)
        } else if (i < (2 * particleCount) / 3) {
          yPosition = 0.5 + Math.random() * 0.5; // Middle third: slightly above center (0.5 to 1.0)
        } else {
          yPosition = 1.0 + Math.random() * 1.0; // Top third: above box (1.0 to 2.0)
        }
        
        const maxLife = 3.0 + Math.random() * 1.5; // Shorter lifespan (3-4.5s) for performance
        
        newParticles.push({
          id: i,
          position: new Vector3(
            Math.cos(angle) * radius,
            yPosition, // Strategic height distribution for better side lighting
            Math.sin(angle) * radius
          ),
          velocity: new Vector3(
            (Math.random() - 0.5) * 3,
            Math.random() * 3 + 1, // Adjusted velocity based on starting height
            (Math.random() - 0.5) * 3
          ),
          life: maxLife,
          maxLife: maxLife,
          color: brightColors[Math.floor(Math.random() * brightColors.length)],
          isLightEmitter: i < 8, // Increased to 8 light emitters for better side coverage
        });
      }
      
      setParticles(newParticles);
    } else if (!shouldCreateParticles) {
      // Clear particles immediately when box is deselected
      setParticles([]);
      setIsParticleSystemActive(false);
    }
  }, [selected, filtered, empty]); // Added filtered and empty dependencies

  // Optimized particle update for real-time performance
  useFrame((state, delta) => {
    if (particles.length === 0 || !isParticleSystemActive) return;
    
    // Throttle updates for better real-time performance
    const now = Date.now();
    if (!particleSystemRef.current) {
      particleSystemRef.current = { lastUpdate: now };
    }
    
    // Update every ~33ms (30 FPS) for real-time performance
    if (now - particleSystemRef.current.lastUpdate < 33) return;
    particleSystemRef.current.lastUpdate = now;
    
    // Use callback to avoid creating new arrays unnecessarily
    setParticles(prevParticles => {
      const updatedParticles = [];
      const deltaTime = Math.min(delta, 0.033); // Cap to 30 FPS max
      
      for (let i = 0; i < prevParticles.length; i++) {
        const particle = prevParticles[i];
        
        // Simplified physics for better performance
        particle.position.x += particle.velocity.x * deltaTime;
        particle.position.y += particle.velocity.y * deltaTime;
        particle.position.z += particle.velocity.z * deltaTime;
        
        // Lighter physics calculations
        particle.velocity.y -= 1.2 * deltaTime; // Slightly faster gravity
        particle.velocity.multiplyScalar(0.99); // Less air resistance calculation
        
        // Faster life decay for quicker cleanup
        particle.life -= deltaTime * 0.8;
        
        // Only keep alive particles
        if (particle.life > 0) {
          updatedParticles.push(particle);
        }
      }
      
      // Automatically disable particle system when no particles remain
      if (updatedParticles.length === 0 && isParticleSystemActive) {
        setIsParticleSystemActive(false);
      }
      
      return updatedParticles;
    });
  });
  
  // Memoize wireframe geometry to prevent recreation on every render
  const wireframeGeometry = useMemo(() => {
    const w = cellWidth / 2;
    const h = cellHeight / 2;
    const d = cellDepth / 2;
    
    // Define the 12 edges of a box with slight offset to prevent z-fighting
    const offset = 0.001; // Small offset to prevent z-fighting
    const vertices = new Float32Array([
      // Bottom face edges
      -w - offset, -h - offset, -d - offset,  w + offset, -h - offset, -d - offset,  // front bottom edge
       w + offset, -h - offset, -d - offset,  w + offset, -h - offset,  d + offset,  // right bottom edge
       w + offset, -h - offset,  d + offset, -w - offset, -h - offset,  d + offset,  // back bottom edge
      -w - offset, -h - offset,  d + offset, -w - offset, -h - offset, -d - offset,  // left bottom edge
      
      // Top face edges
      -w - offset,  h + offset, -d - offset,  w + offset,  h + offset, -d - offset,  // front top edge
       w + offset,  h + offset, -d - offset,  w + offset,  h + offset,  d + offset,  // right top edge
       w + offset,  h + offset,  d + offset, -w - offset,  h + offset,  d + offset,  // back top edge
      -w - offset,  h + offset,  d + offset, -w - offset,  h + offset, -d - offset,  // left top edge
      
      // Vertical edges
      -w - offset, -h - offset, -d - offset, -w - offset,  h + offset, -d - offset,  // front left edge
       w + offset, -h - offset, -d - offset,  w + offset,  h + offset, -d - offset,  // front right edge
       w + offset, -h - offset,  d + offset,  w + offset,  h + offset,  d + offset,  // back right edge
      -w - offset, -h - offset,  d + offset, -w - offset,  h + offset,  d + offset,  // back left edge
    ]);
    
    return vertices;
  }, [cellWidth, cellHeight, cellDepth]);

  // Memoize selection wireframe geometry (significantly larger for highlight effect)
  const selectionWireframeGeometry = useMemo(() => {
    const w = cellWidth / 2;
    const h = cellHeight / 2;
    const d = cellDepth / 2;
    
    // Much larger offset for selection highlight to make it more visible and prevent z-fighting
    const offset = 0.15; // Larger offset to make selection border much bigger and prevent shaking
    const vertices = new Float32Array([
      // Bottom face edges
      -w - offset, -h - offset, -d - offset,  w + offset, -h - offset, -d - offset,  // front bottom edge
       w + offset, -h - offset, -d - offset,  w + offset, -h - offset,  d + offset,  // right bottom edge
       w + offset, -h - offset,  d + offset, -w - offset, -h - offset,  d + offset,  // back bottom edge
      -w - offset, -h - offset,  d + offset, -w - offset, -h - offset, -d - offset,  // left bottom edge
      
      // Top face edges
      -w - offset,  h + offset, -d - offset,  w + offset,  h + offset, -d - offset,  // front top edge
       w + offset,  h + offset, -d - offset,  w + offset,  h + offset,  d + offset,  // right top edge
       w + offset,  h + offset,  d + offset, -w - offset,  h + offset,  d + offset,  // back top edge
      -w - offset,  h + offset,  d + offset, -w - offset,  h + offset, -d - offset,  // left top edge
      
      // Vertical edges
      -w - offset, -h - offset, -d - offset, -w - offset,  h + offset, -d - offset,  // front left edge
       w + offset, -h - offset, -d - offset,  w + offset,  h + offset, -d - offset,  // front right edge
       w + offset, -h - offset,  d + offset,  w + offset,  h + offset,  d + offset,  // back right edge
      -w - offset, -h - offset,  d + offset, -w - offset,  h + offset,  d + offset,  // back left edge
    ]);
    
    return vertices;
  }, [cellWidth, cellHeight, cellDepth]);
  
  return (
    <>
      {/* Main clickable box with normal dimensions */}
      <mesh
        position={position}
        onClick={handleClick}
        castShadow={!filtered}
        receiveShadow={!filtered}
        renderOrder={filtered ? -1 : 0}
        userData={{ isClickable: true }} // Mark as clickable for raycasting
      >
        <boxGeometry args={[cellWidth, cellHeight, cellDepth]} />
        <meshStandardMaterial 
          color={selected ? brightenColor(colorKey) : color} 
          transparent={true}
          opacity={filtered && viewMode === 'transparent' ? 0.05 : 1.0}
          depthWrite={!filtered}
          depthTest={true}
          roughness={0.3} // Lower roughness for better light reflection
          metalness={0.1} // Slight metalness for better light interaction
        />
      </mesh>

      {/* Custom wireframe borders - show for all non-selected boxes */}
      {!selected && (
        <lineSegments position={position} renderOrder={1}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={24}
              array={wireframeGeometry}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial 
            color={borderColor}
            transparent={true}
            opacity={filtered && viewMode === 'transparent' ? 0.05 : 0.8}
            depthTest={true}
            depthWrite={false}
          />
        </lineSegments>
      )}
      
      {/* Selection highlight border (only when selected) - non-interactive */}
      {selected && (
        <lineSegments position={position} renderOrder={3}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={24}
              array={selectionWireframeGeometry}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial 
            color="#2196f3"
            transparent={true}
            opacity={1.0}
            depthTest={true}
            depthWrite={false}
          />
        </lineSegments>
      )}

      {/* Optimized particle system for real-time performance */}
      {particles.length > 0 && isParticleSystemActive && (
        <group position={position}>
          {particles.map(particle => {
            const particleOpacity = Math.max(0.2, Math.min(0.8, particle.life / particle.maxLife));
            
            return (
              <group key={particle.id} position={particle.position.toArray()}>
                {/* Optimized particle mesh with shared geometry and simplified material */}
                <mesh 
                  geometry={sharedParticleGeometry}
                  renderOrder={10}
                >
                  <meshBasicMaterial 
                    color={particle.color}
                    transparent={true}
                    opacity={particleOpacity}
                    depthTest={false}
                  />
                </mesh>
                
                {/* Enhanced lighting specifically for vertical surface illumination */}
                {particle.isLightEmitter && particleOpacity > 0.3 && (
                  <pointLight
                    color={particle.color}
                    intensity={particleOpacity * 2.0} // Increased intensity significantly for vertical surfaces
                    distance={6} // Larger distance to better reach vertical surfaces
                    decay={0.5} // Much lower decay for more even light distribution
                    castShadow={false}
                  />
                )}
              </group>
            );
          })}
        </group>
      )}
    </>
  );
}

// Usage in LatticeBox.jsx (for each box):
// empty={box.StorageTypeCode == null || box.StorageTypeCode === ''}