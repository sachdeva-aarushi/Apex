import React from "react";

interface ApexLogoProps {
  className?: string;
  size?: number;
  inverted?: boolean;
}

export function ApexLogo({
  className = "",
  size = 32,
  inverted = false,
}: ApexLogoProps) {
  return (
    <img
      src="/apex-brand.png"
      alt="APEX Logo"
      width={size}
      height={size}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        maxWidth: `${size}px`,
        maxHeight: `${size}px`,
      }}
      className={`inline-block object-contain shrink-0 ${inverted ? "invert" : ""} ${className}`}
    />
  );
}
