import React, { useRef } from 'react';
import { Text } from '@react-three/drei';

// Create an axis helper fixed to the upper-left corner of the warehouse
export default function AxisHelper() {
  const groupRef = useRef();

  // Remove the useFrame hook so the axis helper stays aligned with warehouse coordinates
  // and doesn't rotate to face the camera

  const axisLength = 5.0;
  const arrowHeadLength = 0.3;
  const arrowHeadWidth = 0.1;
  const lineWidth = 0.05;

  return (
    <group 
      ref={groupRef}
      position={[-32, 9, -35]} // Center X, back of warehouse Y, ground level Z
    >
      {/* X-axis (Red) - Points in direction of increasing XPosition */}
      <group>
        {/* X-axis line */}
        <mesh position={[axisLength / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[lineWidth, lineWidth, axisLength, 8]} />
          <meshBasicMaterial color="#ff4444" />
        </mesh>
        
        {/* X-axis arrow head */}
        <mesh position={[axisLength, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[arrowHeadWidth, arrowHeadLength, 8]} />
          <meshBasicMaterial color="#ff4444" />
        </mesh>
        
        {/* X-axis label */}
        <Text
          position={[axisLength + 2.5, 0, 0]}
          fontSize={0.8}
          color="#ff4444"
          anchorX="center"
          anchorY="middle"
        >
          X (X Position)
        </Text>
      </group>

      {/* Y-axis (Green) - Points in direction of increasing YPosition */}
      <group>
        {/* Y-axis line */}
        <mesh position={[0, 0, axisLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[lineWidth, lineWidth, axisLength, 8]} />
          <meshBasicMaterial color="#107e10" />
        </mesh>
        
        {/* Y-axis arrow head */}
        <mesh position={[0, 0, axisLength]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[arrowHeadWidth, arrowHeadLength, 8]} />
          <meshBasicMaterial color="#107e10" />
        </mesh>
        
        {/* Y-axis label */}
        <Text
          position={[0, 0, axisLength + 0.5]}
          fontSize={0.8}
          color="#107e10"
          anchorX="center"
          anchorY="middle"
        >
          Y (Y Position)
        </Text>
      </group>

      {/* Z-axis (Blue) - Points in direction of increasing Level */}
      <group>
        {/* Z-axis line */}
        <mesh position={[0, axisLength / 2, 0]}>
          <cylinderGeometry args={[lineWidth, lineWidth, axisLength, 8]} />
          <meshBasicMaterial color="#5c17ac" />
        </mesh>
        
        {/* Z-axis arrow head */}
        <mesh position={[0, axisLength, 0]}>
          <coneGeometry args={[arrowHeadWidth, arrowHeadLength, 8]} />
          <meshBasicMaterial color="#5c17ac" />
        </mesh>
        
        {/* Z-axis label */}
        <Text
          position={[0, axisLength + 0.5, 0]}
          fontSize={0.8}
          color="#5c17ac"
          anchorX="center"
          anchorY="middle"
        >
          Z (Level)
        </Text>
      </group>

      {/* Central sphere to show origin */}
      <mesh>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color="#080808" />
      </mesh>
    </group>
  );
}
