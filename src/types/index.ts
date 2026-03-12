export interface GameData {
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
  moves: MoveData[];
}

export interface MoveData {
  san: string;
  fen: string;
  moveNumber: number;
  color: "w" | "b";
}

export interface PositionChallenge {
  gameIndex: number;
  moveIndex: number;
  fen: string;
  correctMove: string;
  playerColor: "white" | "black";
  moveNumber: number;
  gameUrl: string;
  opening?: string;
}

export type GuessResult = "correct" | "incorrect" | null;
