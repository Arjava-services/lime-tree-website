import React from 'react';

export default function BotanicalBackground() {
  return (
    <>
      <div className="botanical-full-bg" aria-hidden="true">
        <div className="botanical-sway-layer"></div>
        <div className="botanical-vignette-layer"></div>
      </div>

      <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
        <filter id="botanicalBreezeWave">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.02" numOctaves="2" result="noise">
            <animate
              attributeName="baseFrequency"
              dur="10s"
              values="0.012 0.018; 0.018 0.024; 0.014 0.02; 0.012 0.018"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="14"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </>
  );
}
