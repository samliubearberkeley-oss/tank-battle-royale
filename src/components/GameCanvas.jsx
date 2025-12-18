import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Stage, Layer, Rect, Circle, Image as KonvaImage, Group, Text } from 'react-konva';
import { GRID_SIZE, CELL_SIZE, TANK_SIZE, BULLET_SIZE } from '../utils/gameUtils';
import useImage from 'use-image';

const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

// Tank image component
function TankSprite({ tank, images }) {
  const tankImage = images[tank.id];
  
  if (!tankImage) return null;
  
  const x = tank.x * CELL_SIZE + CELL_SIZE / 2;
  const y = tank.y * CELL_SIZE + CELL_SIZE / 2;
  
  return (
    <Group x={x} y={y}>
      {/* Tank image */}
      <KonvaImage
        image={tankImage}
        width={TANK_SIZE}
        height={TANK_SIZE}
        offsetX={TANK_SIZE / 2}
        offsetY={TANK_SIZE / 2}
        rotation={tank.rotation}
        opacity={tank.hp > 0 ? 1 : 0.3}
      />
      
      {/* Tank name label */}
      <Text
        text={tank.name}
        fontSize={9}
        fontFamily="Orbitron"
        fill={tank.color}
        align="center"
        width={80}
        offsetX={40}
        y={-TANK_SIZE / 2 - 25}
        shadowColor={tank.color}
        shadowBlur={4}
      />
      
      {/* Health bar background */}
      <Rect
        x={-20}
        y={-TANK_SIZE / 2 - 12}
        width={40}
        height={6}
        fill="#1a1a2e"
        stroke="#333"
        strokeWidth={1}
        cornerRadius={2}
      />
      
      {/* Health bar fill */}
      <Rect
        x={-19}
        y={-TANK_SIZE / 2 - 11}
        width={Math.max(0, (tank.hp / 100) * 38)}
        height={4}
        fill={tank.hp > 50 ? '#39ff14' : tank.hp > 25 ? '#ffbe0b' : '#ff006e'}
        cornerRadius={1}
      />
      
      {/* HP text */}
      <Text
        text={`${tank.hp}`}
        fontSize={8}
        fontFamily="Rajdhani"
        fill="#fff"
        align="center"
        width={40}
        offsetX={20}
        y={-TANK_SIZE / 2 - 11}
      />
    </Group>
  );
}

// Bullet component
function Bullet({ bullet }) {
  const x = bullet.x * CELL_SIZE + CELL_SIZE / 2;
  const y = bullet.y * CELL_SIZE + CELL_SIZE / 2;
  
  return (
    <Group x={x} y={y}>
      {/* Bullet glow */}
      <Circle
        radius={BULLET_SIZE}
        fill={bullet.color}
        opacity={0.3}
        shadowColor={bullet.color}
        shadowBlur={10}
      />
      {/* Bullet core */}
      <Circle
        radius={BULLET_SIZE / 2}
        fill={bullet.color}
        shadowColor={bullet.color}
        shadowBlur={5}
      />
    </Group>
  );
}

// Obstacle component
function Obstacle({ obstacle }) {
  const x = obstacle.x * CELL_SIZE;
  const y = obstacle.y * CELL_SIZE;
  
  const isWall = obstacle.type === 'wall';
  
  return (
    <Rect
      x={x + 2}
      y={y + 2}
      width={CELL_SIZE - 4}
      height={CELL_SIZE - 4}
      fill={isWall ? '#2d3436' : '#636e72'}
      stroke={isWall ? '#444' : '#777'}
      strokeWidth={2}
      cornerRadius={isWall ? 2 : 8}
      shadowColor="#000"
      shadowBlur={4}
      shadowOffset={{ x: 2, y: 2 }}
      shadowOpacity={0.3}
    />
  );
}

// Explosion effect
function Explosion({ explosion }) {
  const x = explosion.x * CELL_SIZE + CELL_SIZE / 2;
  const y = explosion.y * CELL_SIZE + CELL_SIZE / 2;
  
  return (
    <Group x={x} y={y}>
      <Circle
        radius={20}
        fill="#ff6b35"
        opacity={0.8}
        shadowColor="#ff6b35"
        shadowBlur={20}
      />
      <Circle
        radius={12}
        fill="#ffbe0b"
        opacity={0.9}
      />
      <Circle
        radius={6}
        fill="#fff"
      />
    </Group>
  );
}

// Grid background
function GridBackground() {
  const lines = [];
  
  // Vertical lines
  for (let i = 0; i <= GRID_SIZE; i++) {
    lines.push(
      <Rect
        key={`v-${i}`}
        x={i * CELL_SIZE}
        y={0}
        width={1}
        height={CANVAS_SIZE}
        fill="rgba(57, 255, 20, 0.1)"
      />
    );
  }
  
  // Horizontal lines
  for (let i = 0; i <= GRID_SIZE; i++) {
    lines.push(
      <Rect
        key={`h-${i}`}
        x={0}
        y={i * CELL_SIZE}
        width={CANVAS_SIZE}
        height={1}
        fill="rgba(57, 255, 20, 0.1)"
      />
    );
  }
  
  return <>{lines}</>;
}

export const GameCanvas = forwardRef(({ tanks, bullets, obstacles, explosions }, ref) => {
  const stageRef = useRef(null);
  
  // Expose stage ref to parent
  useImperativeHandle(ref, () => ({
    getStage: () => stageRef.current
  }));

  // Load tank images
  const [tank1Img] = useImage('/tanks/tank1.png');
  const [tank2Img] = useImage('/tanks/tank2.png');
  const [tank3Img] = useImage('/tanks/tank3.png');
  const [tank4Img] = useImage('/tanks/tank4.png');
  
  const images = {
    tank1: tank1Img,
    tank2: tank2Img,
    tank3: tank3Img,
    tank4: tank4Img
  };

  return (
    <div className="game-canvas-container" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
      <Stage ref={stageRef} width={CANVAS_SIZE} height={CANVAS_SIZE}>
        <Layer>
          {/* Background */}
          <Rect
            x={0}
            y={0}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            fill="#0d1117"
          />
          
          {/* Grid */}
          <GridBackground />
          
          {/* Obstacles */}
          {obstacles.map((obstacle, index) => (
            <Obstacle key={index} obstacle={obstacle} />
          ))}
          
          {/* Bullets */}
          {bullets.map(bullet => (
            <Bullet key={bullet.id} bullet={bullet} />
          ))}
          
          {/* Tanks */}
          {tanks.map(tank => (
            <TankSprite key={tank.id} tank={tank} images={images} />
          ))}
          
          {/* Explosions */}
          {explosions.map(explosion => (
            <Explosion key={explosion.id} explosion={explosion} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
});



