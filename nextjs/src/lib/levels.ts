export type CellType = "#" | "." | "P" | "K" | "T" | "E";

export interface Position {
  x: number;
  y: number;
}

export interface LevelDefinition {
  id: number;
  time: number;
  map: string[];
}

export interface ParsedLevel {
  grid: CellType[][];
  playerStart: Position;
  totalKeys: number;
  cols: number;
  time: number;
}

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    time: 60,
    map: [
      "###########",
      "#P..#.....#",
      "#.#.#.###.#",
      "#.#...K...#",
      "#.###.###.#",
      "#.....#...#",
      "###.#.#.#.#",
      "#...#...#E#",
      "###########",
    ],
  },
  {
    id: 2,
    time: 90,
    map: [
      "#############",
      "#P....#.....#",
      "###.#.#.###.#",
      "#...#...#...#",
      "#.#####.#.#.#",
      "#K....T...#.#",
      "#.###.###.#.#",
      "#...#.....#.#",
      "###.#.###.#.#",
      "#...K...T..E#",
      "#############",
    ],
  },
  {
    id: 3,
    time: 120,
    map: [
      "###############",
      "#P....#.......#",
      "###.#.#.#####.#",
      "#...#...#...#.#",
      "#.#####.#.#.#.#",
      "#K....T...#...#",
      "###.#####.###.#",
      "#...#...#.....#",
      "#.#.#.#.#####.#",
      "#.#...K...T...#",
      "#.#####.#####.#",
      "#.....#......E#",
      "###############",
    ],
  },
];

export function parseLevelMap(levelIndex: number): ParsedLevel {
  const current = LEVELS[levelIndex];
  let playerStart: Position = { x: 1, y: 1 };
  let totalKeys = 0;

  const grid: CellType[][] = current.map.map((row, y) =>
    row.split("").map((char, x) => {
      if (char === "P") {
        playerStart = { x, y };
        return ".";
      }
      if (char === "K") {
        totalKeys++;
      }
      return char as CellType;
    })
  );

  return {
    grid,
    playerStart,
    totalKeys,
    cols: grid[0]?.length ?? 0,
    time: current.time,
  };
}
