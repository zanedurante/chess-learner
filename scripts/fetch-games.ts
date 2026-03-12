/**
 * Fetch all games for "redwinereduction" from chess.com API
 * and save as processed JSON for the web app.
 *
 * Usage: npx tsx scripts/fetch-games.ts
 */

import { Chess } from "chess.js";
import * as fs from "fs";
import * as path from "path";

const USERNAME = "redwinereduction";
const API_BASE = "https://api.chess.com/pub";
const OUTPUT_PATH = path.join(process.cwd(), "public", "data", "games.json");
const HEADERS = {
  "User-Agent": "chess-learner-app (github.com/zanedurante/chess-learner)",
};

interface ChessComGame {
  url: string;
  pgn: string;
  time_control: string;
  time_class: string;
  rated: boolean;
  white: { username: string; rating: number; result: string };
  black: { username: string; rating: number; result: string };
}

interface ProcessedGame {
  url: string;
  pgn: string;
  timeControl: string;
  timeClass: string;
  rated: boolean;
  playerColor: "white" | "black";
  playerRating: number;
  opponentName: string;
  opponentRating: number;
  result: string;
  date: string;
  opening?: string;
  eco?: string;
  moves: { san: string; fen: string; moveNumber: number; color: "w" | "b" }[];
}

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function parsePgn(
  pgn: string
): { san: string; fen: string; moveNumber: number; color: "w" | "b" }[] {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return [];
  }

  const history = chess.history({ verbose: true });
  chess.reset();

  // Handle FEN header for non-standard starts
  const fenMatch = pgn.match(/\[FEN "([^"]+)"\]/);
  if (fenMatch) {
    chess.load(fenMatch[1]);
  }

  const moves: { san: string; fen: string; moveNumber: number; color: "w" | "b" }[] = [];
  for (const move of history) {
    chess.move(move.san);
    moves.push({
      san: move.san,
      fen: chess.fen(),
      moveNumber: Math.ceil((moves.length + 1) / 2),
      color: move.color,
    });
  }

  return moves;
}

function extractPgnHeader(pgn: string, key: string): string | undefined {
  const match = pgn.match(new RegExp(`\\[${key} "([^"]+)"\\]`));
  return match?.[1];
}

function processGame(game: ChessComGame): ProcessedGame | null {
  const isWhite =
    game.white.username.toLowerCase() === USERNAME.toLowerCase();
  const isBlack =
    game.black.username.toLowerCase() === USERNAME.toLowerCase();

  if (!isWhite && !isBlack) return null;

  const playerColor = isWhite ? "white" : "black";
  const player = isWhite ? game.white : game.black;
  const opponent = isWhite ? game.black : game.white;

  const moves = parsePgn(game.pgn);
  if (moves.length === 0) return null;

  const opening = extractPgnHeader(game.pgn, "ECOUrl")?.split("/").pop()?.replace(/-/g, " ");
  const eco = extractPgnHeader(game.pgn, "ECO");
  const date = extractPgnHeader(game.pgn, "Date") ?? "";

  return {
    url: game.url,
    pgn: game.pgn,
    timeControl: game.time_control,
    timeClass: game.time_class,
    rated: game.rated,
    playerColor: playerColor as "white" | "black",
    playerRating: player.rating,
    opponentName: opponent.username,
    opponentRating: opponent.rating,
    result: player.result,
    date,
    opening,
    eco,
    moves,
  };
}

async function main() {
  console.log(`Fetching game archives for ${USERNAME}...`);

  const archivesData = (await fetchJson(
    `${API_BASE}/player/${USERNAME}/games/archives`
  )) as { archives: string[] };

  const archiveUrls = archivesData.archives;
  console.log(`Found ${archiveUrls.length} monthly archives`);

  const allGames: ProcessedGame[] = [];

  for (const url of archiveUrls) {
    console.log(`Fetching ${url}...`);
    try {
      const monthData = (await fetchJson(url)) as { games: ChessComGame[] };
      for (const game of monthData.games) {
        const processed = processGame(game);
        if (processed) {
          allGames.push(processed);
        }
      }
      console.log(
        `  -> ${monthData.games.length} games, ${allGames.length} total processed`
      );
    } catch (err) {
      console.error(`  -> Error: ${err}`);
    }
    // Be nice to the API
    await sleep(500);
  }

  // Sort by date
  allGames.sort((a, b) => a.date.localeCompare(b.date));

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(allGames, null, 2));

  console.log(`\nDone! ${allGames.length} games saved to ${OUTPUT_PATH}`);

  // Stats
  const totalPositions = allGames.reduce((sum, g) => {
    const color = g.playerColor === "white" ? "w" : "b";
    return sum + g.moves.filter((m) => m.color === color).length;
  }, 0);
  console.log(`Total practice positions: ${totalPositions}`);
}

main().catch(console.error);
