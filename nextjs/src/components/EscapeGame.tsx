"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import {
  LEVELS,
  parseLevelMap,
  type CellType,
  type Position,
} from "@/lib/levels";

type Screen = "start" | "game" | "end";
type EndReason = "level-complete" | "victory" | "game-over";

const INITIAL_HEALTH = 3;

export default function EscapeGame() {
  const [screen, setScreen] = useState<Screen>("start");
  const [levelIndex, setLevelIndex] = useState(0);
  const [grid, setGrid] = useState<CellType[][]>([]);
  const [player, setPlayer] = useState<Position>({ x: 1, y: 1 });
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(INITIAL_HEALTH);
  const [keysCollected, setKeysCollected] = useState(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].time);
  const [paused, setPaused] = useState(false);
  const [endReason, setEndReason] = useState<EndReason>("game-over");
  const [notice, setNotice] = useState<string | null>(null);
  const [levelStartScore, setLevelStartScore] = useState(0);
  const [levelStartHealth, setLevelStartHealth] = useState(INITIAL_HEALTH);

  const loadLevel = useCallback(
    (index: number, currentScore: number, currentHealth: number) => {
      const parsed = parseLevelMap(index);
      setLevelIndex(index);
      setGrid(parsed.grid);
      setPlayer(parsed.playerStart);
      setTotalKeys(parsed.totalKeys);
      setKeysCollected(0);
      setTimeLeft(parsed.time);
      setPaused(false);
      setNotice(null);
      setScore(currentScore);
      setHealth(currentHealth);
      setLevelStartScore(currentScore);
      setLevelStartHealth(currentHealth);
      setScreen("game");
    },
    []
  );

  const finishGame = useCallback(
    (won: boolean, currentLevelIndex: number) => {
      if (won && currentLevelIndex < LEVELS.length - 1) {
        setEndReason("level-complete");
      } else if (won) {
        setEndReason("victory");
      } else {
        setEndReason("game-over");
      }
      setPaused(false);
      setScreen("end");
    },
    []
  );

  const startGame = useCallback(() => {
    loadLevel(0, 0, INITIAL_HEALTH);
  }, [loadLevel]);

  const restartGame = useCallback(() => {
    loadLevel(0, 0, INITIAL_HEALTH);
  }, [loadLevel]);

  const retryLevel = useCallback(() => {
    loadLevel(levelIndex, levelStartScore, levelStartHealth);
  }, [levelIndex, levelStartScore, levelStartHealth, loadLevel]);

  const nextLevel = useCallback(() => {
    if (levelIndex < LEVELS.length - 1) {
      loadLevel(levelIndex + 1, score, health);
    }
  }, [levelIndex, score, health, loadLevel]);

  const togglePause = useCallback(() => {
    if (screen !== "game") return;
    setPaused((prev) => !prev);
  }, [screen]);

  const movePlayer = useCallback(
    (dx: number, dy: number) => {
      if (screen !== "game" || paused || grid.length === 0) return;

      const newX = player.x + dx;
      const newY = player.y + dy;

      if (
        newY < 0 ||
        newY >= grid.length ||
        newX < 0 ||
        newX >= grid[0].length
      ) {
        return;
      }

      const target = grid[newY][newX];
      if (target === "#") return;

      if (target === "K") {
        const nextGrid = grid.map((row, y) =>
          y === newY ? row.map((cell, x) => (x === newX ? "." : cell)) : row
        );
        setGrid(nextGrid);
        setKeysCollected((k) => k + 1);
        setScore((s) => s + 100);
        setPlayer({ x: newX, y: newY });
        setNotice(null);
        return;
      }

      if (target === "T") {
        const nextGrid = grid.map((row, y) =>
          y === newY ? row.map((cell, x) => (x === newX ? "." : cell)) : row
        );
        const nextHealth = health - 1;
        setGrid(nextGrid);
        setHealth(nextHealth);
        setScore((s) => Math.max(0, s - 50));
        setPlayer({ x: newX, y: newY });
        setNotice("Ouch! You hit a trap (-1 health, -50 score).");

        if (nextHealth <= 0) {
          finishGame(false, levelIndex);
        }
        return;
      }

      if (target === "E") {
        const remainingKeys = grid
          .flat()
          .filter((cell) => cell === "K").length;

        if (remainingKeys > 0) {
          setNotice(
            `Collect ${remainingKeys} more key${
              remainingKeys === 1 ? "" : "s"
            } before exiting!`
          );
          return;
        }

        setPlayer({ x: newX, y: newY });
        setScore((s) => s + timeLeft * 10 + 200);
        setNotice(null);
        finishGame(true, levelIndex);
        return;
      }

      setPlayer({ x: newX, y: newY });
      setNotice(null);
    },
    [screen, paused, grid, player, health, timeLeft, levelIndex, finishGame]
  );

  // Countdown timer
  useEffect(() => {
    if (screen !== "game" || paused) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, paused]);

  // Trigger game over when timer reaches zero
  useEffect(() => {
    if (screen === "game" && timeLeft <= 0) {
      finishGame(false, levelIndex);
    }
  }, [screen, timeLeft, levelIndex, finishGame]);

  // Auto-dismiss transient notices
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  // Keyboard controls (case-insensitive WASD + Arrow keys + Escape)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        togglePause();
        return;
      }

      const key = event.key.toLowerCase();
      const directions: Record<string, [number, number]> = {
        arrowup: [0, -1],
        arrowdown: [0, 1],
        arrowleft: [-1, 0],
        arrowright: [1, 0],
        w: [0, -1],
        s: [0, 1],
        a: [-1, 0],
        d: [1, 0],
      };

      const move = directions[key];
      if (move && screen === "game") {
        event.preventDefault();
        movePlayer(move[0], move[1]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [screen, movePlayer, togglePause]);

  const cols = grid[0]?.length ?? 1;
  const mazeStyle = { "--cols": cols } as CSSProperties;

  const endTitle =
    endReason === "level-complete"
      ? "🎉 LEVEL COMPLETED!"
      : endReason === "victory"
      ? "🏆 YOU ESCAPED!"
      : "💀 GAME OVER!";

  const endMessage =
    endReason === "level-complete"
      ? `Great job! Your score: ${score}`
      : endReason === "victory"
      ? `Congratulations! Final score: ${score}`
      : `Your final score: ${score}. Try again!`;

  return (
    <main className="game-container">
      <header>
        <h1>🗝️ ESCAPE THE MAZE</h1>
        <p>Collect keys, avoid traps and find the exit!</p>
      </header>

      {screen === "start" && (
        <section id="start-screen" className="screen">
          <h2>Ready for the Challenge?</h2>
          <p>Use Arrow keys, WASD, or the on-screen buttons to escape!</p>
          <button type="button" onClick={startGame}>
            START GAME
          </button>
        </section>
      )}

      {screen === "game" && (
        <section id="game-screen">
          <div className="stats" aria-live="polite">
            <div>
              🏆 Score: <span id="score">{score}</span>
            </div>
            <div>
              ❤️ Health: <span id="health">{health}</span>
            </div>
            <div>
              ⏱️ Time: <span id="timer">{timeLeft}</span>
            </div>
            <div>
              🗝️ Keys:{" "}
              <span id="keys">
                {keysCollected}/{totalKeys}
              </span>
            </div>
            <div>
              🌟 Level: <span id="level">{levelIndex + 1}</span>
            </div>
          </div>

          <div className="notice-slot" role="status" aria-live="assertive">
            {notice && <p className="notice">{notice}</p>}
          </div>

          <div className="maze-wrapper">
            <div
              id="maze"
              style={mazeStyle}
              role="grid"
              aria-label={`Level ${levelIndex + 1} maze`}
            >
              {grid.map((row, y) =>
                row.map((cell, x) => {
                  const isPlayer = player.x === x && player.y === y;
                  let className = "cell floor";
                  let symbol = "";

                  if (isPlayer) {
                    className = "cell player";
                    symbol = "🧑";
                  } else if (cell === "#") {
                    className = "cell wall";
                    symbol = "🧱";
                  } else if (cell === "K") {
                    className = "cell key";
                    symbol = "🗝️";
                  } else if (cell === "T") {
                    className = "cell trap";
                    symbol = "🔥";
                  } else if (cell === "E") {
                    className = "cell exit";
                    symbol = "🚪";
                  }

                  return (
                    <div key={`${y}-${x}`} className={className}>
                      {symbol}
                    </div>
                  );
                })
              )}
            </div>

            {paused && (
              <div className="pause-overlay" role="dialog" aria-label="Game paused">
                <p>⏸️ PAUSED</p>
                <button type="button" onClick={togglePause}>
                  RESUME
                </button>
              </div>
            )}
          </div>

          <div className="controls" aria-label="Directional controls">
            <button
              type="button"
              aria-label="Move up"
              onClick={() => movePlayer(0, -1)}
            >
              ⬆️
            </button>
            <div>
              <button
                type="button"
                aria-label="Move left"
                onClick={() => movePlayer(-1, 0)}
              >
                ⬅️
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => movePlayer(0, 1)}
              >
                ⬇️
              </button>
              <button
                type="button"
                aria-label="Move right"
                onClick={() => movePlayer(1, 0)}
              >
                ➡️
              </button>
            </div>
          </div>

          <div className="actions">
            <button type="button" id="pause-btn" onClick={togglePause}>
              {paused ? "RESUME" : "PAUSE"}
            </button>
            <button type="button" onClick={retryLevel}>
              RETRY LEVEL
            </button>
            <button type="button" onClick={restartGame}>
              RESTART
            </button>
          </div>
        </section>
      )}

      {screen === "end" && (
        <section id="end-screen" className="screen">
          <h2 id="end-title">{endTitle}</h2>
          <p id="end-message">{endMessage}</p>
          {endReason === "level-complete" && (
            <button type="button" id="next-btn" onClick={nextLevel}>
              NEXT LEVEL
            </button>
          )}
          {endReason === "game-over" && (
            <button type="button" onClick={retryLevel}>
              RETRY LEVEL
            </button>
          )}
          <button type="button" onClick={restartGame}>
            PLAY AGAIN
          </button>
        </section>
      )}
    </main>
  );
}
