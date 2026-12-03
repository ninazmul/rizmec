"use client";

import React, { useEffect, useRef } from "react";

interface ParticleConstellationProps {
  theme?: string;
  className?: string;
  speed?: number;
  quantity?: number;
}

export function ParticleConstellation({
  theme = "obsidian",
  className = "",
  speed = 0.55,
  quantity = 55,
}: ParticleConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileViewport = window.innerWidth < 768;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setupCanvasSize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupCanvasSize();
    window.addEventListener("resize", setupCanvasSize);

    let nodeColor = "rgba(226, 232, 240, ";
    let lineColor = "rgba(148, 163, 184, ";
    if (theme === "emerald") {
      nodeColor = "rgba(52, 211, 153, ";
      lineColor = "rgba(16, 185, 129, ";
    } else if (theme === "sapphire") {
      nodeColor = "rgba(56, 189, 248, ";
      lineColor = "rgba(14, 165, 233, ";
    } else if (theme === "cyber") {
      nodeColor = "rgba(192, 132, 252, ";
      lineColor = "rgba(236, 72, 153, ";
    }

    const mouse = { x: -1000, y: -1000, radius: 140 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    if (!isMobileViewport) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("mouseout", handleMouseLeave);
    }

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      baseAlpha: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * speed;
        this.vy = (Math.random() - 0.5) * speed;
        this.size = Math.random() * 1.8 + 0.8;
        this.baseAlpha = Math.random() * 0.35 + 0.15;
      }

      update() {
        if (prefersReducedMotion) return;

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        if (!isMobileViewport) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0 && dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * 1.4;
            this.y -= (dy / dist) * force * 1.4;
          }
        }
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = `${nodeColor}${this.baseAlpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const maxParticles = isMobileViewport ? Math.min(22, quantity) : quantity;
    const count = Math.max(12, Math.min(maxParticles, Math.floor((width * height) / 22000)));
    const particles: Particle[] = Array.from({ length: count }, () => new Particle());

    const connectDistance = isMobileViewport ? 85 : 115;

    const connectLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectDistance) {
            const alpha = (1 - dist / connectDistance) * 0.16;
            ctx.strokeStyle = `${lineColor}${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connectLines();
    };

    if (prefersReducedMotion) {
      renderFrame();
    } else {
      const animate = () => {
        renderFrame();
        animationFrameId = requestAnimationFrame(animate);
      };
      animate();
    }

    return () => {
      window.removeEventListener("resize", setupCanvasSize);
      if (!isMobileViewport) {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseout", handleMouseLeave);
      }
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [theme, speed, quantity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
    />
  );
}
