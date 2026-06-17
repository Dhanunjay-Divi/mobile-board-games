import {
  Brain,
  Building2,
  Dice5,
  Grid3X3,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { useMemo, useState } from "react";

type GameId = "sudoku" | "ludo" | "snakes" | "business";

const games: Array<{
  id: GameId;
  title: string;
  icon: typeof Grid3X3;
  tone: string;
}> = [
  { id: "sudoku", title: "Sudoku", icon: Grid3X3, tone: "Focus puzzle" },
  { id: "ludo", title: "Ludo", icon: Dice5, tone: "Race home" },
  { id: "snakes", title: "Snakes & Ladders", icon: Trophy, tone: "Quick climb" },
  { id: "business", title: "Business", icon: Building2, tone: "Trade city" },
];

const rollDie = () => Math.floor(Math.random() * 6) + 1;

export function App() {
  const [activeGame, setActiveGame] = useState<GameId>("sudoku");
  const active = games.find((game) => game.id === activeGame) ?? games[0];

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Mobile board games</p>
          <h1>Play Table</h1>
        </div>
        <Brain aria-hidden="true" />
      </section>

      <nav className="game-grid" aria-label="Game list">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <button
              aria-pressed={activeGame === game.id}
              className="game-card"
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              type="button"
            >
              <span className="game-icon">
                <Icon size={24} aria-hidden="true" />
              </span>
              <span>
                <strong>{game.title}</strong>
                <small>{game.tone}</small>
              </span>
            </button>
          );
        })}
      </nav>

      <section className="stage" aria-label={`${active.title} game`}>
        {activeGame === "sudoku" && <SudokuGame />}
        {activeGame === "ludo" && <LudoGame />}
        {activeGame === "snakes" && <SnakesGame />}
        {activeGame === "business" && <BusinessGame />}
      </section>
    </main>
  );
}

const sudokuPuzzle = [
  5, 3, 0, 0, 7, 0, 0, 0, 0,
  6, 0, 0, 1, 9, 5, 0, 0, 0,
  0, 9, 8, 0, 0, 0, 0, 6, 0,
  8, 0, 0, 0, 6, 0, 0, 0, 3,
  4, 0, 0, 8, 0, 3, 0, 0, 1,
  7, 0, 0, 0, 2, 0, 0, 0, 6,
  0, 6, 0, 0, 0, 0, 2, 8, 0,
  0, 0, 0, 4, 1, 9, 0, 0, 5,
  0, 0, 0, 0, 8, 0, 0, 7, 9,
];

const sudokuSolution = [
  5, 3, 4, 6, 7, 8, 9, 1, 2,
  6, 7, 2, 1, 9, 5, 3, 4, 8,
  1, 9, 8, 3, 4, 2, 5, 6, 7,
  8, 5, 9, 7, 6, 1, 4, 2, 3,
  4, 2, 6, 8, 5, 3, 7, 9, 1,
  7, 1, 3, 9, 2, 4, 8, 5, 6,
  9, 6, 1, 5, 3, 7, 2, 8, 4,
  2, 8, 7, 4, 1, 9, 6, 3, 5,
  3, 4, 5, 2, 8, 6, 1, 7, 9,
];

function SudokuGame() {
  const [values, setValues] = useState(sudokuPuzzle);
  const [selected, setSelected] = useState<number>(0);
  const [mistakes, setMistakes] = useState(0);
  const fixed = sudokuPuzzle[selected] !== 0;
  const selectedValue = values[selected];
  const solved = values.every((value, index) => value === sudokuSolution[index]);

  const placeNumber = (value: number) => {
    if (fixed || solved) return;
    setValues((current) => {
      const next = [...current];
      next[selected] = value;
      return next;
    });
    if (value !== 0 && value !== sudokuSolution[selected]) {
      setMistakes((count) => count + 1);
    }
  };

  const hint = () => {
    if (fixed || solved) return;
    setValues((current) => {
      const next = [...current];
      next[selected] = sudokuSolution[selected];
      return next;
    });
  };

  const reset = () => {
    setValues(sudokuPuzzle);
    setSelected(0);
    setMistakes(0);
  };

  return (
    <>
      <GameHeader title="Sudoku" status={solved ? "Solved" : `${mistakes} mistakes`} onReset={reset} />
      <div className="sudoku-board">
        {values.map((value, index) => {
          const row = Math.floor(index / 9);
          const col = index % 9;
          const isPeer =
            row === Math.floor(selected / 9) ||
            col === selected % 9 ||
            (Math.floor(row / 3) === Math.floor(Math.floor(selected / 9) / 3) &&
              Math.floor(col / 3) === Math.floor((selected % 9) / 3));
          const wrong = value !== 0 && value !== sudokuSolution[index];
          return (
            <button
              aria-label={`Sudoku row ${row + 1} column ${col + 1}`}
              className={[
                "sudoku-cell",
                sudokuPuzzle[index] ? "fixed" : "",
                index === selected ? "selected" : "",
                isPeer ? "peer" : "",
                wrong ? "wrong" : "",
                selectedValue !== 0 && value === selectedValue ? "same" : "",
              ].join(" ")}
              key={index}
              onClick={() => setSelected(index)}
              type="button"
            >
              {value || ""}
            </button>
          );
        })}
      </div>
      <div className="number-pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => (
          <button key={value} onClick={() => placeNumber(value)} type="button">
            {value}
          </button>
        ))}
      </div>
      <div className="action-row">
        <button onClick={() => placeNumber(0)} type="button">Clear</button>
        <button onClick={hint} type="button">Hint</button>
      </div>
    </>
  );
}

const ludoTrack = [
  [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8],
  [0, 8], [0, 7], [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4],
  [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0], [8, 1], [8, 2], [8, 3], [8, 4],
  [8, 5], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [14, 7], [14, 8],
  [13, 8], [12, 8], [11, 8], [10, 8], [9, 8], [8, 9], [8, 10], [8, 11], [8, 12],
  [8, 13], [8, 14], [7, 14], [6, 14],
];

const ludoPlayers = [
  { name: "Red", color: "red", start: 0 },
  { name: "Blue", color: "blue", start: 13 },
  { name: "Green", color: "green", start: 26 },
  { name: "Gold", color: "gold", start: 39 },
];

function LudoGame() {
  const [positions, setPositions] = useState([0, 0, 0, 0]);
  const [turn, setTurn] = useState(0);
  const [die, setDie] = useState<number | null>(null);
  const [winner, setWinner] = useState<string | null>(null);

  const move = () => {
    if (winner) return;
    const value = rollDie();
    setDie(value);
    setPositions((current) => {
      const next = [...current];
      next[turn] = Math.min(57, next[turn] + value);
      if (next[turn] >= 57) setWinner(ludoPlayers[turn].name);
      return next;
    });
    setTurn((current) => (value === 6 ? current : (current + 1) % 4));
  };

  const reset = () => {
    setPositions([0, 0, 0, 0]);
    setTurn(0);
    setDie(null);
    setWinner(null);
  };

  return (
    <>
      <GameHeader
        title="Ludo"
        status={winner ? `${winner} wins` : `${ludoPlayers[turn].name} turn`}
        onReset={reset}
      />
      <div className="ludo-board">
        {Array.from({ length: 225 }).map((_, index) => {
          const row = Math.floor(index / 15);
          const col = index % 15;
          const isTrack = ludoTrack.some(([r, c]) => r === row && c === col);
          return <span className={isTrack ? "ludo-cell track" : "ludo-cell"} key={index} />;
        })}
        {positions.map((steps, playerIndex) => {
          const player = ludoPlayers[playerIndex];
          const trackIndex = (player.start + Math.min(steps, 51)) % ludoTrack.length;
          const [row, col] = ludoTrack[trackIndex];
          const homeOffset = Math.max(0, steps - 51);
          return (
            <span
              className={`pawn ${player.color}`}
              key={player.name}
              style={{
                gridColumn: col + 1,
                gridRow: row + 1,
                transform: `translate(${(playerIndex % 2) * 8 - 4}px, ${Math.floor(playerIndex / 2) * 8 - 4 - homeOffset}px)`,
              }}
              title={player.name}
            />
          );
        })}
        <div className="ludo-home">HOME</div>
      </div>
      <DicePanel die={die} onRoll={move} disabled={Boolean(winner)} label="Roll" />
      <div className="score-strip">
        {ludoPlayers.map((player, index) => (
          <span key={player.name}>
            <b>{player.name}</b> {positions[index]}/57
          </span>
        ))}
      </div>
    </>
  );
}

const snakes: Record<number, number> = {
  16: 6,
  47: 26,
  49: 11,
  56: 53,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  98: 78,
};

const ladders: Record<number, number> = {
  1: 38,
  4: 14,
  9: 31,
  21: 42,
  28: 84,
  36: 44,
  51: 67,
  71: 91,
  80: 100,
};

function boardNumber(index: number) {
  const visualRow = Math.floor(index / 10);
  const rowFromBottom = 9 - visualRow;
  const col = index % 10;
  return rowFromBottom % 2 === 0
    ? rowFromBottom * 10 + col + 1
    : rowFromBottom * 10 + (10 - col);
}

function SnakesGame() {
  const [players, setPlayers] = useState([1, 1]);
  const [turn, setTurn] = useState(0);
  const [die, setDie] = useState<number | null>(null);
  const [message, setMessage] = useState("Player 1 turn");

  const move = () => {
    const value = rollDie();
    setDie(value);
    setPlayers((current) => {
      const next = [...current];
      let landing = next[turn] + value;
      if (landing > 100) landing = next[turn];
      const changed = ladders[landing] ?? snakes[landing] ?? landing;
      next[turn] = changed;
      if (changed === 100) {
        setMessage(`Player ${turn + 1} wins`);
      } else if (changed > landing) {
        setMessage(`Player ${turn + 1} climbed to ${changed}`);
      } else if (changed < landing) {
        setMessage(`Player ${turn + 1} slid to ${changed}`);
      } else {
        setMessage(`Player ${turn + 1} moved to ${changed}`);
      }
      return next;
    });
    setTurn((current) => (current + 1) % 2);
  };

  const reset = () => {
    setPlayers([1, 1]);
    setTurn(0);
    setDie(null);
    setMessage("Player 1 turn");
  };

  return (
    <>
      <GameHeader title="Snakes & Ladders" status={message} onReset={reset} />
      <div className="snakes-board">
        {Array.from({ length: 100 }).map((_, index) => {
          const number = boardNumber(index);
          return (
            <span className="snake-square" key={number}>
              <small>{number}</small>
              {ladders[number] && <b className="ladder-mark">L</b>}
              {snakes[number] && <b className="snake-mark">S</b>}
              {players.map((position, playerIndex) =>
                position === number ? (
                  <i className={`token p${playerIndex + 1}`} key={playerIndex} />
                ) : null,
              )}
            </span>
          );
        })}
      </div>
      <DicePanel die={die} onRoll={move} disabled={players.includes(100)} label="Roll" />
    </>
  );
}

const businessTiles = [
  "Start", "Coffee", "Tax", "Metro", "Bakery", "Chance", "Market", "Jail",
  "Books", "Utility", "Studio", "Park", "Free", "Arcade", "Tax", "Harbor",
  "Gallery", "Chance", "Hotel", "Go Jail",
];

const businessPrices = businessTiles.map((_, index) =>
  [0, 2, 5, 7, 12, 14, 16, 18].includes(index) ? 0 : 90 + index * 12,
);

function BusinessGame() {
  const [positions, setPositions] = useState([0, 0]);
  const [cash, setCash] = useState([1500, 1500]);
  const [owners, setOwners] = useState<Array<number | null>>(() =>
    businessTiles.map(() => null),
  );
  const [turn, setTurn] = useState(0);
  const [die, setDie] = useState<number | null>(null);
  const [message, setMessage] = useState("Player 1 turn");
  const [awaitingDecision, setAwaitingDecision] = useState(false);

  const currentTile = positions[turn];
  const price = businessPrices[currentTile];
  const canBuy = price > 0 && owners[currentTile] === null && cash[turn] >= price;

  const finishTurn = () => {
    setAwaitingDecision(false);
    setTurn((current) => (current + 1) % 2);
  };

  const move = () => {
    if (awaitingDecision) return;
    const value = rollDie();
    setDie(value);
    const raw = positions[turn] + value;
    const landing = raw % businessTiles.length;
    const nextPositions = [...positions];
    const nextCash = [...cash];
    nextPositions[turn] = landing;
    if (raw >= businessTiles.length) nextCash[turn] += 200;

    const owner = owners[landing];
    const rent = Math.round(businessPrices[landing] * 0.18);
    let shouldAdvance = true;
    if (owner !== null && owner !== turn && rent > 0) {
      nextCash[turn] -= rent;
      nextCash[owner] += rent;
      setMessage(`Player ${turn + 1} paid ${rent} rent`);
    } else if (businessTiles[landing] === "Tax") {
      nextCash[turn] -= 75;
      setMessage(`Player ${turn + 1} paid tax`);
    } else if (businessTiles[landing] === "Chance") {
      nextCash[turn] += 120;
      setMessage(`Player ${turn + 1} received a bonus`);
    } else if (businessPrices[landing] > 0 && owner === null) {
      setAwaitingDecision(true);
      shouldAdvance = false;
      setMessage(`Player ${turn + 1} can buy ${businessTiles[landing]}`);
    } else {
      setMessage(`Landed on ${businessTiles[landing]}`);
    }

    setPositions(nextPositions);
    setCash(nextCash);
    if (shouldAdvance) {
      setTurn((current) => (current + 1) % 2);
    }
  };

  const buy = () => {
    if (!canBuy) return;
    setOwners((current) => {
      const next = [...current];
      next[currentTile] = turn;
      return next;
    });
    setCash((current) => {
      const next = [...current];
      next[turn] -= price;
      return next;
    });
    setMessage(`Player ${turn + 1} bought ${businessTiles[currentTile]}`);
    finishTurn();
  };

  const reset = () => {
    setPositions([0, 0]);
    setCash([1500, 1500]);
    setOwners(businessTiles.map(() => null));
    setTurn(0);
    setDie(null);
    setMessage("Player 1 turn");
    setAwaitingDecision(false);
  };

  return (
    <>
      <GameHeader title="Business" status={message} onReset={reset} />
      <div className="business-board">
        {businessTiles.map((tile, index) => (
          <span className="business-tile" key={tile + index}>
            <small>{tile}</small>
            {businessPrices[index] > 0 && <em>${businessPrices[index]}</em>}
            {owners[index] !== null && <b className={`owner owner-${owners[index]! + 1}`} />}
            {positions.map((position, playerIndex) =>
              position === index ? (
                <i className={`biz-token p${playerIndex + 1}`} key={playerIndex} />
              ) : null,
            )}
          </span>
        ))}
      </div>
      <DicePanel
        die={die}
        onRoll={move}
        disabled={cash.some((value) => value <= 0) || awaitingDecision}
        label="Roll"
      />
      <div className="action-row">
        <button disabled={!canBuy} onClick={buy} type="button">
          Buy
        </button>
        <button disabled={!awaitingDecision} onClick={finishTurn} type="button">
          Pass
        </button>
      </div>
      <div className="score-strip">
        <span><b>Player 1</b> ${cash[0]}</span>
        <span><b>Player 2</b> ${cash[1]}</span>
      </div>
    </>
  );
}

function GameHeader({
  title,
  status,
  onReset,
}: {
  title: string;
  status: string;
  onReset: () => void;
}) {
  return (
    <header className="game-header">
      <div>
        <h2>{title}</h2>
        <p>{status}</p>
      </div>
      <button aria-label={`Reset ${title}`} className="icon-button" onClick={onReset} type="button">
        <RotateCcw size={18} aria-hidden="true" />
      </button>
    </header>
  );
}

function DicePanel({
  die,
  onRoll,
  disabled,
  label,
}: {
  die: number | null;
  onRoll: () => void;
  disabled: boolean;
  label: string;
}) {
  const pipCount = useMemo(() => Array.from({ length: die ?? 1 }), [die]);
  return (
    <div className="dice-panel">
      <div className="die" aria-label={die ? `Dice rolled ${die}` : "Dice ready"}>
        {die ? pipCount.map((_, index) => <span key={index} />) : <Dice5 size={28} />}
      </div>
      <button disabled={disabled} onClick={onRoll} type="button">
        {label}
      </button>
    </div>
  );
}
