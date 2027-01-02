import React from 'react';
import {Box} from '@mui/material';

/**
 * Clockwise 7x7 rounded pixel circle coordinates (16 cells):
 *   0011100
 *   0100010
 *   1000001
 *   1000001
 *   1000001
 *   0100010
 *   0011100
 */
const CIRCLE_PATH_7X7: ReadonlyArray<readonly [number, number]> = [
  [2, 0], [3, 0], [4, 0],
  [5, 1], [6, 2],
  [6, 3], [6, 4],
  [5, 5], [4, 6], [3, 6],
  [2, 6], [1, 5],
  [0, 4], [0, 3], [0, 2], [1, 1],
];

const STEP_SECONDS = 0.09;
const TOTAL_CELLS = CIRCLE_PATH_7X7.length;
const CYCLE_SECONDS = TOTAL_CELLS * STEP_SECONDS;

export interface PixelLoaderProps {
  /** Rendered square size in CSS pixels (prefer multiples of 7 for crisp pixels). */
  size?: number;
  /** Active pixel color. */
  color?: string;
  /** Accessible label. */
  label?: string;
}

/**
 * 7x7 Minecraft-style rounded pixel circle loader: shows 10 of 16 pixels,
 * advancing clockwise every 90ms (drawing the next pixel while erasing the last).
 */
export default function PixelLoader({
  size = 17.5,
  color = '#ffffff',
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
        {CIRCLE_PATH_7X7.map(([x, y], index) => (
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
