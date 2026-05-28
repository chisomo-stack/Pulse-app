/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

interface PulseCanvasProps {
  onSplashComplete?: () => void;
  sosPulseLocation?: { x: number; y: number } | null;
  className?: string;
  isSplashActive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  size: number;
}

export default function PulseCanvas({
  onSplashComplete,
  sosPulseLocation,
  className = '',
  isSplashActive = true,
}: PulseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [logoLoaded, setLogoLoaded] = useState<boolean | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });
  
  // Shockwave rings for SOS visual feedback
  const shockwavesRef = useRef<{ x: number; y: number; radius: number; alpha: number; maxRadius: number }[]>([]);

  // Setup/preload logo
  useEffect(() => {
    const img = new Image();
    img.src = '/mnt/data/unnamed';
    img.onload = () => {
      logoImgRef.current = img;
      setLogoLoaded(true);
    };
    img.onerror = () => {
      // Graceful fallback if image does not exist or fails to load
      setLogoLoaded(false);
    };

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, []);

  // Initialize and run Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // Re-initialize particles if empty
      if (particlesRef.current.length === 0) {
        const particles: Particle[] = [];
        const numParticles = 80;
        for (let i = 0; i < numParticles; i++) {
          const vx = (Math.random() - 0.5) * 2;
          const vy = (Math.random() - 0.5) * 2;
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx,
            vy,
            baseVx: vx,
            baseVy: vy,
            size: 4,
          });
        }
        particlesRef.current = particles;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse coordinates
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    // Push shockwave on click
    const handleCanvasClick = (e: MouseEvent) => {
      if (isSplashActive) return; // ignore clicks during splash
      shockwavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        alpha: 1,
        maxRadius: Math.min(canvas.width, canvas.height) * 0.4,
      });

      // repel particles near click
      particlesRef.current.forEach(p => {
        const dx = p.x - e.clientX;
        const dy = p.y - e.clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200 && dist > 0) {
          const force = (200 - dist) / 10;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('click', handleCanvasClick);

    // Timing tracking for splash completion
    const startTime = Date.now();
    let prevTime = Date.now();
    let hasTriggeredSplashComplete = false;

    // ANIMATION LOOP
    const render = () => {
      const currentTime = Date.now();
      const elapsed = currentTime - startTime;
      const deltaTime = (currentTime - prevTime) / 1000;
      prevTime = currentTime;

      // Handle custom SOS Pulse triggering from React state
      if (sosPulseLocation) {
        shockwavesRef.current.push({
          x: sosPulseLocation.x,
          y: sosPulseLocation.y,
          radius: 0,
          alpha: 1,
          maxRadius: Math.min(canvas.width, canvas.height) * 0.5,
        });
      }

      // Check if splash state is complete (3000ms duration)
      if (isSplashActive && elapsed > 3000 && !hasTriggeredSplashComplete) {
        hasTriggeredSplashComplete = true;
        if (onSplashComplete) {
          onSplashComplete();
        }
      }

      // 1. DRAW SPLASH STATE
      if (isSplashActive) {
        // Background: 15, 15, 25 (solid slate blue/black)
        ctx.fillStyle = '#0f0f19';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const logoSize = Math.min(canvas.width, canvas.height) * 0.35;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2 - 50;

        // Draw Logo (or fallback vector pulsating ECG)
        if (logoLoaded && logoImgRef.current) {
          ctx.drawImage(
            logoImgRef.current,
            centerX - logoSize / 2,
            centerY - (logoSize * 0.6) / 2,
            logoSize,
            logoSize * 0.6
          );
        } else {
          // GORGEOUS PROCEDURAL RENDERING OF PULSE GRAPH (Fallback)
          ctx.save();
          // Halo glow
          const glowIntensity = Math.abs(Math.sin(elapsed / 250)) * 0.4 + 0.6;
          const grad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, logoSize * 0.5);
          grad.addColorStop(0, `rgba(255, 59, 59, ${0.15 * glowIntensity})`);
          grad.addColorStop(0.5, 'rgba(255, 59, 59, 0.02)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(centerX, centerY, logoSize * 0.5, 0, Math.PI * 2);
          ctx.fill();

          // ECG trace
          ctx.strokeStyle = '#FF3B3B';
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#FF3B3B';
          ctx.shadowBlur = 15;

          ctx.beginPath();
          const startX = centerX - logoSize / 2;
          const endX = centerX + logoSize / 2;
          const length = startX - endX;

          // Draw procedural heart beat line
          ctx.moveTo(startX, centerY);
          ctx.lineTo(centerX - 40, centerY);
          ctx.lineTo(centerX - 25, centerY + 15);
          ctx.lineTo(centerX - 15, centerY - 20);
          ctx.lineTo(centerX, centerY + 55); 
          ctx.lineTo(centerX + 15, centerY - 80);
          ctx.lineTo(centerX + 30, centerY + 25);
          ctx.lineTo(centerX + 40, centerY);
          ctx.lineTo(endX, centerY);
          ctx.stroke();

          // Pulsing central dot
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(centerX + 40, centerY, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw Texts
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Title: Pulse
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 48px "Space Grotesk", sans-serif';
        ctx.fillText('Pulse', centerX, centerY + 90);

        // Taglines
        ctx.fillStyle = '#94a3b8'; // Cool gray
        ctx.font = '500 16px "Inter", sans-serif';
        ctx.fillText('Local help. Real fast.', centerX, centerY + 130);
        
        ctx.fillStyle = '#ef4444'; // Red alarm
        ctx.font = '600 14px "Inter", sans-serif';
        ctx.fillText('Saving lives together.', centerX, centerY + 158);

        // Progress loader indicator
        const progress = Math.min(elapsed / 3000, 1);
        const barWidth = 140;
        const barHeight = 3;
        const barY = centerY + 190;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(centerX - barWidth / 2, barY, barWidth, barHeight);
        ctx.fillStyle = '#FF3B3B';
        ctx.fillRect(centerX - barWidth / 2, barY, barWidth * progress, barHeight);
      } 
      
      // 2. DRAW MAIN SCREEN INTERACTIVE PARTICLES
      else {
        // Slow overlay cleanup for motion trails (alpha opacity 0.1 - equivalent to p5 p.background(10, 10, 20, 25))
        ctx.fillStyle = 'rgba(10, 10, 20, 0.12)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Render Shockwaves
        for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
          const sw = shockwavesRef.current[i];
          sw.radius += (sw.maxRadius - sw.radius) * 0.08;
          sw.alpha *= 0.95;

          ctx.save();
          ctx.strokeStyle = `rgba(255, 59, 59, ${sw.alpha * 0.4})`;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#FF3B3B';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${sw.alpha * 0.2})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius * 0.8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          if (sw.alpha < 0.01) {
            shockwavesRef.current.splice(i, 1);
          }
        }

        // Draw and update particles
        ctx.fillStyle = '#FF3B3B';
        ctx.noStroke && (ctx.strokeStyle = 'transparent');

        const mouse = mouseRef.current;

        for (const pt of particlesRef.current) {
          // Apply gentle returning force towards their base rates
          pt.vx += (pt.baseVx - pt.vx) * 0.03;
          pt.vy += (pt.baseVy - pt.vy) * 0.03;

          pt.x += pt.vx;
          pt.y += pt.vy;

          // Boundary bouncing
          if (pt.x < 0) {
            pt.x = 0;
            pt.vx *= -1;
            pt.baseVx *= -1;
          } else if (pt.x > canvas.width) {
            pt.x = canvas.width;
            pt.vx *= -1;
            pt.baseVx *= -1;
          }

          if (pt.y < 0) {
            pt.y = 0;
            pt.vy *= -1;
            pt.baseVy *= -1;
          } else if (pt.y > canvas.height) {
            pt.y = canvas.height;
            pt.vy *= -1;
            pt.baseVy *= -1;
          }

          // Calculate distance to mouse
          const dx = pt.x - mouse.x;
          const dy = pt.y - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);

          // Interaction lines when within 100px
          if (d < 110) {
            ctx.save();
            // Higher alpha the closer you are
            const alpha = (110 - d) / 110;
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.4})`;
            ctx.lineWidth = 1.25;
            
            // Neon shadow effect
            ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
            ctx.shadowBlur = 4;

            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
            ctx.restore();
          }

          // Render particle dot
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size / 2, 0, Math.PI * 2);
          ctx.fillStyle = '#FF3B3B';
          ctx.fill();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('click', handleCanvasClick);
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [logoLoaded, isSplashActive, onSplashComplete, sosPulseLocation]);

  return (
    <canvas
      id="pulse-interactive-canvas"
      ref={canvasRef}
      className={`absolute inset-0 cursor-crosshair z-0 select-none block ${className}`}
    />
  );
}
