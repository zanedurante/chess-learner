# Chess Learner - Implementation Plan

## Goal
Build a web app where you practice predicting GM Aman Hambleton's moves from his "redwinereduction" Philidor Defense speedrun account on chess.com.

## Architecture
- **Framework**: Next.js (React) with TypeScript
- **Chess Board**: `react-chessboard` (most popular, actively maintained, drag & drop)
- **Chess Logic**: `chess.js` (PGN parsing, move validation, FEN generation)
- **Data Source**: chess.com Published-Data API (free, no auth required)
- **Styling**: Tailwind CSS

## Chess.com API Details
The API is free, read-only, no authentication needed (just needs a User-Agent header).

Key endpoints:
- `GET /pub/player/{username}/games/archives` → list of monthly archive URLs
- `GET /pub/player/{username}/games/{YYYY}/{MM}` → JSON with all games for a month (includes PGN, time control, result, etc.)
- `GET /pub/player/{username}/games/{YYYY}/{MM}/pgn` → raw PGN file download

Each game object in the JSON response includes:
- `pgn` field with full PGN text
- `white`/`black` objects with username, rating, result
- `time_class` (bullet/blitz/rapid)
- `time_control`, `rules`, `rated`, `url`

## Implementation Plan (3 Phases)

### Phase 1: Data Fetching & Storage
1. Set up Next.js project with TypeScript + Tailwind
2. Build a data-fetching script that:
   - Hits `/pub/player/redwinereduction/games/archives` to get all available months
   - Fetches each monthly archive JSON
   - Filters for games where redwinereduction played (both white and black)
   - Optionally filters for Philidor Defense games (ECO code or opening name in PGN headers)
   - Saves games as JSON to `public/data/games.json`
3. Parse PGN into structured data: moves array, headers, FEN positions per move

### Phase 2: Random Position Mode (Easier — build first)
1. Render a chessboard using `react-chessboard`
2. Pick a random game, pick a random position from that game (where it's redwinereduction's turn)
3. Show the board from redwinereduction's perspective
4. User clicks/drags a piece to guess the move
5. Show feedback: correct (green highlight) or incorrect (show the actual move in red, then the correct one in green)
6. Track score: correct/total
7. "Next" button to get another random position

### Phase 3: Full Game Mode
1. Select a game (random or from a list)
2. Play through from move 1, predicting every redwinereduction move
3. Opponent moves auto-play with a brief animation
4. On redwinereduction's turn, user must predict the move
5. Show running score for the game (correct/total moves)
6. After the game, show summary (accuracy %, which moves were missed)
7. Option to review missed moves

## Key Technical Decisions
- **Pre-fetch data at build time** rather than calling chess.com API from the browser (avoids CORS issues and rate limits)
- **chess.js** handles all move validation — when user makes a move, we compare the SAN to the actual game move
- **react-chessboard** uses FEN strings for position — chess.js gives us FEN at every position in the game
- Store processed game data as JSON so the app works fully client-side after build

## File Structure (Planned)
```
chess-learner/
├── scripts/
│   └── fetch-games.ts          # Data fetching script
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Home/landing
│   │   ├── random/
│   │   │   └── page.tsx        # Random position mode
│   │   └── game/
│   │       └── page.tsx        # Full game mode
│   ├── components/
│   │   ├── ChessBoard.tsx      # Wrapper around react-chessboard
│   │   ├── MoveHistory.tsx     # Show moves played so far
│   │   ├── ScoreDisplay.tsx    # Correct/total tracker
│   │   └── GameSelector.tsx    # Pick a game for full game mode
│   ├── lib/
│   │   ├── chess-data.ts       # Load & parse game data
│   │   └── game-logic.ts       # Move comparison, scoring
│   └── types/
│       └── index.ts            # TypeScript types
├── public/
│   └── data/
│       └── games.json          # Pre-fetched game data
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```
