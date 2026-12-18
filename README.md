# Quizjoy! — Live Quiz Application

Μια ολοκληρωμένη ροή live quiz για την τάξη, το πανεπιστήμιο και την παρέα. Full-stack project πτυχιακής με πρωτότυπη οπτική ταυτότητα, εμπνευσμένο από τη φιλοσοφία learning-through-play του Kahoot.

![Quizjoy αρχική σελίδα](docs/screenshots/home.png)

## Τι μπορείς να κάνεις

- Αρχική σελίδα και responsive οθόνες για desktop και κινητό.
- Αναζήτηση, κατηγορίες και προεπισκόπηση στη βιβλιοθήκη, με τρία έτοιμα quiz.
- Δημιουργία quiz με 1–30 ερωτήσεις, τέσσερις επιλογές, μία σωστή απάντηση και χρόνο 5–120 δευτερολέπτων.
- Αυτόματη διατήρηση πρόχειρου στον browser και αποθήκευση quiz στη MySQL.
- Επεξεργασία/διαγραφή δικών σου quiz και δημιουργία αντιγράφου άλλου quiz.
- Live session με εξαψήφιο PIN, σύνδεσμο πρόσκλησης και έως 100 παίκτες.
- Lobby, πολλαπλοί γύροι, χρονόμετρο server, κατανομή απαντήσεων, κατάταξη και βάθρο.
- 500–1.000 πόντοι ανά σωστή απάντηση, ανάλογα με την ταχύτητα.
- Επανασύνδεση μετά από προσωρινή διακοπή ή refresh του ίδιου tab, με διατήρηση σκορ και απάντησης.
- Αποθήκευση τελικών αποτελεσμάτων στη MySQL.

## Στοίβα

| Επίπεδο | Τεχνολογίες |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, CSS, Axios |
| Real-time | ASP.NET Core SignalR και @microsoft/signalr |
| Backend | .NET 8 / ASP.NET Core, Entity Framework Core 8 |
| Database | MySQL 8.4, Pomelo.EntityFrameworkCore.MySql |
| Validation | TypeScript/build, Oxlint, API/SignalR integration tests, Playwright browser checks |

## Εκκίνηση στο Mac

Απαιτούνται .NET SDK **8.0.419 ή νεότερο της σειράς 8.0.4xx**, Node **24 LTS** και MySQL **8.4**. Για Intel Mac κατέβασε το .NET SDK macOS **x64**. Το SDK 10 μπορεί να παραμείνει εγκατεστημένο δίπλα στο 8. Το project επιλέγει την έκδοση μέσω `global.json`.

### 1. Βάση

Αν έχεις ήδη ρυθμίσει τη MySQL της πτυχιακής στη θύρα **3307**, κράτησέ την και χρησιμοποίησε τον ίδιο χρήστη `thesis_app`, την ίδια βάση και τον ίδιο κωδικό. Δεν χρειάζεται νέα αρχικοποίηση ή διαγραφή δεδομένων.

Για να ξεκινήσεις τη συγκεκριμένη εγκατάσταση που δημιουργήθηκε στον φάκελο `~/thesis-mysql-data`:

```sh
/usr/local/opt/mysql@8.4/bin/mysqld \
  --no-defaults \
  --basedir=/usr/local/opt/mysql@8.4 \
  --datadir="$HOME/thesis-mysql-data" \
  --port=3307 \
  --bind-address=127.0.0.1 \
  --socket="$HOME/thesis-mysql-data/mysql.sock" \
  --pid-file="$HOME/thesis-mysql-data/mysql.pid" \
  --mysqlx=OFF
```

Άφησε αυτό το terminal ανοιχτό. Αν η MySQL λειτουργεί ήδη, μην ξεκινήσεις δεύτερο server.

Για καινούργια εγκατάσταση με άλλη MySQL, δημιούργησε τη βάση `thesis` και δώσε στον χρήστη της εφαρμογής δικαιώματα σε `thesis.*`. Η θύρα πρέπει να συμφωνεί με το connection string του backend.

### 2. Backend — δεύτερο terminal

```sh
cd /path/to/quizjoy
export ConnectionStrings__Quiz='Server=127.0.0.1;Port=3307;Database=thesis;User=thesis_app;Password=YOUR_APP_PASSWORD'
dotnet restore backend
dotnet run --project backend --no-launch-profile --urls http://localhost:5080
```

Αντικατάστησε `YOUR_APP_PASSWORD` με τον πραγματικό κωδικό του `thesis_app`. Μην γράφεις credentials σε αρχεία του repository. Το connection string χρειάζεται ξανά σε κάθε νέο shell, αν δεν έχει οριστεί με άλλον ασφαλή τρόπο.

Το backend απαιτεί ρητό connection string και δεν κάνει πλέον αυτόματη σύνδεση ως root.

Ο backend προσθέτει αυτόματα τον πίνακα `Quizzes`. Τα αποτελέσματα του προηγούμενου demo στον πίνακα `Results` διατηρούνται. Για μελλοντικές αλλαγές schema πέρα από αυτό το αρχικό additive bootstrap, χρησιμοποίησε EF migrations.

### 3. Frontend — τρίτο terminal

```sh
cd /path/to/quizjoy/frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Άνοιξε **http://localhost:5173**. Το API λειτουργεί στη θύρα 5080 και οι κλήσεις HTTP/WebSocket περνούν από το proxy του Vite.

### 4. Πρώτο παιχνίδι

1. Άνοιξε «Ανακάλυψε» και επίλεξε «Παίξε live», ή δημιούργησε ένα quiz στο «Δημιούργησε».
2. Άνοιξε δεύτερο tab στο frontend, επίλεξε «Μπες με PIN» και δώσε PIN και όνομα.
3. Από τον host, πάτησε «Ξεκίνα το παιχνίδι».
4. Οι παίκτες απαντούν. Η ερώτηση κλείνει όταν απαντήσουν όλοι οι συνδεδεμένοι παίκτες ή λήξει ο χρόνος. Ο host μπορεί επίσης να εμφανίσει αποτελέσματα νωρίτερα.
5. Ο host προχωρά στην επόμενη ερώτηση. Μετά την τελευταία, επίλεξε «Δες το βάθρο» για αποθήκευση αποτελεσμάτων.
6. Ο host μπορεί να ολοκληρώσει νωρίτερα ένα ενεργό παιχνίδι από την επιλογή «Ολοκλήρωση».

Η λειτουργία σε κινητό ελέγχθηκε σε browser emulation. Για συμμετοχή από άλλο φυσικό μηχάνημα χρειάζεται κοινή προσβάσιμη διεύθυνση/deployment· ένας σύνδεσμος `localhost` αφορά μόνο το μηχάνημα που τον ανοίγει. Το clipboard λειτουργεί σε localhost ή HTTPS.

## Cloud environment

Από το root του repository, για τοπικό development με Docker:

1. Αν υπάρχει το παλιό container `thesis-mysql`, σταμάτησέ το με `docker stop thesis-mysql` για να ελευθερωθεί η θύρα 3306. Μην διαγράψεις το container ή το volume του. Το νέο setup χρησιμοποιεί ξεχωριστό container και volume, χωρίς αυτόματη μεταφορά των παλιών δεδομένων.
2. Δημιούργησε δύο ισχυρούς διαφορετικούς κωδικούς (π.χ. με `openssl rand -hex 24`), φύλαξέ τους σε password manager και εισήγαγέ τους όταν σου ζητηθούν. Χρησιμοποίησε τους ίδιους κωδικούς σε επόμενες εκκινήσεις του ίδιου volume.

```bash
source scripts/cloud-env.sh
read -rs -p 'MySQL root password: ' MYSQL_ROOT_PASSWORD; echo
read -rs -p 'MySQL app password: ' MYSQL_PASSWORD; echo
export MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
bash scripts/start-db.sh
export ConnectionStrings__Quiz="Server=127.0.0.1;Port=3306;Database=thesis;User=thesis_app;Password=$MYSQL_PASSWORD"
unset MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
dotnet run --project backend --no-launch-profile --urls http://localhost:5080
```

Οι παραπάνω εντολές υποθέτουν Bash και κωδικούς σε δεκαεξαδική μορφή. Το script απαιτεί credentials και ελέγχει ότι ο χρήστης της εφαρμογής συνδέεται στη βάση. Η MySQL παραμένει προσβάσιμη μόνο από το localhost. Η ρύθμιση είναι development-only· οι μεταβλητές Docker μπορούν να διαβαστούν από διαχειριστές του Docker. Για υπάρχοντα δεδομένα απαιτείται ξεχωριστό backup και migration. Στο Mac με native MySQL και θύρα 3307 δεν χρειάζεται αλλαγή.

Σε δεύτερο shell, κάνε πάλι source το `scripts/cloud-env.sh` και τρέξε το frontend.

## Έλεγχοι

```sh
dotnet build backend
cd frontend
npm run build
npm run lint
npm run test:smoke
```

Το `test:smoke` χρειάζεται backend και MySQL ενεργά. Ελέγχει πραγματικές κλήσεις API και SignalR: validation, δικαιώματα επεξεργασίας και host, μοναδικά ονόματα, πολλαπλές ερωτήσεις, κρυφή σωστή απάντηση κατά τη διάρκεια του γύρου, απόρριψη διπλών/καθυστερημένων απαντήσεων, resume, timeout και τελική αποθήκευση. Δημιουργεί προσωρινό quiz και το διαγράφει μετά τον έλεγχο. Οι ολοκληρωμένες δοκιμαστικές συμμετοχές αποθηκεύονται στον `Results`.

Browser checks, με backend και frontend ενεργά:

```sh
cd frontend
npx playwright install chromium
npm run test:browser
```

Αν υπάρχει ήδη Chromium, μπορείς να ορίσεις `BROWSER_EXECUTABLE` στη διαδρομή του αντί για download. Ο έλεγχος καλύπτει desktop/mobile viewport, αναζήτηση, προεπισκόπηση, editor, host/player, refresh/resume, timer, βάθρο και διαγραφή quiz. Αποθηκεύει screenshots στον αγνοημένο φάκελο `frontend/test-results/`.

Έλεγχος σύνδεσης:

```sh
curl http://localhost:5080/api/health
```

Αναμενόμενο: `{"database":true}`.

## Αρχιτεκτονική

```mermaid
flowchart LR
    H[Host browser] -->|REST: quiz και session| API[ASP.NET Core API]
    P[Player browser] <-->|SignalR: ερωτήσεις και απαντήσεις| HUB[QuizHub]
    H <-->|SignalR: έλεγχος γύρων| HUB
    HUB --> GAME[GameStore και server clock]
    API --> EF[EF Core / Pomelo]
    GAME -->|τελικά αποτελέσματα| EF
    EF --> DB[(MySQL)]
```

- **Quizzes / Results:** αποθηκεύονται στη MySQL.
- **Ενεργά παιχνίδια:** στη μνήμη του server, προστατευμένα ανά session με semaphore. Έχουν διάρκεια ζωής έως 6 ώρες αδράνειας και χάνονται όταν επανεκκινήσει το backend.
- **Σκορ / χρονόμετρο / σωστές απαντήσεις:** υπολογίζονται και ελέγχονται στον server.
- **Δικαιώματα host:** προσωρινό τυχαίο token ανά παιχνίδι, που κρατάει το tab στο `sessionStorage`.
- **Επεξεργασία quiz:** owner token στο `localStorage` του browser δημιουργίας. Άλλος browser μπορεί να παίξει ή να αντιγράψει το quiz, αλλά όχι να το τροποποιήσει. Η διαγραφή browser storage αφαιρεί αυτή την πρόσβαση· δεν υπάρχει ακόμη ανάκτηση μέσω λογαριασμού.

## Τρέχον εύρος και επόμενη εξέλιξη

Η εφαρμογή έχει πλήρη τοπική ροή δημιουργίας και live παιχνιδιού. Η βιβλιοθήκη είναι κοινόχρηστη, τα quiz δεν είναι ιδιωτικά και το endpoint λεπτομερειών επιστρέφει τις σωστές απαντήσεις ώστε να υποστηρίζεται η αντιγραφή. Δεν προσφέρεται προστασία από προεπισκόπηση απαντήσεων μέσω της βιβλιοθήκης. Δεν υπάρχει rate limiting. Μην εκθέτεις την εφαρμογή δημόσια χωρίς επιπλέον έλεγχο και αλλαγές. Δεν υπάρχουν ακόμη λογαριασμοί, πολυδιακομιστική υποδομή, εικόνες στις ερωτήσεις, εισαγωγή αρχείων ή production deployment. Η επανασύνδεση προϋποθέτει ότι ο ίδιος server παραμένει ενεργός και το ίδιο tab διατηρεί το token.

Για επόμενο στάδιο της πτυχιακής: authentication και ownership ανά χρήστη, EF migrations, προσωπικά reports, προσβάσιμη ανάπτυξη μέσω HTTPS, Redis/backplane για πολλαπλούς servers και δοκιμές φόρτου.

## Αναλυτική τεχνική τεκμηρίωση

Η ελληνική τεκμηρίωση περιλαμβάνει 44 σελίδες, 18 κεφάλαια και 81 υποενότητες: backend, πραγματικό MySQL schema, SignalR, frontend, αρχεία ανά οθόνη, εγκατάσταση, troubleshooting και tests.

- [Άνοιγμα PDF](docs/documentation/Quizjoy-Documentation.pdf)
- [Επεξεργάσιμο DOCX για Apple Pages](docs/documentation/Quizjoy-Documentation.docx)
- [Επεξεργάσιμο κείμενο](docs/documentation/Quizjoy-Documentation.md)
- [Οδηγίες αναδημιουργίας](docs/documentation/README.md)

Το PDF τεκμηριώνει την application έκδοση `fd5fe90` και διαχωρίζει τις υλοποιημένες λειτουργίες από τα επόμενα βήματα.
