
import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  DROP_LINE_Y, 
  ITEM_TIERS, 
  INITIAL_LEVEL_CAP 
} from '../constants';
import { Particle, VisualEffect } from '../types';

interface GameBoardProps {
  isStarted: boolean;
  isGameOver: boolean;
  nextLevel: number;
  onScore: (points: number) => void;
  onGameOver: () => void;
  onReset: () => void;
  setNextLevel: (level: number) => void;
}

const GameBoard: React.FC<GameBoardProps> = ({ 
  isStarted,
  isGameOver, 
  nextLevel, 
  onScore, 
  onGameOver, 
  setNextLevel
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const engineRef = useRef<Matter.Engine | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  
  const nextLevelRef = useRef(nextLevel);
  const isStartedRef = useRef(isStarted);
  const isGameOverRef = useRef(isGameOver);
  const currentXRef = useRef(GAME_WIDTH / 2);
  const dropTimeoutRef = useRef(false);
  const particlesRef = useRef<Particle[]>([]);
  const effectsRef = useRef<VisualEffect[]>([]);
  const shakeAmountRef = useRef(0);
  const comboRef = useRef(0);
  const comboTimeoutRef = useRef<number | null>(null);

  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    nextLevelRef.current = nextLevel;
    isStartedRef.current = isStarted;
    isGameOverRef.current = isGameOver;
  }, [nextLevel, isStarted, isGameOver]);

  useEffect(() => {
    if (!isStarted && !isGameOver && engineRef.current) {
      const world = engineRef.current.world;
      const bodies = Matter.Composite.allBodies(world);
      const itemBodies = bodies.filter(b => b.label === 'item');
      Matter.Composite.remove(world, itemBodies);
      particlesRef.current = [];
      effectsRef.current = [];
      setIsWarning(false);
    }
  }, [isStarted, isGameOver]);

  useEffect(() => {
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.5, scale: 0.001 }
    });
    engineRef.current = engine;

    const wallThickness = 100;
    const walls = [
      Matter.Bodies.rectangle(GAME_WIDTH / 2, GAME_HEIGHT + wallThickness / 2, GAME_WIDTH, wallThickness, { 
        isStatic: true, label: 'wall', friction: 1.0 
      }),
      Matter.Bodies.rectangle(-wallThickness / 2, GAME_HEIGHT / 2, wallThickness, GAME_HEIGHT, { 
        isStatic: true, label: 'wall', friction: 0.1 
      }),
      Matter.Bodies.rectangle(GAME_WIDTH + wallThickness / 2, GAME_HEIGHT / 2, wallThickness, GAME_HEIGHT, { 
        isStatic: true, label: 'wall', friction: 0.1 
      })
    ];

    Matter.Composite.add(engine.world, walls);

    const handleMerge = (bodyA: Matter.Body, bodyB: Matter.Body, level: number) => {
      const world = engine.world;
      if (!Matter.Composite.allBodies(world).includes(bodyA) || !Matter.Composite.allBodies(world).includes(bodyB)) return;
      
      const midX = (bodyA.position.x + bodyB.position.x) / 2;
      const midY = (bodyA.position.y + bodyB.position.y) / 2;
      
      Matter.Composite.remove(world, [bodyA, bodyB]);
      
      const nextLevelIdx = Math.min(level + 1, ITEM_TIERS.length - 1);
      const nextTier = ITEM_TIERS[nextLevelIdx];
      
      const vx = (bodyA.velocity.x + bodyB.velocity.x) / 2;
      const vy = (bodyA.velocity.y + bodyB.velocity.y) / 2;
      
      const newBody = Matter.Bodies.circle(midX, midY, nextTier.radius, {
        restitution: 0.2, friction: 0.5, frictionAir: 0.02, label: 'item',
        plugin: { level: nextLevelIdx, timestamp: Date.now(), isNew: true }
      });
      Matter.Body.setVelocity(newBody, { x: vx * 0.5, y: vy * 0.5 - 2 });
      Matter.Composite.add(world, newBody);
      
      onScore(nextTier.score);
      
      // Explosion Particles
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 8;
        particlesRef.current.push({
          x: midX, y: midY, 
          vx: Math.cos(angle) * speed, 
          vy: Math.sin(angle) * speed,
          life: 40 + Math.random() * 20, 
          maxLife: 60, 
          color: nextTier.color, 
          size: 2 + Math.random() * 4
        });
      }
      
      effectsRef.current.push({ 
        id: Math.random().toString(), 
        x: midX, y: midY, 
        type: 'shockwave', 
        color: nextTier.color, 
        life: 30, 
        maxLife: 30, 
        size: nextTier.radius * 2.5 
      });
      
      shakeAmountRef.current = Math.min(shakeAmountRef.current + 8, 20);
      
      comboRef.current++;
      if (comboTimeoutRef.current) window.clearTimeout(comboTimeoutRef.current);
      if (comboRef.current > 1) {
        effectsRef.current.push({
          id: Math.random().toString(), x: midX, y: midY - 30, type: 'text',
          text: `${comboRef.current}x SYNTH`, color: '#00ffff', life: 60, maxLife: 60, size: 24 + comboRef.current * 3
        });
      }
      comboTimeoutRef.current = window.setTimeout(() => { comboRef.current = 0; }, 1200);
    };

    Matter.Events.on(engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair;
        if (bodyA.label === 'item' && bodyB.label === 'item' && bodyA.plugin.level === bodyB.plugin.level) {
          handleMerge(bodyA, bodyB, bodyA.plugin.level);
        }
      });
    });

    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);
    runnerRef.current = runner;

    let animationId: number;
    const render = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (shakeAmountRef.current > 0) {
          ctx.save();
          ctx.translate((Math.random() - 0.5) * shakeAmountRef.current, (Math.random() - 0.5) * shakeAmountRef.current);
          shakeAmountRef.current *= 0.85;
        }

        // Preview Line
        if (isStartedRef.current && !isGameOverRef.current && !dropTimeoutRef.current) {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([4, 8]);
          ctx.moveTo(currentXRef.current, DROP_LINE_Y);
          ctx.lineTo(currentXRef.current, GAME_HEIGHT);
          const previewColor = ITEM_TIERS[nextLevelRef.current].color;
          const gradient = ctx.createLinearGradient(0, DROP_LINE_Y, 0, GAME_HEIGHT);
          gradient.addColorStop(0, `${previewColor}44`);
          gradient.addColorStop(1, 'transparent');
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        // Top Warning Line
        ctx.beginPath();
        ctx.moveTo(0, DROP_LINE_Y);
        ctx.lineTo(canvas.width, DROP_LINE_Y);
        ctx.strokeStyle = isWarning ? `rgba(239, 68, 68, ${0.5 + Math.sin(Date.now() / 150) * 0.4})` : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = isWarning ? 3 : 1;
        ctx.stroke();

        // Particles
        particlesRef.current = particlesRef.current.filter(p => {
          p.life--;
          p.x += p.vx; p.y += p.vy; p.vy += 0.1;
          ctx.globalAlpha = (p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
          return p.life > 0;
        });

        // Visual Effects
        effectsRef.current = effectsRef.current.filter(e => {
          e.life--;
          const progress = 1 - (e.life / e.maxLife);
          ctx.save();
          if (e.type === 'shockwave') {
            ctx.beginPath(); ctx.arc(e.x, e.y, e.size * progress, 0, Math.PI * 2);
            ctx.strokeStyle = e.color; ctx.lineWidth = 6 * (1 - progress); ctx.globalAlpha = 0.8 * (1 - progress); ctx.stroke();
          } else if (e.type === 'text') {
            ctx.translate(e.x, e.y - progress * 50); ctx.globalAlpha = 1 - progress;
            ctx.fillStyle = e.color; ctx.font = `bold ${e.size}px Orbitron`; ctx.textAlign = 'center';
            ctx.shadowBlur = 10; ctx.shadowColor = e.color;
            ctx.fillText(e.text || '', 0, 0);
          }
          ctx.restore();
          return e.life > 0;
        });

        ctx.globalAlpha = 1.0;

        // Draw Physics Bodies
        let warningActive = false;
        const bodies = Matter.Composite.allBodies(engine.world);
        bodies.forEach(body => {
          if (body.label === 'item') {
            const item = ITEM_TIERS[body.plugin.level];
            const age = Date.now() - body.plugin.timestamp;

            if (body.position.y < DROP_LINE_Y + 30 && age > 1500) {
              warningActive = true;
              if (age > 4500) onGameOver();
            }

            ctx.save();
            ctx.translate(body.position.x, body.position.y);
            ctx.rotate(body.angle);
            
            // Outer Glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = item.glowColor;
            ctx.strokeStyle = item.color;
            ctx.lineWidth = 3;
            
            // Pop effect for new items
            const scale = (body.plugin.isNew && age < 300) ? 1.0 + (1.0 - age/300) * 0.4 : 1.0;
            
            ctx.beginPath();
            ctx.arc(0, 0, item.radius * scale, 0, Math.PI * 2);
            ctx.stroke();
            
            // Inner Fill
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fill();
            
            // Symbol
            ctx.shadowBlur = 0;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `${item.radius * scale}px "Noto Sans SC"`;
            ctx.fillStyle = 'white';
            ctx.fillText(item.symbol, 0, 0);
            
            ctx.restore();
          }
        });

        setIsWarning(warningActive);

        // Current Dropping Item
        if (isStartedRef.current && !isGameOverRef.current && !dropTimeoutRef.current) {
          const preview = ITEM_TIERS[nextLevelRef.current];
          ctx.save();
          ctx.translate(currentXRef.current, DROP_LINE_Y - 50);
          ctx.globalAlpha = 0.7 + Math.sin(Date.now() / 200) * 0.2;
          ctx.beginPath();
          ctx.arc(0, 0, preview.radius, 0, Math.PI * 2);
          ctx.strokeStyle = preview.color;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = `${preview.radius * 0.8}px "Noto Sans SC"`;
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(preview.symbol, 0, 0);
          ctx.restore();
        }

        if (shakeAmountRef.current > 0) ctx.restore();
      }
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      Matter.Runner.stop(runner);
      Matter.Engine.clear(engine);
    };
  }, [onGameOver]);

  const handleDrop = () => {
    if (!isStarted || isGameOver || dropTimeoutRef.current || !engineRef.current) return;
    
    const item = ITEM_TIERS[nextLevel];
    const body = Matter.Bodies.circle(currentXRef.current, DROP_LINE_Y - 50, item.radius, {
      restitution: 0.1, friction: 0.1, frictionAir: 0.01, label: 'item',
      plugin: { level: nextLevel, timestamp: Date.now(), isNew: false }
    });
    
    Matter.Composite.add(engineRef.current.world, body);
    
    dropTimeoutRef.current = true;
    setTimeout(() => {
      dropTimeoutRef.current = false;
      setNextLevel(Math.floor(Math.random() * INITIAL_LEVEL_CAP));
    }, 600);
  };

  const handlePointerMove = (e: React.PointerEvent | React.MouseEvent) => {
    if (!isStarted || isGameOver) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = (e.clientX - rect.left) * (GAME_WIDTH / rect.width);
      const margin = 20;
      currentXRef.current = Math.max(margin, Math.min(GAME_WIDTH - margin, x));
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative flex-1 cursor-crosshair overflow-hidden select-none"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerMove}
      onPointerUp={handleDrop}
    >
      <canvas 
        ref={canvasRef} 
        width={GAME_WIDTH} 
        height={GAME_HEIGHT}
        className="w-full h-full object-contain bg-slate-950/20"
      />
      {/* Side HUD Decorations */}
      <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-cyan-500/20 to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-pink-500/20 to-transparent" />
    </div>
  );
};

export default GameBoard;
