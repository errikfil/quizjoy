import { shapes } from "../symbols";
import { useEffect, useRef, useState } from "react";
import { api, message, owners } from "../api";
import type { Quiz, QuizSummary } from "../types";
import { Cover } from "./Brand";
export function Library({
  navigate,
  host,
  busy,
}: {
  navigate: (p: string) => void;
  host: (id: string) => Promise<void>;
  busy: boolean;
}) {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState("Όλα"),
    [selected, setSelected] = useState<Quiz | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const modalRef = useRef<HTMLElement | null>(null);
  const beforeModalFocus = useRef<HTMLElement | null>(null);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setQuizzes((await api.get("/quizzes")).data);
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    api
      .get("/quizzes")
      .then(({ data }) => {
        if (active) setQuizzes(data);
      })
      .catch((e) => {
        if (active) setError(message(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function remove(q: QuizSummary) {
    if (!window.confirm(`Να διαγραφεί το quiz «${q.title}»;`)) return;
    try {
      await api.delete(`/quizzes/${q.id}`, {
        headers: { "X-Quiz-Token": owners()[q.id] },
      });
      await load();
    } catch (e) {
      setError(message(e));
    }
  }
  async function preview(id: string) {
    beforeModalFocus.current = document.activeElement as HTMLElement | null;
    setError("");
    try {
      setSelected((await api.get(`/quizzes/${id}`)).data);
    } catch (e) {
      setError(message(e));
    }
  }
  useEffect(() => {
    if (!selected) return;
    const previousFocus = beforeModalFocus.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "Tab") {
        const elements = modalRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input, select, textarea, [tabindex="0"]',
        );
        if (!elements?.length) return;
        const first = elements[0],
          last = elements[elements.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [selected]);
  const categories = [
    "Όλα",
    ...new Set(quizzes.map((q) => q.category).filter(Boolean)),
  ];
  const shown = quizzes.filter(
    (q) =>
      (category === "Όλα" || q.category === category) &&
      `${q.title} ${q.description}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()),
  );
  return (
    <main className="page container">
      <div className="page-heading">
        <div>
          <span className="eyebrow purple-text">
            ΒΡΕΣ ΤΗΝ ΕΠΟΜΕΝΗ ΣΟΥ ΠΡΟΚΛΗΣΗ
          </span>
          <h1>
            Η βιβλιοθήκη σου<span className="purple-text">.</span>
          </h1>
          <p>Ανακάλυψε ένα quiz ή δώσε ζωή στη δική σου ιδέα.</p>
        </div>
        <button
          className="button button-purple"
          onClick={() => navigate("/create")}
        >
          + Δημιουργία quiz
        </button>
      </div>
      <div className="library-toolbar">
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input
            aria-label="Αναζήτηση quiz"
            placeholder="Τι θέλεις να παίξεις σήμερα;"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span className="result-count">{shown.length} quiz</span>
      </div>
      <div className="filter-tabs">
        {categories.map((c) => (
          <button
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
            key={c}
          >
            {c}
          </button>
        ))}
      </div>
      {error && (
        <div role="alert" className="error-banner">
          {error}
          <button onClick={() => void load()}>Δοκίμασε ξανά</button>
        </div>
      )}
      {loading ? (
        <div className="loading-block">
          <span className="spinner" />
          Φορτώνουμε τη βιβλιοθήκη…
        </div>
      ) : shown.length === 0 ? (
        <div className="empty-state">
          <span>⌕</span>
          <h2>Δεν βρέθηκε κάποιο quiz</h2>
          <p>Δοκίμασε άλλη αναζήτηση ή δημιούργησε το πρώτο σου.</p>
          <button
            className="button button-purple"
            onClick={() => navigate("/create")}
          >
            Νέο quiz
          </button>
        </div>
      ) : (
        <div className="library-grid">
          {shown.map((q) => (
            <article className="quiz-card" key={q.id}>
              <button
                className="cover-button"
                aria-label={`Προεπισκόπηση ${q.title}`}
                onClick={() => void preview(q.id)}
              >
                <Cover theme={q.theme} />
                <span className="question-pill">
                  {q.questionCount} ερωτήσεις
                </span>
              </button>
              <div className="quiz-card-body">
                <span className="category-label">
                  {q.category || "Γενικές γνώσεις"}
                </span>
                <h3>
                  <button onClick={() => void preview(q.id)}>{q.title}</button>
                </h3>
                <p>{q.description}</p>
                <div className="card-meta">
                  <span>
                    {q.featured ? "✦ Quizjoy original" : "✎ Community quiz"}
                  </span>
                  <span>Live quiz</span>
                </div>
                <div className="card-actions">
                  <button
                    className="button button-purple"
                    disabled={busy}
                    onClick={() => void host(q.id)}
                  >
                    Παίξε live <span>▶</span>
                  </button>
                  <button
                    className="icon-button"
                    aria-label={
                      owners()[q.id]
                        ? "Επεξεργασία quiz"
                        : "Αντιγραφή στο editor"
                    }
                    title={
                      owners()[q.id] ? "Επεξεργασία" : "Δημιουργία αντιγράφου"
                    }
                    onClick={() =>
                      navigate(`${owners()[q.id] ? "/edit/" : "/copy/"}${q.id}`)
                    }
                  >
                    ✎
                  </button>
                  {owners()[q.id] && (
                    <button
                      className="icon-button danger-text"
                      aria-label={`Διαγραφή ${q.title}`}
                      onClick={() => void remove(q)}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <section
            className="modal quiz-preview"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              autoFocus
              aria-label="Κλείσιμο προεπισκόπησης"
              onClick={() => setSelected(null)}
            >
              ×
            </button>
            <Cover theme={selected.theme} />
            <div className="modal-body">
              <span className="category-label">{selected.category}</span>
              <h2 id="preview-title">{selected.title}</h2>
              <p>{selected.description}</p>
              <div className="preview-list">
                {selected.questions.map((q, i) => (
                  <article key={i}>
                    <span className="number-chip">{i + 1}</span>
                    <div>
                      <strong>{q.text}</strong>
                      <small>{q.timeLimit} δευτερόλεπτα · 4 επιλογές</small>
                      <div className="preview-options">
                        {q.options.map((o, j) => (
                          <span key={j}>
                            {shapes[j]} {o}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <button
                className="button button-purple full-width"
                disabled={busy}
                onClick={() => void host(selected.id)}
              >
                Ξεκίνα live παιχνίδι →
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
