// The board of the bee hive: 5 rows of 5 hexagons, the odd rows are shifted to the right.
// A cell is a number: row * SIZE + column.
export const SIZE = 5;
export const NB_CELLS = SIZE * SIZE;

const shuffle = (list, random) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

// There are more letters than cells: some of the rare ones are left out
export function makeBoard(alphabet, rare, random = Math.random) {
  const out = shuffle(rare, random).slice(0, alphabet.length - NB_CELLS);
  return shuffle(alphabet.filter(letter => !out.includes(letter)), random);
}

export function neighbours(cell) {
  const row = Math.floor(cell / SIZE);
  const col = cell % SIZE;
  const shift = row % 2; // the cells above and below are not the same on a shifted row
  return [
    [row, col - 1], [row, col + 1],
    [row - 1, col - 1 + shift], [row - 1, col + shift],
    [row + 1, col - 1 + shift], [row + 1, col + shift],
  ]
    .filter(([r, c]) => r >= 0 && r < SIZE && c >= 0 && c < SIZE)
    .map(([r, c]) => r * SIZE + c);
}

// Player 1 joins left and right, player 2 joins top and bottom.
// Returns the cells of the path, or null if the two sides are not joined.
export function winningPath(owners, player) {
  const col = cell => cell % SIZE;
  const row = cell => Math.floor(cell / SIZE);
  const place = player === 1 ? col : row;
  const mine = owners.map((owner, cell) => (owner === player ? cell : -1)).filter(cell => cell >= 0);

  const from = new Map(mine.filter(cell => place(cell) === 0).map(cell => [cell, null]));
  const queue = [...from.keys()];
  while (queue.length > 0) {
    const cell = queue.shift();
    if (place(cell) === SIZE - 1) {
      const path = [];
      for (let step = cell; step !== null; step = from.get(step)) path.push(step);
      return path;
    }
    neighbours(cell).forEach(next => {
      if (owners[next] === player && !from.has(next)) {
        from.set(next, cell);
        queue.push(next);
      }
    });
  }
  return null;
}
