import React from "react";

interface PulseLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export const PulseLogo: React.FC<PulseLogoProps> = ({
  className = "",
  size = 32,
}) => {
  return (
    <img
      src="/tawasol-logo.svg"
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
