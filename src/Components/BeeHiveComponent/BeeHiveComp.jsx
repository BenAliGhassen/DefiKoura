import React from 'react'
import { SIZE } from '../../Functions/hive'
import './BeeHiveCss.css'

const RADIUS = 50;
const WIDTH = Math.sqrt(3) * RADIUS;
const STEP = 1.5 * RADIUS; // between two rows
const BORDER = 26;         // room for the coloured sides

const center = (cell) => {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  return [BORDER + WIDTH / 2 + col * WIDTH + (row % 2) * (WIDTH / 2), BORDER + RADIUS + row * STEP];
};

const hexagon = (x, y, radius) =>
  [30, 90, 150, 210, 270, 330]
    .map(angle => angle * Math.PI / 180)
    .map(a => `${(x + radius * Math.cos(a)).toFixed(1)},${(y + radius * Math.sin(a)).toFixed(1)}`)
    .join(' ');

const BOARD_W = 2 * BORDER + (SIZE + 0.5) * WIDTH;
const BOARD_H = 2 * BORDER + 2 * RADIUS + (SIZE - 1) * STEP;

// owners: 0 = free, 1 = player 1, 2 = player 2
function BeeHiveComp({ letters, owners, current, path, disabled, names, t, onChoose }) {

  const label = (cell) => {
    const owner = owners[cell];
    return `${letters[cell]}, ${owner ? t.hive.ownedBy(names[owner - 1]) : t.hive.free}`;
  };

  return (
    <svg className='hive' viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} role='group' aria-label={t.hive.board}>
      {/* The sides to join: left and right for player 1, top and bottom for player 2 */}
      <rect className='side1' x='4' y={BORDER} width='12' height={BOARD_H - 2 * BORDER} rx='6' />
      <rect className='side1' x={BOARD_W - 16} y={BORDER} width='12' height={BOARD_H - 2 * BORDER} rx='6' />
      <rect className='side2' x={BORDER} y='4' width={BOARD_W - 2 * BORDER} height='12' rx='6' />
      <rect className='side2' x={BORDER} y={BOARD_H - 16} width={BOARD_W - 2 * BORDER} height='12' rx='6' />

      {letters.map((letter, cell) => {
        const [x, y] = center(cell);
        const free = !disabled && owners[cell] === 0;
        const classes = ['cell', `owner${owners[cell]}`];
        if (free) classes.push('cellFree');
        if (cell === current) classes.push('cellCurrent');
        if (path?.includes(cell)) classes.push('cellPath');
        return (
          <g
            key={letter}
            className={classes.join(' ')}
            role='button'
            aria-label={label(cell)}
            aria-disabled={!free}
            tabIndex={free ? 0 : -1}
            onClick={() => free && onChoose(cell)}
            onKeyDown={(event) => {
              if (free && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                onChoose(cell);
              }
            }}
          >
            <polygon points={hexagon(x, y, RADIUS - 3)} />
            <text x={x} y={y}>{letter}</text>
          </g>
        );
      })}
    </svg>
  )
}

export default BeeHiveComp
