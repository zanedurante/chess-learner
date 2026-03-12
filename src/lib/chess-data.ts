import { Chess } from "chess.js";
import type { GameData, MoveData, PositionChallenge } from "@/types";

let cachedGames: GameData[] | null = null;

export async function loadGames(): Promise<GameData[]> {
  if (cachedGames) return cachedGames;

  const response = await fetch("/data/games.json");
  cachedGames = (await response.json()) as GameData[];
  return cachedGames;
}

export function parsePgnToMoves(pgn: string): MoveData[] {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return [];
  }

  const moves: MoveData[] = [];
  const history = chess.history({ verbose: true });

  // Replay to get FEN at each position
  chess.reset();

  // If the PGN had a FEN header (non-standard start), load it
  const fenMatch = pgn.match(/\[FEN "([^"]+)"\]/);
  if (fenMatch) {
    chess.load(fenMatch[1]);
  }

  for (const move of history) {
    chess.move(move.san);
    moves.push({
      san: move.san,
      fen: chess.fen(),
      moveNumber: Math.ceil(moves.length / 2) + 1,
      color: move.color,
    });
  }

  return moves;
}

export function getRandomPosition(
  games: GameData[]
): PositionChallenge | null {
  if (games.length === 0) return null;

  // Try up to 20 times to find a valid position
  for (let attempt = 0; attempt < 20; attempt++) {
    const gameIndex = Math.floor(Math.random() * games.length);
    const game = games[gameIndex];
    const playerColorChar = game.playerColor === "white" ? "w" : "b";

    // Find moves where it's the player's turn (the move they actually played)
    const playerMoves = game.moves
      .map((m, i) => ({ move: m, index: i }))
      .filter((m) => m.move.color === playerColorChar);

    if (playerMoves.length === 0) continue;

    const randomMove =
      playerMoves[Math.floor(Math.random() * playerMoves.length)];

    // The FEN *before* this move is what we show on the board
    // It's the FEN from the previous move, or the starting position
    const fenBefore =
      randomMove.index === 0
        ? "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        : game.moves[randomMove.index - 1].fen;

    return {
      gameIndex,
      moveIndex: randomMove.index,
      fen: fenBefore,
      correctMove: randomMove.move.san,
      playerColor: game.playerColor,
      moveNumber: randomMove.move.moveNumber,
      gameUrl: game.url,
      opening: game.opening,
    };
  }

  return null;
}

export function getPlayerMovesForGame(game: GameData): number[] {
  const playerColorChar = game.playerColor === "white" ? "w" : "b";
  return game.moves
    .map((m, i) => (m.color === playerColorChar ? i : -1))
    .filter((i) => i !== -1);
}

export function getFenBeforeMove(game: GameData, moveIndex: number): string {
  if (moveIndex === 0) {
    return "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  }
  return game.moves[moveIndex - 1].fen;
}
