"use client";

import { useState, useMemo } from "react";
import { Chessboard } from "react-chessboard";
import { Chess } from "chess.js";
import type { Square } from "chess.js";
import type { GuessResult } from "@/types";

interface ChessBoardProps {
  fen: string;
  orientation: "white" | "black";
  onMove: (san: string) => void;
  disabled?: boolean;
}

export default function ChessBoardComponent({
  fen,
  orientation,
  onMove,
  disabled = false,
}: ChessBoardProps) {
  const [moveFrom, setMoveFrom] = useState<string | null>(null);

  const chess = useMemo(() => {
    const c = new Chess();
    c.load(fen);
    return c;
  }, [fen]);

  function onDrop({
    sourceSquare,
    targetSquare,
  }: {
    piece: { pieceType: string; position: string; isSparePiece: boolean };
    sourceSquare: string;
    targetSquare: string | null;
  }): boolean {
    if (disabled || !targetSquare) return false;

    try {
      const move = chess.move({
        from: sourceSquare as Square,
        to: targetSquare as Square,
        promotion: "q",
      });
      if (move) {
        onMove(move.san);
        return true;
      }
    } catch {
      // Invalid move
    }
    return false;
  }

  function onSquareClick({ square }: { piece: unknown; square: string }) {
    if (disabled) return;

    if (moveFrom) {
      try {
        const move = chess.move({
          from: moveFrom as Square,
          to: square as Square,
          promotion: "q",
        });
        if (move) {
          onMove(move.san);
          setMoveFrom(null);
          return;
        }
      } catch {
        // Invalid move
      }
      setMoveFrom(null);
    }

    const piece = chess.get(square as Square);
    if (piece && piece.color === chess.turn()) {
      setMoveFrom(square);
    }
  }

  const squareStyles: Record<string, React.CSSProperties> = {};

  if (moveFrom) {
    squareStyles[moveFrom] = {
      backgroundColor: "rgba(255, 255, 0, 0.4)",
    };
    const moves = chess.moves({ square: moveFrom as Square, verbose: true });
    for (const move of moves) {
      squareStyles[move.to] = {
        background:
          chess.get(move.to as Square) != null
            ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
            : "radial-gradient(circle, rgba(0,0,0,.2) 25%, transparent 25%)",
      };
    }
  }

  return (
    <div className="w-full max-w-[560px]">
      <Chessboard
        options={{
          position: fen,
          boardOrientation: orientation,
          boardStyle: { borderRadius: "4px" },
          darkSquareStyle: { backgroundColor: "#779952" },
          lightSquareStyle: { backgroundColor: "#edeed1" },
          squareStyles,
          animationDurationInMs: 200,
          onPieceDrop: onDrop,
          onSquareClick,
        }}
      />
    </div>
  );
}

export function MoveResultOverlay({ result }: { result: GuessResult }) {
  if (!result) return null;

  return (
    <div
      className={`inline-block px-4 py-2 rounded-lg font-bold text-lg ${
        result === "correct"
          ? "bg-green-600/80 text-white"
          : "bg-red-600/80 text-white"
      }`}
    >
      {result === "correct" ? "Correct!" : "Incorrect"}
    </div>
  );
}
