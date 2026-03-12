"use client";

import { useEffect, useState, useCallback } from "react";
import ChessBoard, { MoveResultOverlay } from "@/components/ChessBoard";
import { loadGames, getPlayerMovesForGame, getFenBeforeMove } from "@/lib/chess-data";
import type { GameData, GuessResult } from "@/types";

type GamePhase = "select" | "playing" | "summary";

export default function FullGamePage() {
  const [games, setGames] = useState<GameData[] | null>(null);
  const [gameIndex, setGameIndex] = useState<number>(0);
  const [phase, setPhase] = useState<GamePhase>("select");

  // Playing state
  const [currentMoveIdx, setCurrentMoveIdx] = useState(0);
  const [displayFen, setDisplayFen] = useState("");
  const [result, setResult] = useState<GuessResult>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [missed, setMissed] = useState<{ moveIndex: number; played: string; correct: string }[]>([]);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);

  useEffect(() => {
    loadGames().then(setGames);
  }, []);

  const game = games?.[gameIndex] ?? null;
  const playerMoveIndices = game ? getPlayerMovesForGame(game) : [];

  const startGame = useCallback(
    (idx: number) => {
      setGameIndex(idx);
      setPhase("playing");
      setCurrentMoveIdx(0);
      setScore({ correct: 0, total: 0 });
      setMissed([]);
      setResult(null);
      setWaitingForOpponent(false);

      if (games) {
        const g = games[idx];
        const playerMoves = getPlayerMovesForGame(g);
        if (playerMoves.length > 0) {
          // Show position before the first player move
          setDisplayFen(getFenBeforeMove(g, playerMoves[0]));
        }
      }
    },
    [games]
  );

  const advanceToNextPlayerMove = useCallback(() => {
    if (!game) return;
    const nextIdx = currentMoveIdx + 1;

    if (nextIdx >= playerMoveIndices.length) {
      setPhase("summary");
      return;
    }

    setCurrentMoveIdx(nextIdx);
    setResult(null);

    // Animate opponent moves leading up to next player move
    const targetMoveIndex = playerMoveIndices[nextIdx];
    const prevMoveIndex = playerMoveIndices[currentMoveIdx];

    // Show opponent moves with a small delay
    const opponentMoves: number[] = [];
    for (let i = prevMoveIndex + 1; i < targetMoveIndex; i++) {
      opponentMoves.push(i);
    }

    if (opponentMoves.length > 0) {
      setWaitingForOpponent(true);
      let step = 0;
      const interval = setInterval(() => {
        if (step < opponentMoves.length) {
          setDisplayFen(game.moves[opponentMoves[step]].fen);
          step++;
        } else {
          clearInterval(interval);
          setDisplayFen(getFenBeforeMove(game, targetMoveIndex));
          setWaitingForOpponent(false);
        }
      }, 500);
    } else {
      setDisplayFen(getFenBeforeMove(game, targetMoveIndex));
    }
  }, [game, currentMoveIdx, playerMoveIndices]);

  function handleMove(san: string) {
    if (!game || result || waitingForOpponent) return;

    const moveIndex = playerMoveIndices[currentMoveIdx];
    const correctMove = game.moves[moveIndex].san;
    const isCorrect = san === correctMove;

    setResult(isCorrect ? "correct" : "incorrect");
    setScore((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));

    if (!isCorrect) {
      setMissed((m) => [...m, { moveIndex, played: san, correct: correctMove }]);
    }

    // Auto-advance after a short delay
    setTimeout(() => {
      // Show the correct position after the move
      setDisplayFen(game.moves[moveIndex].fen);
      setTimeout(() => advanceToNextPlayerMove(), 400);
    }, 800);
  }

  if (!games) {
    return <p className="text-gray-400">Loading games...</p>;
  }

  if (phase === "select") {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Full Game Mode</h1>
        <p className="text-gray-400">Select a game to play through:</p>

        <div className="space-y-2">
          <button
            onClick={() => startGame(Math.floor(Math.random() * games.length))}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition font-medium w-full"
          >
            Random Game
          </button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {games.map((g, i) => (
            <button
              key={i}
              onClick={() => startGame(i)}
              className="w-full text-left bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg p-3 transition"
            >
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm text-gray-400">
                    {g.playerColor === "white" ? "W" : "B"}
                  </span>{" "}
                  vs {g.opponentName} ({g.opponentRating})
                </div>
                <div className="text-sm text-gray-400">
                  {g.result} &middot; {g.timeClass} &middot; {g.date}
                </div>
              </div>
              {g.opening && (
                <p className="text-xs text-gray-500 mt-1">{g.opening}</p>
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === "summary" && game) {
    const accuracy =
      score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Game Complete</h1>

        <div className="bg-gray-800 rounded-lg p-6 space-y-3">
          <p className="text-xl font-mono">
            {score.correct}/{score.total} correct ({accuracy}%)
          </p>
          <p className="text-gray-400">
            vs {game.opponentName} ({game.opponentRating}) &middot;{" "}
            {game.result}
          </p>
        </div>

        {missed.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Missed Moves</h2>
            <div className="space-y-2">
              {missed.map((m, i) => (
                <div
                  key={i}
                  className="bg-gray-800 rounded p-3 flex justify-between"
                >
                  <span>
                    Move {game.moves[m.moveIndex].moveNumber}: you played{" "}
                    <span className="text-red-400">{m.played}</span>
                  </span>
                  <span>
                    Correct:{" "}
                    <span className="text-green-400">{m.correct}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={() => setPhase("select")}
            className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition"
          >
            Back to Games
          </button>
          <button
            onClick={() => startGame(Math.floor(Math.random() * games.length))}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
          >
            Random Game
          </button>
        </div>
      </div>
    );
  }

  if (!game) return null;

  const currentPlayerMoveIndex = playerMoveIndices[currentMoveIdx];
  const moveNumber = game.moves[currentPlayerMoveIndex]?.moveNumber ?? 0;
  const accuracy =
    score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Full Game</h1>
        <div className="text-right">
          <div className="font-mono">
            {score.correct}/{score.total}{" "}
            <span className="text-gray-400">({accuracy}%)</span>
          </div>
          <div className="text-sm text-gray-400">
            vs {game.opponentName} ({game.opponentRating})
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div>
          <ChessBoard
            fen={displayFen}
            orientation={game.playerColor}
            onMove={handleMove}
            disabled={result !== null || waitingForOpponent}
          />
        </div>

        <div className="space-y-4 flex-1">
          <div className="bg-gray-800 rounded-lg p-4 space-y-2">
            <p className="text-sm text-gray-400">
              Move {moveNumber} &middot;{" "}
              {game.playerColor === "white" ? "White" : "Black"} to play
            </p>
            <p className="text-sm text-gray-400">
              Position {currentMoveIdx + 1} of {playerMoveIndices.length}
            </p>
            {game.opening && (
              <p className="text-sm text-gray-500">{game.opening}</p>
            )}
          </div>

          {waitingForOpponent && (
            <p className="text-gray-400 animate-pulse">Opponent moving...</p>
          )}

          {result && <MoveResultOverlay result={result} />}
          {result === "incorrect" && (
            <p className="text-gray-300">
              Correct:{" "}
              <span className="text-green-400 font-bold">
                {game.moves[currentPlayerMoveIndex].san}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
