"use client";

import { useEffect, useState } from "react";
import type { GameData } from "@/types";
import { loadGames } from "@/lib/chess-data";

export default function HomePage() {
  const [games, setGames] = useState<GameData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGames()
      .then(setGames)
      .catch(() => setError("Failed to load game data. Run the fetch script first."));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Chess Learner</h1>
        <p className="text-gray-400">
          Practice predicting GM Aman Hambleton&apos;s moves from his{" "}
          <strong>redwinereduction</strong> Philidor Defense speedrun on
          chess.com.
        </p>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded p-4">
          <p>{error}</p>
          <p className="text-sm text-gray-400 mt-2">
            Run: <code className="bg-gray-800 px-1 rounded">npx tsx scripts/fetch-games.ts</code>
          </p>
        </div>
      )}

      {games && (
        <div className="bg-gray-800 rounded-lg p-6 space-y-3">
          <h2 className="text-lg font-semibold">Data Loaded</h2>
          <p>
            <strong>{games.length}</strong> games available
          </p>
          <p className="text-gray-400 text-sm">
            Total positions to practice:{" "}
            {games.reduce((sum, g) => {
              const color = g.playerColor === "white" ? "w" : "b";
              return sum + g.moves.filter((m) => m.color === color).length;
            }, 0)}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <a
          href="/random"
          className="block bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-blue-500 rounded-lg p-6 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Random Position</h2>
          <p className="text-gray-400">
            Jump to a random position and try to predict the move. Great for
            quick practice.
          </p>
        </a>
        <a
          href="/game"
          className="block bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-blue-500 rounded-lg p-6 transition"
        >
          <h2 className="text-xl font-semibold mb-2">Full Game</h2>
          <p className="text-gray-400">
            Play through an entire game, predicting every move. See your
            accuracy at the end.
          </p>
        </a>
      </div>
    </div>
  );
}
