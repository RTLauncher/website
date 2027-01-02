import React from 'react';
import {Box} from '@mui/material';

/**
 * Clockwise perimeter coordinates for a 7x7 pixel grid (24 cells).
 */
const PERIMETER_7X7: ReadonlyArray<readonly [number, number]> = [
  // Top edge (left to right)
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0],
  // Right edge (top to bottom)
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6],
  // Bottom edge (right to left)
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  // Left edge (bottom to top)
  [0, 5], [0, 4], [0, 3], [0, 2], [0, 1],
];

const STEP_SECONDS = 0.06;
const TOTAL_CELLS = PERIMETER_7X7.length;
const CYCLE_SECONDS = TOTAL_CELLS * STEP_SECONDS;

export interface PixelLoaderProps {
  /** Rendered square size in CSS pixels (prefer multiples of 7 for crisp pixels). */
  size?: number;
  /** Active pixel color. */
  color?: string;
  /** Faint track pixel color. */
  trackColor?: string;
  /** Accessible label. */
  label?: string;
}

/**
 * 7x7 Minecraft-style pixel loading indicator: draws the next perimeter pixel
 * while erasing the trailing pixel every step.
 */
export default function PixelLoader({
  size = 35,
  color = 'currentColor',
  trackColor = 'rgba(255, 255, 255, 0.1)',
  label = 'Loading',
}: PixelLoaderProps) {
  return (
    <Box
      role="status"
      aria-label={label}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 0,
        color,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 7 7"
        shapeRendering="crispEdges"
        aria-hidden="true"
        style={{display: 'block'}}
      >
        {PERIMETER_7X7.map(([x, y]) => (
          <rect
            key={`track-${x}-${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            fill={trackColor}
          />
        ))}
        {PERIMETER_7X7.map(([x, y], index) => (
          <rect
            key={`pixel-${x}-${y}`}
            className="pixel-loader-cell"
            x={x}
            y={y}
            width={1}
            height={1}
            fill={color}
            style={{
              animationDuration: `${CYCLE_SECONDS}s`,
              animationDelay: `${-((TOTAL_CELLS - index) * STEP_SECONDS).toFixed(3)}s`,
            }}
          />
        ))}
      </svg>
    </Box>
  );
}
