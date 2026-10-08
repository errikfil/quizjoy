import { shapes } from "../symbols";
import { Brand, Cover } from "./Brand";
export function Landing({ navigate }: { navigate: (path: string) => void }) {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">
            <span className="status-dot" /> ΜΙΚΡΕΣ ΕΡΩΤΗΣΕΙΣ. ΜΕΓΑΛΕΣ ΣΤΙΓΜΕΣ.
          </span>
          <h1>
            Η γνώση γίνεται
            <br />
            <span className="highlight">
              παιχνίδι<span className="spark">✦</span>
            </span>
          </h1>
          <p>
            Βάλε την περιέργεια στο παιχνίδι. Δημιούργησε ένα quiz, κάλεσε την
            παρέα σου και κάνε κάθε μάθημα μια εμπειρία που μένει.
          </p>
          <div className="hero-actions">
            <button
              className="button button-lime"
              onClick={() => navigate("/create")}
            >
              Φτιάξε το δικό σου quiz <span>→</span>
            </button>
            <button
              className="button button-glass"
              onClick={() => navigate("/join")}
            >
              Μπες με PIN <span>→</span>
            </button>
          </div>
          <div className="hero-note">
            <span className="avatar-stack">
              <i>Ε</i>
              <i>Μ</i>
              <i>Α</i>
            </span>
            <span>Για την τάξη, την παρέα και κάθε περίεργο μυαλό.</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Εικονογράφηση live quiz">
          <span className="floating-star">✦</span>
          <span className="floating-ring" />
          <div className="art-back-card" />
          <div className="art-quiz">
            <div className="art-top">
              <Brand light />
              <span>
                LIVE <i />
              </span>
            </div>
            <div className="art-progress">
              <span />
            </div>
            <p className="art-question">
              Έτοιμοι για το επόμενο
              <br />
              «α, το ήξερα!»;
            </p>
            <div className="art-answers">
              {shapes.map((s, i) => (
                <div className={`answer-color-${i}`} key={s}>
                  <span>{s}</span>
                  {["Φύγαμε!", "Πάντα!", "Εννοείται!", "Πάμε πάλι!"][i]}
                </div>
              ))}
            </div>
            <div className="art-bottom">
              <span>3 / 10 ερωτήσεις</span>
              <span>◷ 20″</span>
            </div>
          </div>
          <div className="floating-score">
            <span className="score-icon">★</span>
            <span>
              <small>Σωστή απάντηση!</small>
              <strong>+1.000 πόντοι</strong>
            </span>
          </div>
          <div className="floating-player">
            <span>😎</span>
            <div>
              <strong>Η παρέα συνδέθηκε</strong>
              <small>Ας αρχίσει το παιχνίδι.</small>
            </div>
            <span className="status-dot" />
          </div>
          <span className="art-cross">✚</span>
        </div>
      </section>
      <section className="usecases">
        <span>ΜΙΑ ΙΔΕΑ. ΠΟΛΛΟΙ ΤΡΟΠΟΙ ΝΑ ΠΑΙΞΕΙΣ.</span>
        <div>
          <b>✎ Στην τάξη</b>
          <b>⌘ Στο πανεπιστήμιο</b>
          <b>☺ Με την παρέα</b>
          <b>✦ Στην ομάδα</b>
        </div>
      </section>
      <section className="section container" id="how">
        <div className="section-heading">
          <div>
            <span className="eyebrow purple-text">
              ΑΠΛΟ ΑΠΟ ΤΗΝ ΠΡΩΤΗ ΣΤΙΓΜΗ
            </span>
            <h2>Από την ιδέα στο «πάμε!»</h2>
          </div>
          <p>
            Τρία βήματα. Όλοι στο παιχνίδι.
            <br />
            Μόνο ένας browser χρειάζεται.
          </p>
        </div>
        <div className="steps-grid">
          {[
            [
              "01",
              "✎",
              "Δημιούργησε",
              "Διάλεξε θέμα, γράψε τις ερωτήσεις σου και δώσε στο quiz τον δικό σου χαρακτήρα.",
            ],
            [
              "02",
              "→",
              "Μοιράσου το PIN",
              "Ξεκίνα ένα live παιχνίδι. Οι παίκτες μπαίνουν με το PIN, από τον browser τους.",
            ],
            [
              "03",
              "★",
              "Παίξε ζωντανά",
              "Απαντήσεις, αγωνία και κατάταξη σε πραγματικό χρόνο. Η γνώση κερδίζει.",
            ],
          ].map(([n, icon, title, text]) => (
            <article className="step-card" key={n}>
              <div className="step-top">
                <span className="step-icon">{icon}</span>
                <span>{n}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="discover-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow purple-text">
                Η ΠΕΡΙΕΡΓΕΙΑ ΞΕΚΙΝΑ ΕΔΩ
              </span>
              <h2>Ένα quiz για κάθε διάθεση.</h2>
            </div>
            <button
              className="text-button"
              onClick={() => navigate("/discover")}
            >
              Δες τη βιβλιοθήκη <span>→</span>
            </button>
          </div>
          <div className="teaser-grid">
            {[
              [
                "purple",
                "ΤΕΧΝΟΛΟΓΙΑ",
                "Web development essentials",
                "5 ερωτήσεις",
              ],
              ["blue", "ΓΕΩΓΡΑΦΙΑ", "Around the world", "4 ερωτήσεις"],
              [
                "green",
                "ΕΠΙΣΤΗΜΗ",
                "Small questions. Big discoveries.",
                "4 ερωτήσεις",
              ],
            ].map(([theme, tag, title, count]) => (
              <button
                className="quiz-card"
                key={theme}
                onClick={() => navigate("/discover")}
              >
                <Cover theme={theme} />
                <div className="quiz-card-body">
                  <span className="category-label">{tag}</span>
                  <h3>{title}</h3>
                  <div className="card-meta">
                    <span>{count}</span>
                    <span>Quizjoy originals ✦</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="cta-section container">
        <span className="cta-decoration">✳</span>
        <div>
          <span className="eyebrow">Η ΕΠΟΜΕΝΗ ΚΑΛΗ ΙΔΕΑ ΕΙΝΑΙ ΔΙΚΗ ΣΟΥ</span>
          <h2>
            Κάνε το μάθημα
            <br />
            αξέχαστο.
          </h2>
          <p>Το πρώτο σου quiz είναι λίγες ερωτήσεις μακριά.</p>
        </div>
        <button
          className="button button-lime"
          onClick={() => navigate("/create")}
        >
          Ας το δημιουργήσουμε <span>→</span>
        </button>
      </section>
    </>
  );
}
