import { useCallback, useEffect, useRef, useState } from "react";
import { HubConnectionBuilder, HubConnectionState } from "@microsoft/signalr";
import type { HubConnection } from "@microsoft/signalr";
import { api, message } from "./api";
import type { GameState, Participation } from "./types";
import { Brand } from "./components/Brand";
import { Landing } from "./components/Landing";
import { Library } from "./components/Library";
import { Editor } from "./components/Editor";
import { Join, GameView } from "./components/Game";
import "./App.css";
const sessionKey = "quizjoy-participation";
function route() {
  return window.location.hash.slice(1) || "/";
}
function storedParticipation(): Participation | null {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey) || "null");
  } catch {
    return null;
  }
}
export default function App() {
  const [path, setPath] = useState(route),
    [state, setState] = useState<GameState | null>(null),
    [participation, setParticipation] = useState<Participation | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(
      () => route().startsWith("/play") && Boolean(storedParticipation()),
    ),
    [status, setStatus] = useState("connected"),
    [menu, setMenu] = useState(false);
  const connection = useRef<HubConnection | null>(null),
    current = useRef<Participation | null>(null),
    intentional = useRef(false);
  const navigate = useCallback((p: string) => {
    window.location.hash = p;
    setMenu(false);
    setError("");
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    const changed = () => {
      setPath(route());
      setMenu(false);
      setError("");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  const connect = useCallback(
    async (p: Participation, name?: string) => {
      intentional.current = true;
      await connection.current?.stop();
      intentional.current = false;
      const c = new HubConnectionBuilder()
        .withUrl("/hubs/quiz")
        .withAutomaticReconnect([0, 1000, 3000, 5000, 10000])
        .build();
      connection.current = c;
      c.on("State", (s: GameState) => setState(s));
      c.onreconnecting(() => setStatus("reconnecting"));
      c.onreconnected(async () => {
        try {
          const saved = current.current;
          if (!saved) return;
          await c.invoke(
            saved.role === "host" ? "Watch" : "Resume",
            saved.pin,
            saved.token,
          );
          setStatus("connected");
          setError("");
        } catch (e) {
          setStatus("disconnected");
          setError(message(e));
        }
      });
      c.onclose(() => {
        if (!intentional.current) {
          setStatus("disconnected");
          setError(
            "Η σύνδεση έκλεισε. Πάτησε «Επανασύνδεση» για να επιστρέψεις.",
          );
        }
      });
      try {
        await c.start();
        if (p.role === "host") await c.invoke("Watch", p.pin, p.token);
        else if (name !== undefined)
          p.token = await c.invoke<string>("Join", p.pin, name);
        else await c.invoke("Resume", p.pin, p.token);
        current.current = p;
        setParticipation(p);
        sessionStorage.setItem(sessionKey, JSON.stringify(p));
        setStatus("connected");
        navigate("/play");
      } catch (e) {
        intentional.current = true;
        await c.stop();
        intentional.current = false;
        throw e;
      }
    },
    [navigate],
  );
  useEffect(() => {
    const saved = storedParticipation();
    if (route().startsWith("/play") && saved) {
      void Promise.resolve()
        .then(() => connect(saved))
        .catch((e) => {
          setError(message(e));
          setStatus("disconnected");
        })
        .finally(() => setBusy(false));
    }
    return () => {
      intentional.current = true;
      void connection.current?.stop();
    };
  }, [connect]); // restore only when this mounted connection changes
  async function action(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function host(id: string) {
    await action(async () => {
      const { data } = await api.post("/sessions", { quizId: id });
      await connect({ pin: data.pin, token: data.hostToken, role: "host" });
    });
  }
  async function join(pin: string, name: string) {
    await action(() => connect({ pin, token: "", role: "player" }, name));
  }
  async function invoke(method: string, ...args: unknown[]) {
    await action(async () => {
      const c = connection.current;
      if (!c || c.state !== HubConnectionState.Connected)
        throw Error("Περίμενε να επανέλθει η σύνδεση.");
      await c.invoke(method, ...args);
    });
  }
  async function leave() {
    intentional.current = true;
    await connection.current?.stop();
    sessionStorage.removeItem(sessionKey);
    current.current = null;
    setParticipation(null);
    setState(null);
    setStatus("connected");
    navigate("/discover");
  }
  const cleanPath = path.split("?")[0],
    game = cleanPath === "/play",
    joining = cleanPath === "/join",
    editing =
      cleanPath === "/create" ||
      cleanPath.startsWith("/edit/") ||
      cleanPath.startsWith("/copy/");
  return (
    <>
      {!game && (
        <>
          <div className="announcement">
            <span>✦ Η γνώση είναι καλύτερη όταν τη μοιράζεσαι.</span>
            <button onClick={() => navigate("/discover")}>
              Ανακάλυψε τα quiz μας →
            </button>
          </div>
          <header className="site-header">
            <div className="nav-inner">
              <a href="#/" aria-label="Quizjoy αρχική">
                <Brand />
              </a>
              <button
                className="mobile-menu icon-button"
                aria-label="Μενού"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                ☰
              </button>
              <nav
                className={menu ? "nav-open" : ""}
                aria-label="Κύρια πλοήγηση"
              >
                <a className={cleanPath === "/" ? "active" : ""} href="#/">
                  Αρχική
                </a>
                <a
                  className={cleanPath === "/discover" ? "active" : ""}
                  href="#/discover"
                >
                  Ανακάλυψε
                </a>
                <a className={editing ? "active" : ""} href="#/create">
                  Δημιούργησε
                </a>
              </nav>
              <div className="nav-actions">
                {participation ? (
                  <button
                    className="text-button"
                    onClick={() => navigate("/play")}
                  >
                    Επιστροφή στο παιχνίδι
                  </button>
                ) : (
                  <button
                    className="text-button"
                    onClick={() => navigate("/join")}
                  >
                    Μπες με PIN
                  </button>
                )}
                <button
                  className="button button-purple"
                  onClick={() => navigate("/create")}
                >
                  Δημιουργία quiz <span>→</span>
                </button>
              </div>
            </div>
          </header>
        </>
      )}
      {error && (
        <div
          className={`global-error ${game || joining ? "on-purple" : ""}`}
          role="alert"
        >
          <span>{error}</span>
          <button aria-label="Κλείσιμο μηνύματος" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}
      {cleanPath === "/" ? (
        <Landing navigate={navigate} />
      ) : cleanPath === "/discover" ? (
        <Library navigate={navigate} host={host} busy={busy} />
      ) : editing ? (
        <Editor key={path} path={cleanPath} navigate={navigate} host={host} />
      ) : joining ? (
        <Join join={join} busy={busy} navigate={navigate} />
      ) : game ? (
        state && participation ? (
          <GameView
            state={state}
            participation={participation}
            invoke={invoke}
            busy={busy}
            status={status}
            leave={() => void leave()}
          />
        ) : (
          <main className="join-page">
            <div className="join-content">
              <Brand light />
              <h1>
                {busy
                  ? "Επιστρέφεις στο παιχνίδι…"
                  : "Το παιχνίδι σε περιμένει."}
              </h1>
              {busy ? (
                <span className="spinner" />
              ) : (
                <>
                  <button
                    className="button button-lime"
                    onClick={() => {
                      const p = storedParticipation();
                      if (p) void action(() => connect(p));
                      else navigate("/join");
                    }}
                  >
                    {storedParticipation() ? "Επανασύνδεση" : "Μπες με PIN"}
                  </button>
                  <button className="join-back" onClick={() => void leave()}>
                    Πίσω στη βιβλιοθήκη
                  </button>
                </>
              )}
            </div>
          </main>
        )
      ) : (
        <main className="page container empty-state">
          <h1>Αυτή η σελίδα δεν βρέθηκε.</h1>
          <button
            className="button button-purple"
            onClick={() => navigate("/")}
          >
            Πίσω στην αρχική
          </button>
        </main>
      )}
      {game && state && status === "disconnected" && (
        <div className="reconnect-toast">
          <button
            className="button button-lime"
            disabled={busy}
            onClick={() => {
              const p = current.current;
              if (p) void action(() => connect(p));
            }}
          >
            Επανασύνδεση
          </button>
        </div>
      )}
      {!game && !joining && !editing && (
        <footer className="site-footer">
          <div className="container footer-inner">
            <Brand />
            <p>Μάθε κάτι. Μοιράσου κάτι. Παίξε ξανά.</p>
            <span>Full-stack thesis project · 2026</span>
          </div>
        </footer>
      )}
    </>
  );
}
