import React from 'react';

interface PulseLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export const PulseLogo: React.FC<PulseLogoProps> = ({ className = '', size = 32, glow = true }) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Background glow orb */}
      {glow && (
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-400/40 via-blue-500/20 to-purple-600/40 blur-md pointer-events-none transform -rotate-6 scale-110"
        />
      )}
      
      {/* Precision SVG styled like Image 11 */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full relative z-10 drop-shadow-[0_0_12px_rgba(0,210,255,0.6)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="pulseCrossGrad1" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#00d2ff" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="pulseCrossGrad2" x1="85%" y1="15%" x2="15%" y2="85%">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <filter id="neonPulseGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Squircle Background Container */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="26"
          className="fill-[#090a0f] stroke-[#1e1f25]"
          strokeWidth="3"
        />

        {/* Back diagonal stroke of X */}
        <line
          x1="28"
          y1="28"
          x2="72"
          y2="72"
          stroke="url(#pulseCrossGrad1)"
          strokeWidth="11"
          strokeLinecap="round"
          filter="url(#neonPulseGlow)"
        />

        {/* Front diagonal stroke of X with offset glow dot */}
        <line
          x1="72"
          y1="28"
          x2="28"
          y2="72"
          stroke="url(#pulseCrossGrad2)"
          strokeWidth="11"
          strokeLinecap="round"
          filter="url(#neonPulseGlow)"
        />

        {/* Pulse Satellite Dot in Top Right */}
        <circle
          cx="72"
          cy="28"
          r="6.5"
          fill="#00e5ff"
          className="animate-pulse"
        />
      </svg>
    </div>
  );
};
