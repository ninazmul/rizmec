"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  roundedClassName?: string;
  maxTilt?: number;
  glareOpacity?: number;
  glowColor?: string;
  hoverLift?: boolean;
}

export function TiltCard({
  children,
  className = "",
  roundedClassName = "rounded-2xl",
  maxTilt = 10,
  glareOpacity = 0.16,
  glowColor = "rgba(255, 255, 255, 0.22)",
  hoverLift = true,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [canTilt, setCanTilt] = useState(false);

  // Raw mouse coordinates relative to card center (-0.5 to 0.5)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Mouse position in percentage (0% to 100%) for dynamic specular glare
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateCapability = () => {
      setCanTilt(finePointer.matches && !reducedMotion.matches);
    };
    updateCapability();
    finePointer.addEventListener("change", updateCapability);
    reducedMotion.addEventListener("change", updateCapability);
    return () => {
      finePointer.removeEventListener("change", updateCapability);
      reducedMotion.removeEventListener("change", updateCapability);
    };
  }, []);

  // Spring physics for buttery-smooth 3D tilt
  const springConfig = { damping: 22, stiffness: 220, mass: 0.5 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);
  const scale = useSpring(isHovered && canTilt && hoverLift ? 1.012 : 1, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width || 1;
    const height = rect.height || 1;

    const mouseX = (e.clientX - rect.left) / width - 0.5;
    const mouseY = (e.clientY - rect.top) / height - 0.5;

    x.set(mouseX);
    y.set(mouseY);

    setGlarePosition({
      x: ((e.clientX - rect.left) / width) * 100,
      y: ((e.clientY - rect.top) / height) * 100,
    });
  };

  const handleMouseEnter = () => {
    if (!canTilt) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`perspective-1000 ${className}`}
      {...props}
    >
      <motion.div
        style={
          canTilt
            ? {
                rotateX,
                rotateY,
                scale,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        className={`relative w-full h-full ${roundedClassName} transition-shadow duration-300 will-change-transform active:scale-[0.995] md:active:scale-100`}
      >
        {/* Dynamic Pointer Follower Specular Glare */}
        {canTilt && isHovered && (
          <div className="pointer-events-none absolute -inset-px rounded-[inherit] overflow-hidden z-30">
            <div
              className="w-full h-full transition-opacity duration-300"
              style={{
                opacity: glareOpacity,
                background: `radial-gradient(420px circle at ${glarePosition.x}% ${glarePosition.y}%, ${glowColor}, transparent 70%)`,
              }}
            />
          </div>
        )}

        {/* Card Content with 3D Preservation */}
        <div className="relative w-full h-full preserve-3d">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
