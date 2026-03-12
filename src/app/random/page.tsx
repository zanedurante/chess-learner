"use client";

import { useEffect, useState, useCallback } from "react";
import ChessBoard, { MoveResultOverlay } from "@/components/ChessBoard";
import { loadGames, getRandomPosition } from "@/lib/chess-data";
import type { GameData, PositionChallenge, GuessResult } from "@/types";

export default function RandomPositionPage() {
  const [games, setGames] = useState<GameData[] | null>(null);
  const [challenge, setChallenge] = useState<PositionChallenge | null>(null);
  const [result, setResult] = useState<GuessResult>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    loadGames().then((g) => {
      setGames(g);
      const pos = getRandomPosition(g);
      setChallenge(pos);
    });
  }, []);

  const nextPosition = useCallback(() => {
    if (!games) return;
    setChallenge(getRandomPosition(games));
    setResult(null);
    setShowAnswer(false);
  }, [games]);

  function handleMove(san: string) {
    if (!challenge || result) return;

    const isCorrect = san === challenge.correctMove;
    setResult(isCorrect ? "correct" : "incorrect");
    setScore((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));
    if (!isCorrect) {
      setShowAnswer(true);
    }
  }

  if (!games) {
    return <p className="text-gray-400">Loading games...</p>;
  }

  if (!challenge) {
    return <p className="text-gray-400">No positions available.</p>;
  }

  const accuracy =
    score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Random Position</h1>
        <div className="text-right">
          <div className="text-lg font-mono">
            {score.correct}/{score.total}{" "}
            <span className="text-gray-400">({accuracy}%)</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div>
          <ChessBoard
            fen={challenge.fen}
            orientation={challenge.playerColor}
            onMove={handleMove}
            disabled={result !== null}
          />
        </div>

        <div className="space-y-4 flex-1">
          <div className="bg-gray-800 rounded-lg p-4 space-y-2">
            <p className="text-sm text-gray-400">
              Move {challenge.moveNumber} &middot;{" "}
              {challenge.playerColor === "white" ? "White" : "Black"} to play
            </p>
            {challenge.opening && (
              <p className="text-sm text-gray-400">
                Opening: {challenge.opening}
              </p>
            )}
          </div>

          {result && (
            <div className="space-y-3">
              <MoveResultOverlay result={result} />
              {showAnswer && (
                <p className="text-gray-300">
                  Correct move:{" "}
                  <span className="font-bold text-green-400">
                    {challenge.correctMove}
                  </span>
                </p>
              )}
              <button
                onClick={nextPosition}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition font-medium"
              >
                Next Position
              </button>
            </div>
          )}

          {!result && (
            <p className="text-gray-500 text-sm">
              Make a move on the board to guess
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
