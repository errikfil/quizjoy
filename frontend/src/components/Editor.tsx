import { shapes } from "../symbols";
import { useEffect, useState } from "react";
import { api, message, owners, rememberOwner } from "../api";
import type { Question, Quiz, QuizInput } from "../types";
import { Cover } from "./Brand";
const newQuestion = (): Question => ({
  text: "",
  options: ["", "", "", ""],
  correctOption: 0,
  timeLimit: 20,
});
const blank = (): QuizInput => ({
  title: "",
  description: "",
  category: "Γενικές γνώσεις",
  theme: "purple",
  questions: [newQuestion()],
});
export function Editor({
  path,
  navigate,
  host,
}: {
  path: string;
  navigate: (p: string) => void;
  host: (id: string) => Promise<void>;
}) {
  const editing = path.startsWith("/edit/"),
    sourceId = path.split("/")[2],
    draftKey = `quizjoy-draft:${path}`;
  const [quiz, setQuiz] = useState<QuizInput>(() => {
      try {
        return JSON.parse(localStorage.getItem(draftKey) || "null") || blank();
      } catch {
        return blank();
      }
    }),
    [current, setCurrent] = useState(0),
    [loading, setLoading] = useState(Boolean(sourceId)),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!sourceId) return;
    let active = true;
    api
      .get<Quiz>(`/quizzes/${sourceId}`)
      .then(({ data }) => {
        if (!active) return;
        if (!localStorage.getItem(draftKey))
          setQuiz({
            ...data,
            title: editing ? data.title : `${data.title} · αντίγραφο`,
          });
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
  }, [sourceId, editing, draftKey]);
  useEffect(() => {
    if (!loading && !saved)
      localStorage.setItem(draftKey, JSON.stringify(quiz));
  }, [quiz, loading, saved, draftKey]);
  function change(patch: Partial<QuizInput>) {
    setQuiz((q) => ({ ...q, ...patch }));
    setSaved(false);
  }
  function question(patch: Partial<Question>) {
    change({
      questions: quiz.questions.map((q, i) =>
        i === current ? { ...q, ...patch } : q,
      ),
    });
  }
  async function save(play = false) {
    setError("");
    setBusy(true);
    try {
      if (!quiz.title.trim()) throw Error("Δώσε έναν τίτλο στο quiz σου.");
      const invalid = quiz.questions.findIndex(
        (q) => !q.text.trim() || q.options.some((o) => !o.trim()),
      );
      if (invalid >= 0) {
        setCurrent(invalid);
        throw Error(
          `Συμπλήρωσε την ερώτηση ${invalid + 1} και τις τέσσερις απαντήσεις της.`,
        );
      }
      let id = sourceId;
      if (editing) {
        const token = owners()[sourceId];
        if (!token)
          throw Error(
            "Δεν βρέθηκε πρόσβαση επεξεργασίας σε αυτόν τον browser. Δημιούργησε αντίγραφο από τη βιβλιοθήκη.",
          );
        await api.put(`/quizzes/${sourceId}`, quiz, {
          headers: { "X-Quiz-Token": token },
        });
      } else {
        const { data } = await api.post("/quizzes", quiz);
        id = data.quiz.id;
        rememberOwner(id, data.ownerToken);
      }
      localStorage.removeItem(draftKey);
      setSaved(true);
      if (play) await host(id);
      else navigate("/discover");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const q = quiz.questions[current] || quiz.questions[0];
  if (loading)
    return (
      <main className="page container loading-block">
        <span className="spinner" />
        Ανοίγουμε το quiz…
      </main>
    );
  return (
    <main className="editor-page">
      <div className="editor-topbar">
        <div>
          <span className="eyebrow purple-text">QUIZ STUDIO</span>
          <h1>
            {editing
              ? "Λίγη ακόμη δημιουργικότητα."
              : "Κάθε καλό quiz ξεκινά με μια ιδέα."}
          </h1>
        </div>
        <div className="editor-save">
          <span className="draft-label">● Πρόχειρο στον browser</span>
          <button
            className="button button-outline"
            disabled={busy}
            onClick={() => void save()}
          >
            Αποθήκευση
          </button>
          <button
            className="button button-purple"
            disabled={busy}
            onClick={() => void save(true)}
          >
            Αποθήκευση & παίξε →
          </button>
        </div>
      </div>
      {error && (
        <div role="alert" className="error-banner editor-error">
          {error}
        </div>
      )}
      <div className="editor-layout">
        <aside className="question-sidebar">
          <h2>
            Ερωτήσεις <span>{quiz.questions.length}/30</span>
          </h2>
          <div className="question-thumbnails">
            {quiz.questions.map((item, i) => (
              <button
                key={i}
                className={`question-thumb ${i === current ? "selected" : ""}`}
                onClick={() => setCurrent(i)}
              >
                <span>{i + 1}</span>
                <div>
                  <strong>{item.text || "Νέα ερώτηση"}</strong>
                  <div className="mini-answers">
                    {shapes.map((s, j) => (
                      <i key={s} className={`answer-color-${j}`}>
                        {s}
                      </i>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
          <button
            className="button button-outline full-width"
            disabled={quiz.questions.length >= 30}
            onClick={() => {
              change({ questions: [...quiz.questions, newQuestion()] });
              setCurrent(quiz.questions.length);
            }}
          >
            + Προσθήκη ερώτησης
          </button>
        </aside>
        <section className="question-workspace">
          <div className="workspace-heading">
            <span>Ερώτηση {current + 1}</span>
            <div>
              <button
                className="text-button"
                disabled={quiz.questions.length >= 30}
                onClick={() => {
                  change({
                    questions: [
                      ...quiz.questions,
                      { ...q, options: [...q.options] },
                    ],
                  });
                  setCurrent(quiz.questions.length);
                }}
              >
                Αντιγραφή
              </button>
              <button
                className="text-button danger-text"
                disabled={quiz.questions.length === 1}
                onClick={() => {
                  change({
                    questions: quiz.questions.filter((_, i) => i !== current),
                  });
                  setCurrent(Math.max(0, current - 1));
                }}
              >
                Διαγραφή
              </button>
            </div>
          </div>
          <label className="question-text-label">
            <span className="sr-only">Κείμενο ερώτησης</span>
            <textarea
              className="question-text-input"
              maxLength={250}
              placeholder="Γράψε μια ερώτηση που θα τους βάλει σε σκέψεις…"
              value={q.text}
              onChange={(e) => question({ text: e.target.value })}
            />
          </label>
          <div className="editor-question-art">
            <span>?</span>
            <div>
              Μια μικρή ερώτηση.
              <br />
              <strong>Μια μεγάλη ιδέα.</strong>
            </div>
            <i>✦</i>
          </div>
          <div className="editor-options">
            {q.options.map((option, i) => (
              <div className={`editor-option answer-color-${i}`} key={i}>
                <span className="answer-symbol">{shapes[i]}</span>
                <input
                  aria-label={`Απάντηση ${i + 1}`}
                  maxLength={120}
                  placeholder={`Απάντηση ${i + 1}`}
                  value={option}
                  onChange={(e) =>
                    question({
                      options: q.options.map((o, j) =>
                        j === i ? e.target.value : o,
                      ),
                    })
                  }
                />
                <button
                  className={`correct-toggle ${q.correctOption === i ? "checked" : ""}`}
                  aria-label={`Ορισμός απάντησης ${i + 1} ως σωστής`}
                  aria-pressed={q.correctOption === i}
                  onClick={() => question({ correctOption: i })}
                >
                  {q.correctOption === i ? "✓" : ""}
                </button>
              </div>
            ))}
          </div>
          <p className="field-help">
            Πάτησε τον κύκλο δίπλα στη σωστή απάντηση. Υπάρχει μία σωστή
            επιλογή.
          </p>
          <label className="timer-setting">
            ◷ Χρόνος απάντησης{" "}
            <select
              value={q.timeLimit}
              onChange={(e) => question({ timeLimit: Number(e.target.value) })}
            >
              {[5, 10, 20, 30, 60, 90, 120].map((n) => (
                <option value={n} key={n}>
                  {n} δευτερόλεπτα
                </option>
              ))}
            </select>
          </label>
        </section>
        <aside className="quiz-settings">
          <h2>Το quiz σου</h2>
          <label>
            Τίτλος
            <input
              maxLength={100}
              value={quiz.title}
              placeholder="Πώς θα το ονομάσεις;"
              onChange={(e) => change({ title: e.target.value })}
            />
          </label>
          <label>
            Περιγραφή
            <textarea
              rows={3}
              maxLength={500}
              value={quiz.description}
              placeholder="Λίγα λόγια για την πρόκληση…"
              onChange={(e) => change({ description: e.target.value })}
            />
          </label>
          <label>
            Κατηγορία
            <select
              value={quiz.category}
              onChange={(e) => change({ category: e.target.value })}
            >
              {[
                "Γενικές γνώσεις",
                "Τεχνολογία",
                "Γεωγραφία",
                "Επιστήμη",
                "Ιστορία",
                "Ψυχαγωγία",
                "Εκπαίδευση",
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
              {![
                "Γενικές γνώσεις",
                "Τεχνολογία",
                "Γεωγραφία",
                "Επιστήμη",
                "Ιστορία",
                "Ψυχαγωγία",
                "Εκπαίδευση",
              ].includes(quiz.category) && <option>{quiz.category}</option>}
            </select>
          </label>
          <fieldset>
            <legend>Δώσε του χρώμα</legend>
            <div className="theme-picker">
              {["purple", "blue", "green", "orange"].map((t) => (
                <button
                  key={t}
                  className={`theme-${t} ${quiz.theme === t ? "chosen" : ""}`}
                  aria-label={`Θέμα ${t}`}
                  aria-pressed={quiz.theme === t}
                  onClick={() => change({ theme: t })}
                >
                  {quiz.theme === t ? "✓" : ""}
                </button>
              ))}
            </div>
          </fieldset>
          <Cover theme={quiz.theme} small />
          <div className="settings-tip">
            <span>✦</span>
            <p>
              Οι μικρές, ξεκάθαρες ερωτήσεις κάνουν το παιχνίδι πιο
              διασκεδαστικό.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
