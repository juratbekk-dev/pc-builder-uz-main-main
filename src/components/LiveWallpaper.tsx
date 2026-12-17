import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export default function LiveWallpaper() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const mouseRef = useRef({ x: 0, y: 0, active: false });

  // Update canvas sizing and count particles dynamically
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        canvasRef.current.width = width * window.devicePixelRatio;
        canvasRef.current.height = height * window.devicePixelRatio;
        canvasRef.current.style.width = `${width}px`;
        canvasRef.current.style.height = `${height}px`;
        setDimensions({ width, height });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    
    // Add resize observer to catch layout changes
    const observer = new ResizeObserver(() => {
      handleResize();
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
    };
  }, []);

  // Main rendering loop for HTML5 Canvas Plexus Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Detect high-performance / reduced motion settings
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = dimensions.width < 768;

    // Adapt particle count and capabilities for performance
    const particleCount = prefersReducedMotion 
      ? 0 
      : isMobile 
        ? 20 // Ultra-light on mobile
        : 65; // Optimized for 60fps on desktop

    const connectionDistance = isMobile ? 80 : 120;
    const particles: Particle[] = [];

    // Neon RGB Color Palette (Cyan, Purple, Green)
    const neonColors = [
      "rgba(0, 242, 254, ",  // Cyan
      "rgba(155, 81, 224, ", // Purple
      "rgba(0, 255, 135, ",  // Neon Green
    ];

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      const colorIndex = Math.floor(Math.random() * neonColors.length);
      particles.push({
        x: Math.random() * dimensions.width,
        y: Math.random() * dimensions.height,
        vx: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.35),
        vy: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.35),
        radius: Math.random() * (isMobile ? 1.5 : 2.5) + 0.8,
        color: neonColors[colorIndex],
      });
    }

    let animationId: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      // Draw Connection lines first (so they sit underneath nodes)
      if (!isMobile && !prefersReducedMotion) {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < connectionDistance) {
              const alpha = (1 - dist / connectionDistance) * 0.15;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              // Line gradient between neon colors
              ctx.strokeStyle = `rgba(130, 160, 240, ${alpha})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
      }

      // Draw Particles and apply physics
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Particle floating motion
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          // Mouse attraction force (subtle, high-end feel)
          if (mouseRef.current.active && !isMobile) {
            const dx = mouseRef.current.x - p.x;
            const dy = mouseRef.current.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180) {
              const force = (180 - dist) * 0.00015;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }

          // Boundary bounce / wrap logic
          if (p.x < 0 || p.x > dimensions.width) p.vx = -p.vx;
          if (p.y < 0 || p.y > dimensions.height) p.vy = -p.vy;
          
          // Wrap if way out
          if (p.x < -10) p.x = dimensions.width + 5;
          if (p.x > dimensions.width + 10) p.x = -5;
          if (p.y < -10) p.y = dimensions.height + 5;
          if (p.y > dimensions.height + 10) p.y = -5;
        }

        // Render nodes with soft bloom glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        
        // Node fill with glow effect
        ctx.shadowBlur = isMobile ? 0 : 8;
        ctx.shadowColor = p.color.replace(", ", ")");
        ctx.fillStyle = p.color + "0.75)";
        ctx.fill();
        
        // Reset shadow for performance
        ctx.shadowBlur = 0;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0); // reset scale transform
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [dimensions, theme]);

  // Track mouse movement to enable interactive plexus effect
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-auto"
      style={{ zIndex: 1 }}
    >
      {/* Moving Ambient Glowing Blobs in Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40 mix-blend-screen dark:opacity-50">
        {/* Neon Cyan Blob */}
        <div 
          className="absolute -top-1/4 left-1/4 w-[350px] md:w-[600px] h-[350px] md:h-[600px] rounded-full filter blur-[80px] md:blur-[140px] animate-pulse pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(0,242,254,0.18) 0%, rgba(0,242,254,0) 70%)",
            animationDuration: "8s",
          }}
        />
        {/* Neon Purple Blob */}
        <div 
          className="absolute top-1/3 -right-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full filter blur-[90px] md:blur-[150px] pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(155,81,224,0.15) 0%, rgba(155,81,224,0) 70%)",
            animation: "float-glow 14s infinite alternate ease-in-out",
          }}
        />
        {/* Neon Green Blob */}
        <div 
          className="absolute -bottom-1/4 left-10 w-[250px] md:w-[450px] h-[250px] md:h-[450px] rounded-full filter blur-[80px] md:blur-[130px] pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(0,255,135,0.12) 0%, rgba(0,255,135,0) 70%)",
            animation: "float-glow 18s infinite alternate-reverse ease-in-out",
          }}
        />
      </div>

      {/* Interactive Web Plexus Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block pointer-events-none mix-blend-screen opacity-70"
      />

      {/* Cyber Tech Scanline & Dot Grid Overlay */}
      <div className="absolute inset-0 bg-grid opacity-15 pointer-events-none mix-blend-overlay" />
      <div 
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)",
          backgroundSize: "20px 20px"
        }}
      />

      {/* Smooth Dark Vignette Overlay for perfect readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background pointer-events-none" />
    </div>
  );
}
