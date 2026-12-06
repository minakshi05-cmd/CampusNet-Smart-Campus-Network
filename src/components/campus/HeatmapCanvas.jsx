// Canvas-based Wireless Signal Heatmap Renderer
// Computes spatial RSSI coverage grid using Log-Distance Path Loss and draws smooth blended contours

import React, { useRef, useEffect } from 'react';
import { CAMPUS_WIDTH, CAMPUS_HEIGHT, DEFAULT_BUILDINGS } from '../../constants/campusData';
import { calculateRSSI, rssiToHeatmapColor } from '../../simulation/wirelessModel';

export default function HeatmapCanvas({ accessPoints, radioConfig, opacity = 0.55 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = CAMPUS_WIDTH;
    const height = CAMPUS_HEIGHT;
    const step = 14; // Sample resolution: 14px grid gives 71 x 50 = 3550 evaluation nodes (fast & smooth)

    ctx.clearRect(0, 0, width, height);

    const onlineAPs = accessPoints.filter((ap) => ap.isOnline);
    if (onlineAPs.length === 0) return;

    // Evaluate strongest RSSI at each grid cell
    for (let x = 0; x < width; x += step) {
      for (let y = 0; y < height; y += step) {
        let maxRssi = -100;
        const probePoint = { x: x + step / 2, y: y + step / 2 };

        for (let i = 0; i < onlineAPs.length; i++) {
          const ap = onlineAPs[i];
          const rssi = calculateRSSI(ap, probePoint, radioConfig, DEFAULT_BUILDINGS);
          if (rssi > maxRssi) {
            maxRssi = rssi;
          }
        }

        if (maxRssi > -85) {
          ctx.fillStyle = rssiToHeatmapColor(maxRssi, -85);
          ctx.fillRect(x, y, step, step);
        }
      }
    }
  }, [accessPoints, radioConfig]);

  return (
    <canvas
      ref={canvasRef}
      width={CAMPUS_WIDTH}
      height={CAMPUS_HEIGHT}
      className="absolute inset-0 pointer-events-none transition-opacity duration-300"
      style={{
        opacity,
        filter: 'blur(10px)',
        transform: 'scale(1.02)'
      }}
    />
  );
}
