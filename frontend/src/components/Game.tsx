import { shapes } from "../symbols";
import { useEffect, useState } from "react";
import { Brand } from "./Brand";
import type { GameState, Participation } from "../types";
export function Join({
  join,
  busy,
  navigate,
}: {
  join: (pin: string, name: string) => Promise<void>;
  busy: boolean;
  navigate: (p: string) => void;
}) {
  const initial =
    new URLSearchParams(window.location.hash.split("?")[1] || "").get("pin") ||
    "";
  const [pin, setPin] = useState(initial),
    [name, setName] = useState("");
  return (
    <main className="join-page">
      <div className="join-decoration deco-one">▲</div>
      <div className="join-decoration deco-two">●</div>
      <div className="join-decoration deco-three">◆</div>
      <div className="join-content">
        <Brand light />
        <h1>Είσαι μέσα;</h1>
        <p>Το παιχνίδι ξεκινά με ένα PIN.</p>
        <form
          className="join-card"
          onSubmit={(e) => {
            e.preventDefault();
            void join(pin, name);
          }}
        >
          <label>
            PIN παιχνιδιού
            <input
              autoFocus
              inputMode="numeric"
              autoComplete="off"
              placeholder="π.χ. 123456"
              maxLength={6}
              pattern="[0-9]{6}"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <label>
            Το όνομά σου
            <input
              placeholder="Πώς να σε φωνάζουμε;"
              maxLength={24}
              autoComplete="nickname"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button
            className="button button-dark full-width"
            disabled={busy || pin.length !== 6 || !name.trim()}
          >
            {busy ? "Συνδέεσαι…" : "Πάμε να παίξουμε! →"}
          </button>
        </form>
        <button className="join-back" onClick={() => navigate("/discover")}>
          Είσαι ο host; Διάλεξε ένα quiz →
        </button>
      </div>
    </main>
  );
}
export function GameView({
  state,
  participation,
  invoke,
  busy,
  status,
  leave,
}: {
  state: GameState;
  participation: Participation;
  invoke: (method: string, ...args: unknown[]) => Promise<void>;
  busy: boolean;
  status: string;
  leave: () => void;
}) {
  const isHost = participation.role === "host";
  const [now, setNow] = useState(() => state.serverTime),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState("");
  useEffect(() => {
    const received = Date.now();
    const timer = setInterval(
      () => setNow(state.serverTime + Date.now() - received),
      100,
    );
    return () => clearInterval(timer);
  }, [state.serverTime]);
  const seconds = state.deadline
    ? Math.max(0, Math.ceil((state.deadline - now) / 1000))
    : 0;
  const remaining =
    state.deadline && state.timeLimit
      ? Math.max(
          0,
          Math.min(100, (state.deadline - now) / (state.timeLimit * 10)),
        )
      : 0;
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/#/join?pin=${state.pin}`,
      );
      setCopied(true);
      setCopyError("");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError("Αντέγραψε το PIN που εμφανίζεται στην οθόνη.");
    }
  }
  const leaderboard = state.leaderboard || [];
  const winner = leaderboard[0];
  function hostAction(method: string) {
    void invoke(method, state.pin, participation.token);
  }
  return (
    <main className={`game-page phase-${state.phase}`}>
      <div className="game-topbar">
        <Brand light />
        <span className="game-title">{state.title}</span>
        <div>
          <span className="live-badge">
            <i />
            {status === "connected"
              ? "LIVE"
              : status === "reconnecting"
                ? "ΕΠΑΝΑΣΥΝΔΕΣΗ"
                : "ΕΚΤΟΣ ΣΥΝΔΕΣΗΣ"}
          </span>
          {isHost &&
            (state.phase === "question" || state.phase === "results") && (
              <button
                className="game-exit"
                disabled={busy || status !== "connected"}
                onClick={() => {
                  if (
                    window.confirm(
                      "Να ολοκληρωθεί τώρα το παιχνίδι και να αποθηκευτούν τα αποτελέσματα;",
                    )
                  )
                    hostAction("Finish");
                }}
              >
                Ολοκλήρωση
              </button>
            )}
          <button
            className="game-exit"
            onClick={() => {
              if (
                state.phase === "finished" ||
                window.confirm(
                  isHost
                    ? "Θέλεις να φύγεις ως host; Οι παίκτες δεν θα μπορούν να προχωρήσουν στον επόμενο γύρο."
                    : "Θέλεις να βγεις; Το παιχνίδι θα συνεχιστεί για τους υπόλοιπους.",
                )
              )
                leave();
            }}
          >
            Έξοδος →
          </button>
        </div>
      </div>
      {state.phase === "lobby" ? (
        <div className="lobby-body">
          <span className="eyebrow">Η ΠΑΡΕΑ ΜΑΖΕΥΕΤΑΙ</span>
          <h1>
            {isHost
              ? "Έτοιμοι για παιχνίδι;"
              : `Καλώς ήρθες, ${state.me?.name}!`}
          </h1>
          <p>
            {isHost
              ? "Άνοιξε το Quizjoy σε δεύτερο tab ή μοιράσου τον σύνδεσμο συμμετοχής."
              : "Είσαι μέσα! Ο host θα ξεκινήσει σε λίγο."}
          </p>
          <div className="pin-board">
            <span>PIN παιχνιδιού</span>
            <strong>{state.pin}</strong>
            <button
              className="button button-outline"
              onClick={() => void copy()}
            >
              {copied ? "✓ Αντιγράφηκε" : "Αντιγραφή συνδέσμου →"}
            </button>
            {copyError && <small>{copyError}</small>}
          </div>
          <div className="lobby-roster-heading">
            <span>☺ {state.connectedCount} συνδεδεμένοι παίκτες</span>
            {isHost && (
              <button
                className="button button-lime"
                disabled={
                  busy || status !== "connected" || state.connectedCount === 0
                }
                onClick={() => hostAction("Start")}
              >
                Ξεκίνα το παιχνίδι ▶
              </button>
            )}
          </div>
          <div className="lobby-roster">
            {state.players.map((p, i) => (
              <div
                className={`player-chip ${!p.connected ? "offline" : ""}`}
                key={p.name}
              >
                <span>{["😎", "🦊", "🚀", "🌟", "🐼", "⚡"][i % 6]}</span>
                {p.name}
                {!p.connected && <small>Εκτός σύνδεσης</small>}
              </div>
            ))}
          </div>
          {!state.playerCount && (
            <div className="lobby-wait">
              <span className="pulse-dots">
                <i />
                <i />
                <i />
              </span>
              <p>Περιμένουμε τον πρώτο παίκτη. Μοιράσου το PIN!</p>
            </div>
          )}
          <p className="lobby-info">
            {state.questionCount} ερωτήσεις · έως 1.000 πόντοι ανά σωστή
            απάντηση
          </p>
        </div>
      ) : state.phase === "finished" ? (
        <div className="podium-body">
          <span className="eyebrow">ΚΑΘΕ ΑΠΑΝΤΗΣΗ ΜΕΤΡΑΕΙ</span>
          <h1>
            Μπράβο σε όλους<span>!</span>
          </h1>
          <p>
            {winner
              ? `${winner.name}, σήμερα η κορυφή είναι δική σου.`
              : "Το παιχνίδι ολοκληρώθηκε."}
          </p>
          <div className="podium">
            {[1, 0, 2].map(
              (rank) =>
                leaderboard[rank] && (
                  <div className={`podium-place rank-${rank + 1}`} key={rank}>
                    <div className="podium-avatar">
                      {rank === 0 ? "👑" : rank === 1 ? "🥈" : "🥉"}
                    </div>
                    <strong>{leaderboard[rank].name}</strong>
                    <span>
                      {leaderboard[rank].score.toLocaleString("el-GR")} πόντοι
                    </span>
                    <div className="podium-block">{rank + 1}</div>
                  </div>
                ),
            )}
          </div>
          <section className="final-ranking">
            <h2>Τελική κατάταξη</h2>
            {leaderboard.map((p, i) => (
              <div
                className={`ranking-row ${p.name === state.me?.name ? "is-me" : ""}`}
                key={p.name}
              >
                <span className="rank-number">{i + 1}</span>
                <strong>
                  {p.name}
                  {p.name === state.me?.name ? " (εσύ)" : ""}
                </strong>
                <span>
                  {p.score.toLocaleString("el-GR")} <small>πόντοι</small>
                </span>
              </div>
            ))}
          </section>
          <p className="saved-note">✓ Τα τελικά αποτελέσματα αποθηκεύτηκαν.</p>
          <button className="button button-lime" onClick={leave}>
            Πάμε για άλλο ένα; →
          </button>
        </div>
      ) : (
        <div className="question-body">
          <div className="question-meta">
            <span className="question-counter">
              Ερώτηση {state.questionIndex + 1}
              <span> / {state.questionCount}</span>
            </span>
            <span>
              {state.answers} / {state.playerCount} απαντήσεις
            </span>
            {state.me && (
              <span className="my-score">
                ★ {state.me.score.toLocaleString("el-GR")} πόντοι
              </span>
            )}
          </div>
          <h1 className="live-question">{state.question}</h1>
          {state.phase === "question" ? (
            <>
              <div className="question-center">
                <div
                  className={`timer-circle ${seconds <= 5 ? "timer-urgent" : ""}`}
                  role="timer"
                  aria-label={`${seconds} δευτερόλεπτα απομένουν`}
                >
                  {seconds}
                  <small>δευτερόλεπτα</small>
                </div>
                <div className="question-illustration">
                  <span>✦</span>
                  <strong>
                    {state.me?.answered ? "Το ’χεις!" : "Think. Play."}
                  </strong>
                  <small>
                    {state.me?.answered
                      ? "Η απάντησή σου καταχωρίστηκε."
                      : "Κάθε ιδέα ξεκινά με μια ερώτηση."}
                  </small>
                </div>
                {isHost && (
                  <button
                    className="button button-glass"
                    disabled={busy || status !== "connected"}
                    onClick={() => hostAction("Reveal")}
                  >
                    Εμφάνιση αποτελεσμάτων →
                  </button>
                )}
              </div>
              <div className="timer-bar">
                <span style={{ width: `${remaining}%` }} />
              </div>
              <div className="game-answers">
                {state.options?.map((o, i) => (
                  <button
                    key={`${state.questionIndex}-${i}`}
                    className={`game-answer answer-color-${i} ${state.me?.selected === i ? "answer-selected" : ""}`}
                    disabled={
                      isHost ||
                      busy ||
                      status !== "connected" ||
                      state.me?.answered ||
                      seconds === 0
                    }
                    onClick={() =>
                      void invoke("Answer", state.pin, i, state.questionIndex)
                    }
                  >
                    <span>{shapes[i]}</span>
                    <strong>{o}</strong>
                    {state.me?.selected === i && <i>✓</i>}
                  </button>
                ))}
              </div>
              {!isHost && (
                <p className="answer-instruction">
                  {state.me?.answered
                    ? "Περιμένουμε τις υπόλοιπες απαντήσεις…"
                    : "Διάλεξε μία απάντηση. Η ταχύτητα δίνει περισσότερους πόντους!"}
                </p>
              )}
            </>
          ) : (
            <>
              <div className="results-banner">
                {isHost ? (
                  <>
                    <span>✦</span>
                    <div>
                      <strong>Ας δούμε πώς τα πήγαμε!</strong>
                      <small>
                        Σωστή απάντηση:{" "}
                        {state.options?.[state.correctOption ?? 0]}
                      </small>
                    </div>
                  </>
                ) : (
                  <>
                    <span>{state.me?.earned ? "✓" : "♡"}</span>
                    <div>
                      <strong>
                        {state.me?.earned
                          ? "Σωστή απάντηση!"
                          : state.me?.answered
                            ? "Η επόμενη είναι δική σου!"
                            : "Ο χρόνος τελείωσε."}
                      </strong>
                      <small>
                        {state.me?.earned
                          ? `+${state.me.earned} πόντοι`
                          : `Σωστή απάντηση: ${state.options?.[state.correctOption ?? 0]}`}
                      </small>
                    </div>
                  </>
                )}
              </div>
              <div className="answer-distribution">
                {state.options?.map((o, i) => (
                  <div key={i} className="distribution-column">
                    <div
                      className={`distribution-bar answer-color-${i}`}
                      style={{
                        height: `${24 + ((state.distribution?.[i] || 0) / Math.max(1, state.playerCount)) * 100}px`,
                      }}
                    >
                      <strong>{state.distribution?.[i] || 0}</strong>
                    </div>
                    <span
                      className={`distribution-label ${state.correctOption === i ? "correct-label" : ""}`}
                    >
                      {shapes[i]} {o} {state.correctOption === i ? "✓" : ""}
                    </span>
                  </div>
                ))}
              </div>
              <section className="round-ranking">
                <div className="ranking-heading">
                  <h2>Στον δρόμο για την κορυφή</h2>
                  {isHost && (
                    <button
                      className="button button-lime"
                      disabled={busy || status !== "connected"}
                      onClick={() => hostAction("Next")}
                    >
                      {state.questionIndex + 1 === state.questionCount
                        ? "Δες το βάθρο ★"
                        : "Επόμενη ερώτηση →"}
                    </button>
                  )}
                </div>
                {leaderboard.slice(0, 5).map((p, i) => (
                  <div
                    className={`ranking-row ${p.name === state.me?.name ? "is-me" : ""}`}
                    key={p.name}
                  >
                    <span className="rank-number">{i + 1}</span>
                    <strong>{p.name}</strong>
                    <span>
                      {p.score.toLocaleString("el-GR")} <small>πόντοι</small>
                    </span>
                  </div>
                ))}
              </section>
              {!isHost && (
                <p className="answer-instruction">
                  Περιμένουμε τον host για το επόμενο βήμα.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </main>
  );
}
