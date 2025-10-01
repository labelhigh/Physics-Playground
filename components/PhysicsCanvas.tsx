
import React, { useRef, useEffect, useCallback } from 'react';
import { WorldSettings, BallProperties, GroundType, ObstacleType } from '../types';

// Let TypeScript know that 'Matter' is a global variable from the CDN script
declare const Matter: any;

interface PhysicsCanvasProps {
  worldSettings: WorldSettings;
  ballProperties: BallProperties;
  groundType: GroundType;
  ballsToAdd: { count: number; id: number };
  obstacleToAdd: { type: ObstacleType; id: number } | null;
  onClearBalls: () => void;
}

const BOMB_FUSE_SECONDS = 5;

const PhysicsCanvas: React.FC<PhysicsCanvasProps> = ({
  worldSettings,
  ballProperties,
  groundType,
  ballsToAdd,
  obstacleToAdd,
  onClearBalls,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<any>(null);
  const renderRef = useRef<any>(null);
  const runnerRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const explosionsRef = useRef<any[]>([]);

  const ballAppearanceMap = {
    default: { fill: 'transparent', stroke: '#FFFFFF', radius: 10 },
    bowling: { fill: '#2A2A2A', stroke: '#E0E0E0', radius: 20 },
    glass: { fill: 'rgba(150, 220, 255, 0.3)', stroke: '#FFFFFF', radius: 8 },
    tennis: { fill: '#CCFF00', stroke: '#FFFFFF', radius: 12 },
  };

  const playBallCollisionSound = useCallback((intensity: number, appearance: BallProperties['appearance']) => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    interface SoundProfile {
      type: OscillatorType;
      baseFrequency: number;
      frequencyMultiplier: number;
      maxVolume: number;
      decay: number;
    }

    const soundProfiles: Record<BallProperties['appearance'], SoundProfile> = {
      default: { type: 'sine', baseFrequency: 80, frequencyMultiplier: 30, maxVolume: 0.2, decay: 0.3 },
      glass: { type: 'triangle', baseFrequency: 400, frequencyMultiplier: 50, maxVolume: 0.15, decay: 0.2 },
      bowling: { type: 'square', baseFrequency: 40, frequencyMultiplier: 10, maxVolume: 0.3, decay: 0.4 },
      tennis: { type: 'sine', baseFrequency: 200, frequencyMultiplier: 25, maxVolume: 0.25, decay: 0.15 },
    };
    
    const profile = soundProfiles[appearance] || soundProfiles.default;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = profile.type;
    oscillator.frequency.value = profile.baseFrequency + Math.min(intensity, 40) * profile.frequencyMultiplier;
    
    const volume = Math.min(profile.maxVolume, (intensity / 40) * profile.maxVolume)
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + profile.decay);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + profile.decay);
  }, []);

  const playImpactSound = useCallback((intensity: number, appearance: BallProperties['appearance']) => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    interface ImpactSoundProfile {
      type: OscillatorType;
      baseFrequency: number;
      pitchDrop: number;
      maxVolume: number;
      decay: number;
    }

    const impactSoundProfiles: Record<BallProperties['appearance'], ImpactSoundProfile> = {
      default: { type: 'sine', baseFrequency: 80, pitchDrop: 0.7, maxVolume: 0.4, decay: 0.2 },
      glass: { type: 'triangle', baseFrequency: 300, pitchDrop: 0.8, maxVolume: 0.25, decay: 0.15 },
      bowling: { type: 'square', baseFrequency: 50, pitchDrop: 0.5, maxVolume: 0.6, decay: 0.3 },
      tennis: { type: 'sine', baseFrequency: 150, pitchDrop: 0.9, maxVolume: 0.45, decay: 0.1 },
    };
    
    const profile = impactSoundProfiles[appearance] || impactSoundProfiles.default;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = profile.type;
    const startFrequency = profile.baseFrequency + Math.min(intensity, 20) * 8;
    oscillator.frequency.setValueAtTime(startFrequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(startFrequency * profile.pitchDrop, audioContext.currentTime + profile.decay);
    
    const volume = Math.min(profile.maxVolume, (intensity / 30) * profile.maxVolume);
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + profile.decay);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + profile.decay);
  }, []);

  const playObstacleCollisionSound = useCallback((intensity: number) => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // A deeper, noisy "thud" for heavy objects
    oscillator.type = 'square';
    const startFrequency = 40 + Math.min(intensity, 30) * 4; // Lower base pitch
    oscillator.frequency.setValueAtTime(startFrequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(startFrequency * 0.6, audioContext.currentTime + 0.25);

    const volume = Math.min(0.5, (intensity / 40) * 0.5); // Cap volume
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.25);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.25);
  }, []);

  const playGroundImpactSound = useCallback((intensity: number) => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // A duller, lower-pitched "thud" for ground impact
    oscillator.type = 'sine';
    const startFrequency = 60 + Math.min(intensity, 25) * 4; // Lower base frequency
    oscillator.frequency.setValueAtTime(startFrequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(startFrequency * 0.5, audioContext.currentTime + 0.2);
    
    const volume = Math.min(0.35, (intensity / 35) * 0.35); // Capped volume
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  }, []);
  
  const playExplosionSound = useCallback(() => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    const time = audioContext.currentTime;

    // --- White Noise for the initial "crack" ---
    const crackDuration = 0.1;
    const bufferSize = audioContext.sampleRate * crackDuration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    const noiseNode = audioContext.createBufferSource();
    noiseNode.buffer = buffer;
    
    const noiseGain = audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.8, time); // Louder start
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + crackDuration);
    
    noiseNode.connect(noiseGain);
    noiseGain.connect(audioContext.destination);

    // --- Low frequency "boom" ---
    const boomDuration = 0.7;
    const boomOscillator = audioContext.createOscillator();
    const boomGain = audioContext.createGain();
    boomOscillator.type = 'square'; // A harsher sound than sine
    boomOscillator.frequency.setValueAtTime(100, time);
    boomOscillator.frequency.exponentialRampToValueAtTime(20, time + boomDuration);
    
    boomGain.gain.setValueAtTime(0.001, time);
    boomGain.gain.linearRampToValueAtTime(1.0, time + 0.01); // Quick attack
    boomGain.gain.exponentialRampToValueAtTime(0.01, time + boomDuration);

    boomOscillator.connect(boomGain);
    boomGain.connect(audioContext.destination);
    
    // --- Sub-bass rumble ---
    const subOscillator = audioContext.createOscillator();
    const subGain = audioContext.createGain();
    subOscillator.type = 'sine';
    subOscillator.frequency.setValueAtTime(50, time); // Very low frequency
    subOscillator.frequency.exponentialRampToValueAtTime(20, time + boomDuration);
    
    subGain.gain.setValueAtTime(0.001, time);
    subGain.gain.linearRampToValueAtTime(0.9, time + 0.05); // Slower attack for the rumble
    subGain.gain.exponentialRampToValueAtTime(0.01, time + boomDuration);
    
    subOscillator.connect(subGain);
    subGain.connect(audioContext.destination);

    // Start everything
    noiseNode.start(time);
    boomOscillator.start(time);
    subOscillator.start(time);

    // Stop everything after their duration
    noiseNode.stop(time + crackDuration);
    boomOscillator.stop(time + boomDuration);
    subOscillator.stop(time + boomDuration);
  }, []);


  const playSpawnSound = useCallback(() => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // A short, descending "bloop" sound
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(220, audioContext.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  }, []);
  
  const playObstacleSpawnSound = useCallback(() => {
    if (!audioContextRef.current) return;
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // A slightly deeper, "thud" like sound for heavier objects
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(110, audioContext.currentTime + 0.3);

    gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  }, []);
  
    const handleExplosion = useCallback((bombBody: any) => {
        if (!engineRef.current) return;
        const { world } = engineRef.current;
        const { Composite, Body, Vector, Bodies } = Matter;

        playExplosionSound();
        const position = bombBody.position;
        const radius = 250;
        const forceMagnitude = 0.15;

        explosionsRef.current.push({ x: position.x, y: position.y, radius: 0, maxRadius: radius, life: 1 });

        const bodies = Composite.allBodies(world);
        const ballsToRemove: any[] = [];

        bodies.forEach((body: any) => {
            if (body === bombBody || body.isStatic) return;

            const distanceVector = Vector.sub(body.position, position);
            const distance = Vector.magnitude(distanceVector);

            if (distance < radius) {
                const force = Vector.mult(Vector.normalise(distanceVector), forceMagnitude * (1 - distance / radius));
                Body.applyForce(body, body.position, force);

                if (body.label === 'ball') {
                    ballsToRemove.push(body);
                }
            }
        });
        
        // --- Add Smoke Particles ---
        const particleCount = 30;
        const particleOptions = {
            frictionAir: 0.04,
            restitution: 0.4,
            density: 0.0001, // Very light
            label: 'particle',
            isParticle: true, // Custom property
            life: 120, // 2 seconds at 60fps
            render: {
                fillStyle: '#555',
            },
        };

        const particles = [];
        for (let i = 0; i < particleCount; i++) {
            const particle = Bodies.circle(
                position.x,
                position.y,
                2 + Math.random() * 3, // Varying sizes
                particleOptions
            );
            const angle = Math.random() * 2 * Math.PI;
            const speed = 2 + Math.random() * 6;
            Body.setVelocity(particle, {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed,
            });
            particles.push(particle);
        }
        Composite.add(world, particles);

        // Remove the bomb and affected balls after a short delay to allow force to apply
        setTimeout(() => {
             Composite.remove(world, [bombBody, ...ballsToRemove]);
        }, 50);
        
  }, [playExplosionSound]);


  const setupGround = useCallback((world: any, ground: GroundType, width: number, height: number) => {
    const { Bodies, Composite } = Matter;
    // Clear existing ground/obstacle bodies (excluding walls)
    const allBodies = Composite.allBodies(world);
    const bodiesToRemove = allBodies.filter((body: any) => body.label === 'ground-object');
    Composite.remove(world, bodiesToRemove);

    const groundOptions = { isStatic: true, restitution: 0.5, friction: 0.5, label: 'ground-object' };
    
    switch (ground) {
        case GroundType.Flat:
            Composite.add(world, Bodies.rectangle(width / 2, height - 25, width, 50, { ...groundOptions, restitution: 0.8 }));
            break;
        case GroundType.Funnel:
            const funnelWallOptions = { ...groundOptions, restitution: 0.5, friction: 0.1 };
            Composite.add(world, [
                Bodies.rectangle(width / 4, height/1.5, width / 2, 20, { ...funnelWallOptions, angle: Math.PI / 6 }),
                Bodies.rectangle(width * 3 / 4, height/1.5, width / 2, 20, { ...funnelWallOptions, angle: -Math.PI / 6 }),
            ]);
            break;
        case GroundType.Trampoline:
            Composite.add(world, Bodies.rectangle(width / 2, height - 50, width / 2, 20, { ...groundOptions, restitution: 1.5 }));
            break;
        case GroundType.Seesaw:
            const seesawPlank = Bodies.rectangle(width / 2, height - 100, width / 1.5, 20, { label: 'ground-object' });
            const pivot = Bodies.circle(width / 2, height-100, 5, { isStatic: true, label: 'ground-object' });
            const constraint = Matter.Constraint.create({
                bodyA: seesawPlank,
                pointB: { x: width / 2, y: height - 100 },
                stiffness: 1,
                length: 0
            });
            Composite.add(world, [seesawPlank, pivot, constraint]);
            break;
    }
  }, []);

  useEffect(() => {
    const { Engine, Render, Runner, World, Bodies, Events, Mouse, MouseConstraint, Composite } = Matter;
    const engine = Engine.create();
    engineRef.current = engine;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = Render.create({
      canvas: canvas,
      engine: engine,
      options: {
        width: canvas.parentElement?.clientWidth || 800,
        height: canvas.parentElement?.clientHeight || 600,
        wireframes: false,
        background: 'transparent',
      },
    });
    renderRef.current = render;
    
    const runner = Runner.create();
    runnerRef.current = runner;
    
    // Add mouse control
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
            stiffness: 0.2,
            render: {
                visible: true,
                lineWidth: 2,
                strokeStyle: 'rgba(100, 220, 255, 0.7)',
            }
        }
    });
    World.add(engine.world, mouseConstraint);
    render.mouse = mouse;
    
    Runner.run(runner, engine);
    Render.run(render);

    const wallOptions = { isStatic: true, restitution: 1, friction: 0, label: 'wall' };
    const wallThickness = 100;
    World.add(engine.world, [
      Bodies.rectangle(render.options.width / 2, -wallThickness / 2, render.options.width, wallThickness, wallOptions), // top
      Bodies.rectangle(render.options.width + wallThickness / 2, render.options.height / 2, wallThickness, render.options.height, wallOptions), // right
      Bodies.rectangle(-wallThickness / 2, render.options.height / 2, wallThickness, render.options.height, wallOptions), // left
    ]);
    
    setupGround(engine.world, groundType, render.options.width, render.options.height);
    
    Events.on(render, 'afterRender', () => {
        const ctx = render.context;
        ctx.save();
        explosionsRef.current.forEach((explosion, index) => {
            if (explosion.life <= 0) {
                explosionsRef.current.splice(index, 1);
                return;
            }
            const progress = 1 - explosion.life;
            explosion.radius = explosion.maxRadius * Math.pow(progress, 0.5); // Ease out
            const alpha = explosion.life;

            // Shockwave ring
            ctx.beginPath();
            ctx.arc(explosion.x, explosion.y, explosion.radius, 0, 2 * Math.PI);
            ctx.strokeStyle = `rgba(255, 200, 100, ${alpha})`;
            ctx.lineWidth = Math.max(1, 15 * explosion.life); // Line gets thinner
            ctx.stroke();

            // Inner flash
            if (explosion.life > 0.8) {
                const glowRadius = explosion.maxRadius * 0.4 * (1 - (explosion.life - 0.8) / 0.2);
                const gradient = ctx.createRadialGradient(explosion.x, explosion.y, 0, explosion.x, explosion.y, glowRadius);
                gradient.addColorStop(0, `rgba(255, 255, 220, ${explosion.life})`);
                gradient.addColorStop(1, 'rgba(255, 165, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(explosion.x, explosion.y, glowRadius, 0, 2 * Math.PI);
                ctx.fill();
            }
            
            explosion.life -= 0.03;
        });
        ctx.restore();
    });

    Events.on(engine, 'beforeUpdate', (event: any) => {
        const currentEngine = event.source;
        const worldBodies = Composite.allBodies(currentEngine.world);
        const fuseDurationMs = BOMB_FUSE_SECONDS * 1000;
        const particlesToRemove: any[] = [];

        for (const body of worldBodies) {
            // Bomb fuse logic
            if (body.label === 'bomb' && !body.isExploding) {
                const timeElapsed = currentEngine.timing.timestamp - body.fuseStartTime;

                const timeRemaining = fuseDurationMs - timeElapsed;
                if (timeRemaining < 3000) {
                    const blink = Math.sin(timeElapsed / 100) > 0;
                    body.parts[1].render.fillStyle = blink ? '#FF4136' : '#333333';
                }
                
                if (timeElapsed >= fuseDurationMs) {
                    body.isExploding = true;
                    handleExplosion(body);
                }
            }

            // Particle lifetime logic
            if (body.isParticle) {
                body.life -= 1;
                if (body.life <= 0) {
                    particlesToRemove.push(body);
                } else {
                    body.render.opacity = Math.max(0, body.life / 120);
                }
            }
        }

        if (particlesToRemove.length > 0) {
            Composite.remove(currentEngine.world, particlesToRemove);
        }
    });

    Events.on(engine, 'collisionStart', (event: any) => {
      event.pairs.forEach((pair: any) => {
        const { bodyA, bodyB } = pair;
        const intensity = pair.collision.speed;

        if (!isFinite(intensity) || intensity < 0.5) return;
        if (bodyA.id >= bodyB.id) return; // Prevents handling the same collision twice

        // --- Bomb logic takes precedence ---
        const isBombA = bodyA.label === 'bomb' && !bodyA.isExploding;
        const isBombB = bodyB.label === 'bomb' && !bodyB.isExploding;
        if (isBombA || isBombB) {
            const bombBody = isBombA ? bodyA : bodyB;
            bombBody.isExploding = true;
            handleExplosion(bombBody);
            return;
        }

        const labelA = bodyA.label;
        const labelB = bodyB.label;

        // --- Ball vs Ball ---
        if (labelA === 'ball' && labelB === 'ball') {
          playBallCollisionSound(intensity, bodyA.appearance);
          return;
        }

        // --- Obstacle vs Obstacle ---
        if (labelA === 'obstacle' && labelB === 'obstacle') {
          playObstacleCollisionSound(intensity);
          return;
        }
        
        // --- Ball vs Anything Else ---
        if (labelA === 'ball' || labelB === 'ball') {
          const ball = labelA === 'ball' ? bodyA : bodyB;
          const other = labelA === 'ball' ? bodyB : bodyA;
          
          // If the other object is static (walls) or a ground element (static or dynamic)
          if (other.isStatic || other.label === 'ground-object') {
            playGroundImpactSound(intensity);
          } 
          // If the other object is a dynamic obstacle
          else if (other.label === 'obstacle') {
            playImpactSound(intensity, ball.appearance);
          }
        }
      });
    });

    const handleResize = () => {
        if (!renderRef.current || !canvas.parentElement || !engineRef.current) return;
        
        const world = engineRef.current.world;
        const newWidth = canvas.parentElement.clientWidth;
        const newHeight = canvas.parentElement.clientHeight;

        render.bounds.max.x = newWidth;
        render.bounds.max.y = newHeight;
        render.options.width = newWidth;
        render.options.height = newHeight;
        render.canvas.width = newWidth;
        render.canvas.height = newHeight;

        const allBodies = Composite.allBodies(world);
        const walls = allBodies.filter((body: any) => body.label === 'wall');
        Composite.remove(world, walls);

        const newWallOptions = { isStatic: true, restitution: 1, friction: 0, label: 'wall' };
        World.add(world, [
            Bodies.rectangle(newWidth / 2, -wallThickness / 2, newWidth, wallThickness, newWallOptions), // top
            Bodies.rectangle(newWidth + wallThickness / 2, newHeight / 2, wallThickness, newHeight, newWallOptions), // right
            Bodies.rectangle(-wallThickness / 2, newHeight / 2, wallThickness, newHeight, newWallOptions), // left
        ]);
        
        setupGround(world, groundType, newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      Render.stop(renderRef.current);
      Runner.stop(runnerRef.current);
      World.clear(engineRef.current.world, false);
      Engine.clear(engineRef.current);
      if (renderRef.current.canvas) {
        renderRef.current.canvas.remove();
      }
      if (renderRef.current.textures) {
        renderRef.current.textures = {};
      }
      window.removeEventListener('resize', handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.world.gravity.y = worldSettings.gravity;
    engineRef.current.world.gravity.scale = 0.001; // default is 0.001
    engineRef.current.timing.timeScale = worldSettings.timeScale;
    
    const allBodies = Matter.Composite.allBodies(engineRef.current.world);
    allBodies.forEach((body: any) => {
        if (!body.isStatic) {
             body.airFriction = worldSettings.airResistance;
        }
    });

  }, [worldSettings]);
  
  useEffect(() => {
    if(!engineRef.current || !renderRef.current) return;
    setupGround(engineRef.current.world, groundType, renderRef.current.options.width, renderRef.current.options.height);
  }, [groundType, setupGround]);


  useEffect(() => {
    if (!engineRef.current || ballsToAdd.count === 0) return;

    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const { World, Bodies, Composite } = Matter;

    if (ballsToAdd.count === -1) { // Clear signal
      const allBodies = Composite.allBodies(engineRef.current.world);
      const bodiesToRemove = allBodies.filter((body: any) => !body.isStatic);
      Composite.remove(engineRef.current.world, bodiesToRemove);
      onClearBalls();
      return;
    }

    if (ballsToAdd.count > 0) {
        playSpawnSound();
    }

    const appearance = ballAppearanceMap[ballProperties.appearance];
    const newBalls = [];
    for (let i = 0; i < ballsToAdd.count; i++) {
        const x = Math.random() * (renderRef.current.options.width - 100) + 50;
        const y = Math.random() * 100;
        const ball = Bodies.circle(x, y, appearance.radius, {
            restitution: ballProperties.bounciness,
            friction: ballProperties.friction,
            frictionAir: worldSettings.airResistance,
            mass: ballProperties.mass,
            label: 'ball', // Identify body as a ball
            appearance: ballProperties.appearance, // Store appearance for sound mapping
            render: {
                fillStyle: appearance.fill,
                strokeStyle: appearance.stroke,
                lineWidth: 2,
            },
        });
        newBalls.push(ball);
    }
    World.add(engineRef.current.world, newBalls);

  }, [ballsToAdd, ballProperties, worldSettings, onClearBalls, playSpawnSound]);

  useEffect(() => {
    if (!engineRef.current || !obstacleToAdd) return;
    
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    playObstacleSpawnSound();
    
    const { World, Bodies, Body } = Matter;
    const { width } = renderRef.current.options;
    const x = width / 4 + Math.random() * (width / 2);
    const y = 100 + Math.random() * 100;

    const obstacleOptions = {
        friction: 0.3,
        restitution: 0.1,
        density: 0.005,
        label: 'obstacle',
        render: {
            fillStyle: '#D2B48C', // a woody color
            strokeStyle: '#8C6D46',
            lineWidth: 2,
        },
    };
    
    let newObstacle = null;

    switch(obstacleToAdd.type) {
        case 'table':
            const tableTop = Bodies.rectangle(x, y, 120, 15, { ...obstacleOptions });
            const leg1 = Bodies.rectangle(x - 50, y + 40, 10, 70, { ...obstacleOptions });
            const leg2 = Bodies.rectangle(x + 50, y + 40, 10, 70, { ...obstacleOptions });
            newObstacle = Body.create({ parts: [tableTop, leg1, leg2], label: 'obstacle' });
            break;
        case 'chair':
            const seat = Bodies.rectangle(x, y, 40, 8, { ...obstacleOptions });
            const back = Bodies.rectangle(x - 18, y - 25, 6, 50, { ...obstacleOptions });
            const chairLeg1 = Bodies.rectangle(x - 15, y + 22, 6, 35, { ...obstacleOptions });
            const chairLeg2 = Bodies.rectangle(x + 15, y + 22, 6, 35, { ...obstacleOptions });
            newObstacle = Body.create({ parts: [seat, back, chairLeg1, chairLeg2], label: 'obstacle' });
            break;
        case 'car':
             const carBody = Bodies.rectangle(x, y, 100, 25, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#E74C3C' } });
             const cabin = Bodies.trapezoid(x-5, y - 25, 50, 25, 0.3, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#ECF0F1' } });
             const wheelOptions = { ...obstacleOptions, friction: 0.8, restitution: 0.2, render: { ...obstacleOptions.render, fillStyle: '#2C3E50' } };
             const wheel1 = Bodies.circle(x - 35, y + 20, 15, wheelOptions);
             const wheel2 = Bodies.circle(x + 35, y + 20, 15, wheelOptions);
             newObstacle = Body.create({ parts: [carBody, cabin, wheel1, wheel2], label: 'obstacle' });
            break;
        case 'bird':
            const birdBody = Bodies.circle(x, y, 15, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#3498DB' }});
            const head = Bodies.circle(x + 15, y - 15, 10, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#3498DB' }});
            const beak = Bodies.polygon(x + 28, y - 15, 3, 8, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#F1C40F' }});
            Body.rotate(beak, Math.PI/4);
            newObstacle = Body.create({ parts: [birdBody, head, beak], label: 'obstacle' });
            Body.setDensity(newObstacle, 0.0005); // Birds are light
            break;
        case 'dog':
            const dogBody = Bodies.rectangle(x, y, 60, 25, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#AF601A' }});
            const dogHead = Bodies.rectangle(x + 40, y - 10, 25, 20, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#AF601A' }});
            const dogLeg1 = Bodies.rectangle(x - 20, y + 20, 8, 25, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#AF601A' }});
            const dogLeg2 = Bodies.rectangle(x + 20, y + 20, 8, 25, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#AF601A' }});
            const tail = Bodies.rectangle(x - 40, y - 5, 20, 6, { ...obstacleOptions, render: { ...obstacleOptions.render, fillStyle: '#AF601A' }});
            Body.rotate(tail, -Math.PI/6, {x: x-30, y:y-5});
            newObstacle = Body.create({ parts: [dogBody, dogHead, dogLeg1, dogLeg2, tail], label: 'obstacle' });
            break;
        case 'bomb':
            const bombBody = Bodies.circle(x, y, 15, {
                ...obstacleOptions,
                label: 'bomb_part',
                density: 0.01,
                render: { ...obstacleOptions.render, fillStyle: '#333333' }
            });
            const fuse = Bodies.rectangle(x, y - 18, 4, 10, {
                ...obstacleOptions,
                label: 'bomb_part',
                render: { ...obstacleOptions.render, fillStyle: '#999999'}
            });
            newObstacle = Body.create({ parts: [bombBody, fuse], label: 'bomb' });
            newObstacle.fuseStartTime = engineRef.current.timing.timestamp;
            break;
    }

    if (newObstacle) {
      Body.setAngle(newObstacle, (Math.random() - 0.5) * 0.5);
      World.add(engineRef.current.world, newObstacle);
    }
  }, [obstacleToAdd, playObstacleSpawnSound, handleExplosion]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};

export default PhysicsCanvas;
