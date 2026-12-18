---
title: "Quizjoy!"
subtitle: "Αναλυτική τεχνική τεκμηρίωση εφαρμογής Web Live Quiz"
date: "12 Οκτωβρίου 2026"
lang: el
---

# Σκοπός και οδηγός ανάγνωσης

## Τι τεκμηριώνει το έγγραφο

Η εφαρμογή Quizjoy είναι ένα full-stack σύστημα ζωντανών quiz, εμπνευσμένο από την εμπειρία συμμετοχής του Kahoot. Ένας host επιλέγει ή δημιουργεί quiz, ανοίγει ένα παιχνίδι με εξαψήφιο PIN και ελέγχει τη μετάβαση ανάμεσα στις ερωτήσεις. Οι παίκτες συνδέονται από browser, απαντούν ζωντανά και βλέπουν αποτελέσματα και κατάταξη. Το έργο αναπτύχθηκε ως βάση πτυχιακής με έμφαση στο UI/UX και στο web development.

Αυτή η τεκμηρίωση περιγράφει τον κώδικα του repository `errikfil/thesis`, με σημείο αναφοράς το commit `fd5fe90`. Εξηγεί την υλοποίηση που υπάρχει, όχι ένα υποθετικό τελικό σύστημα. Όταν μια λειτουργία είναι μελλοντική, χαρακτηρίζεται ρητά ως τέτοια. Η έκδοση του PDF δεν αποτελεί νέα έκδοση της εφαρμογής.

> Σημείωση συντήρησης: το κείμενο περιγράφει ιστορική έκδοση. Για τις ισχύουσες ρυθμίσεις σύνδεσης MySQL και Docker, ακολούθησε το τρέχον κεντρικό README. Το passwordless cloud setup έχει αντικατασταθεί.

Ο όρος «σελίδα» σημαίνει οθόνη της React εφαρμογής. Δεν υπάρχει ξεχωριστό HTML αρχείο για κάθε σελίδα. Οι οθόνες επιλέγονται από το `App.tsx`, με βάση το hash της διεύθυνσης και την κατάσταση του παιχνιδιού.

## Πώς να το χρησιμοποιήσεις

Για συνολική κατανόηση, διάβασε τα κεφάλαια με τη σειρά: απαιτήσεις, αρχιτεκτονική, backend, MySQL, real-time λειτουργία και frontend. Για να αλλάξεις συγκεκριμένη οθόνη, χρησιμοποίησε το κεφάλαιο «Τεκμηρίωση ανά σελίδα» και το ευρετήριο αρχείων στο τέλος.

Κάθε βασικό κεφάλαιο αναφέρει τα πραγματικά αρχεία που εμπλέκονται. Τα παραδείγματα κώδικα είναι σύντομα αποσπάσματα ή επεξηγηματικά παραδείγματα. Δεν αποτελούν οδηγία να αντικατασταθούν ολόκληρα τα αρχεία. Οι εντολές SQL εκτελούνται στο prompt `mysql>`, ενώ οι εντολές shell στο terminal του Mac ή του cloud.

## Τι έχει υλοποιηθεί

Υπάρχουν αρχική σελίδα, βιβλιοθήκη με αναζήτηση, προεπισκόπηση quiz, editor, αποθήκευση στη MySQL, επεξεργασία και διαγραφή με owner token, συμμετοχή με PIN, lobby, πολλαπλοί γύροι, χρονόμετρο, σκορ, κατανομή απαντήσεων, leaderboard, βάθρο και επανασύνδεση παίκτη. Υπάρχουν επίσης λειτουργικοί έλεγχοι API/SignalR και browser tests.

Δεν υπάρχουν ακόμη λογαριασμοί χρηστών, ιδιωτικές βιβλιοθήκες, εικόνες ανά ερώτηση, αναλυτικό ιστορικό απαντήσεων, παραγωγική φιλοξενία ή διαμοιρασμός sessions ανάμεσα σε πολλούς servers. Αυτά είναι επόμενα βήματα και δεν παρουσιάζονται ως έτοιμα χαρακτηριστικά.

# Απαιτήσεις και εξέλιξη της ανάπτυξης

## Αρχικός στόχος

Το αρχικό πρόβλημα ήταν η μετατροπή ενός μαθήματος ή μιας συνάντησης σε διαδραστικό παιχνίδι. Οι λειτουργικές απαιτήσεις ήταν: ζωντανή παρουσίαση ερωτήσεων, απαντήσεις από πολλούς browsers, υπολογισμός σκορ στον server και ενημέρωση κατάταξης χωρίς ανανέωση της σελίδας.

Παράλληλα, το περιβάλλον ανάπτυξης έπρεπε να λειτουργεί σε MacBook Pro Intel με 8 GB RAM. Επιλέξαμε εργαλεία που μπορούν να τρέξουν απευθείας στο macOS, χωρίς Xcode, emulators ή υποχρεωτικό Docker Desktop στο Mac. Στο cloud, αντίθετα, η MySQL τρέχει σε Docker επειδή εκεί ήταν ήδη διαθέσιμη αυτή η δυνατότητα.

## Φάση Α: προετοιμασία εργαλείων

Το repository ήταν αρχικά άδειο. Στήσαμε .NET SDK 8, Node, Git και MySQL. Δημιουργήθηκαν ο φάκελος `backend` με ASP.NET Core και ο φάκελος `frontend` με React/TypeScript μέσω Vite. Προστέθηκαν Axios, ο SignalR client, Tailwind και ο provider Pomelo για EF Core/MySQL.

Το `global.json` επιλέγει SDK `8.0.419` με `rollForward: latestPatch`. Έτσι επιτρέπεται νεότερο patch της ίδιας feature band, όπως το `8.0.425` που χρησιμοποιήσαμε. Η ύπαρξη μόνο SDK 10 δεν ικανοποιεί αυτή τη ρύθμιση. Το backend παραμένει στο target `net8.0`.

Παρότι αρχικά συζητήθηκαν Node 18/20, το frontend που δημιουργήθηκε χρησιμοποιεί σύγχρονο Vite και για το έργο εγκαταστάθηκε Node 24. Το `package-lock.json` δεσμεύει τις πραγματικές εκδόσεις των npm dependencies.

**Αρχεία φάσης:** `global.json`, `backend/Quiz.Api.csproj`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.ts`, `.gitignore`.

## Φάση Β: πρώτο λειτουργικό demo

Πρώτα υλοποιήθηκε μία ερώτηση, δημιουργία PIN, σύνδεση host/παίκτη, μία απάντηση ανά παίκτη και αποθήκευση τελικού σκορ. Αυτό το μικρό demo επέτρεψε να ελεγχθούν η συνδεσιμότητα και ο κύκλος SignalR πριν προστεθεί μεγαλύτερη πολυπλοκότητα.

Η πρώτη έκδοση είχε μεγάλο μέρος της λογικής μέσα στο `backend/Program.cs` και στο `frontend/src/App.tsx`. Δεν ήταν ακόμα πλήρης editor ή βιβλιοθήκη. Η σειρά αυτή ήταν χρήσιμη: πρώτα επιβεβαιώσαμε ότι ο browser μπορεί να επικοινωνεί με τον server και τη βάση, και έπειτα επεκτείναμε τη ροή.

## Φάση Γ: πλήρης ροή Quizjoy

Η εφαρμογή επεκτάθηκε σε αποθηκευμένα quiz και πολλαπλές ερωτήσεις. Η backend λογική χωρίστηκε σε `Models`, `Services` και `Hubs`. Το frontend χωρίστηκε σε components ανά οθόνη. Προστέθηκαν server-side timer, tokens, resume, νέες οθόνες αποτελεσμάτων και πρωτότυπη οπτική ταυτότητα Quizjoy.

Το αρχικό `Results` διατηρήθηκε. Ο νέος πίνακας `Quizzes` προστέθηκε χωρίς reset της βάσης. Η αλλαγή συνοδεύτηκε από tests, screenshots, ενημερωμένο README και push στο branch `main`.

## Φάση Δ: τοπική εκτέλεση και κινητό

Στο Mac εντοπίστηκε ήδη εγκατεστημένη MySQL στη θύρα 3306 με άγνωστο κωδικό root, καθώς και εγκατάσταση MariaDB από Homebrew. Για να διατηρηθεί η υπάρχουσα εγκατάσταση, δημιουργήθηκε ξεχωριστό MySQL 8.4 data directory `~/thesis-mysql-data`, στη θύρα 3307.

Το frontend στη θύρα 5173 άνοιξε αρχικά μόνο τοπικά. Για συμμετοχή από κινητό στο ίδιο Wi-Fi, εκκινήθηκε με `--host 0.0.0.0` και χρησιμοποιήθηκε η LAN IP του Mac. Ο χρήστης επιβεβαίωσε ότι το παιχνίδι λειτουργεί και από κινητό.

# Συνολική αρχιτεκτονική και φάκελοι

## Τα τρία επίπεδα

Το frontend παρουσιάζει τις οθόνες και συλλέγει ενέργειες. Το backend ελέγχει τα δεδομένα, τα δικαιώματα και τους κανόνες του παιχνιδιού. Η MySQL κρατάει όσα πρέπει να παραμένουν μετά από επανεκκίνηση: αποθηκευμένα quiz και τελικά σκορ.

Η επικοινωνία χωρίζεται σε δύο κανάλια. Τα συνηθισμένα αιτήματα για quiz και sessions χρησιμοποιούν HTTP/JSON. Οι ζωντανές μεταβολές χρησιμοποιούν SignalR. Το Vite προωθεί και τα δύο κανάλια στον backend κατά την ανάπτυξη.

```text
Browser host / παίκτη
        |
React frontend + Vite (5173)
        | /api                | /hubs
        | HTTP/JSON            | SignalR
        v                      v
ASP.NET Core API          QuizHub
        |                      |
        |                 GameStore + GameClock
        |                      |
        +------ EF Core / Pomelo ------+
                       |
                MySQL: Quizzes, Results
```

Το κινητό δεν χρειάζεται να μιλάει απευθείας στη MySQL ούτε στη θύρα 5080. Στο τοπικό development συνδέεται στο frontend του Mac, και το proxy μεταφέρει τα αιτήματα στον backend.

## Δομή του repository

```text
thesis/
  global.json
  README.md
  backend/
    Program.cs
    Quiz.Api.csproj
    Models/QuizModels.cs
    Services/QuizCatalog.cs
    Services/GameStore.cs
    Hubs/QuizHub.cs
    appsettings.json
    appsettings.Development.json
    Properties/launchSettings.json
  frontend/
    index.html
    package.json / package-lock.json
    vite.config.ts
    tsconfig*.json
    smoke.mjs / browser-check.cjs
    public/favicon.svg
    src/
      main.tsx / App.tsx
      api.ts / types.ts / symbols.ts
      index.css / App.css
      components/
        Brand.tsx / Landing.tsx / Library.tsx
        Editor.tsx / Game.tsx
  scripts/
    cloud-env.sh / start-db.sh
  docs/
    VALIDATION.md / screenshots/ / documentation/
```

## Ροή δεδομένων και ευθύνη

Η React δεν αποθηκεύει απευθείας SQL εγγραφές. Για παράδειγμα, το `Editor.tsx` στέλνει `POST /api/quizzes`. Το `Program.cs` καλεί `QuizCatalog.Validate`, δημιουργεί `QuizDocument` και χρησιμοποιεί `QuizDb` για αποθήκευση. Η απάντηση του API επιστρέφει το quiz και ένα owner token.

Παρομοίως, το κουμπί απάντησης στο `Game.tsx` δεν προσθέτει μόνο του πόντους. Στέλνει `Answer(pin, option, questionIndex)`. Ο `QuizHub` ελέγχει την απάντηση και ενημερώνει τον server-side παίκτη. Το frontend ζωγραφίζει τη νέα κατάσταση που λαμβάνει.

# Backend: εκκίνηση και οργάνωση

## Το project C\#

Το `backend/Quiz.Api.csproj` δηλώνει `Microsoft.NET.Sdk.Web`, target framework `net8.0`, ενεργοποιημένα nullable references και implicit usings. Περιέχει τον provider `Pomelo.EntityFrameworkCore.MySql` έκδοσης 8.0.3. Το ASP.NET Core και το SignalR server διατίθενται μέσω του shared framework του web SDK.

Τα αρχεία C# έχουν namespace `Quiz.Api`. Οι `record` τύποι χρησιμοποιούνται κυρίως για συμβόλαια δεδομένων, ενώ οι κλάσεις που αλλάζουν κατά τη διάρκεια ενός παιχνιδιού κρατούν mutable state.

## Το `Program.cs` ως σημείο εισόδου

Η εκκίνηση αρχίζει με `WebApplication.CreateBuilder(args)`. Ο builder συγκεντρώνει configuration, logging και υπηρεσίες. Μετά δημιουργείται το `app`, καταχωρίζονται endpoints και καλείται `app.Run()`.

Στο αρχείο δεν υπάρχει controller ανά οθόνη. Χρησιμοποιείται το μοντέλο Minimal APIs με `MapGet`, `MapPost`, `MapPut`, `MapDelete`. Αυτό είναι κατάλληλο για το μέγεθος της τρέχουσας εφαρμογής. Η επιχειρησιακή λογική του παιχνιδιού έχει μεταφερθεί σε ξεχωριστές υπηρεσίες.

## Dependency injection και χρόνος ζωής

| Καταχώριση | Χρήση |
|---|---|
| `AddSignalR` | Ενεργοποιεί hub endpoints και αποστολή μηνυμάτων. |
| `AddSingleton<GameStore>` | Ένα κοινό store για όλα τα live sessions του process. |
| `AddHostedService<GameClock>` | Εκκινεί background έλεγχο προθεσμιών. |
| `AddDbContext<QuizDb>` | Scoped πρόσβαση στη MySQL μέσω EF Core. |
| `AddCors` | Επιτρέπει συγκεκριμένα origins τοπικής ανάπτυξης. |

Το `GameStore` δεν κρατά μόνιμα ένα scoped `QuizDb`. Όταν πρέπει να αποθηκεύσει αποτελέσματα, δημιουργεί scope με `IServiceScopeFactory`. Έτσι το DbContext έχει κατάλληλο χρόνο ζωής και αποδεσμεύεται μετά την αποθήκευση.

## Configuration, CORS και logging

Η σύνδεση αναζητείται με `GetConnectionString("Quiz")`. Το environment variable `ConnectionStrings__Quiz` χαρτογραφείται σε αυτή τη ρύθμιση. Οι δύο κάτω παύλες δηλώνουν επίπεδα configuration. Αν δεν υπάρχει τιμή, χρησιμοποιείται development fallback για loopback MySQL, database `thesis`, user `root`.

Το fallback του cloud δεν είναι ο τρόπος σύνδεσης του Mac. Στο Mac χρησιμοποιούμε `thesis_app` και θύρα 3307. Το `appsettings.json` ρυθμίζει logging και `AllowedHosts`. Το `appsettings.Development.json` περιέχει ρυθμίσεις logging για περιβάλλον Development, όχι τον πραγματικό κωδικό της βάσης.

Το CORS επιτρέπει `http://localhost:5173` και `http://127.0.0.1:5173`. Η διαδρομή μέσω του Vite proxy επιτρέπει στον browser να χρησιμοποιεί σχετικές διευθύνσεις. Το `MaximumReceiveMessageSize` του SignalR είναι 16 KB. Δεν είναι συνολικό όριο σώματος των REST αιτημάτων.

## Εκκίνηση βάσης και προστασία παλιών δεδομένων

Πριν δεχτεί αιτήματα ο server, εκτελεί `EnsureCreatedAsync`. Στη συνέχεια εκτελεί `CREATE TABLE IF NOT EXISTS Quizzes`, ώστε να καλυφθεί η περίπτωση της παλιάς βάσης που έχει ήδη μόνο `Results`.

Το `EnsureCreated` δεν είναι σύστημα migrations. Αν η βάση έχει ήδη πίνακες, δεν μετατρέπει αυτόματα κάθε νέο μοντέλο στο επιθυμητό schema. Γι’ αυτό χρειάστηκε η συγκεκριμένη πρόσθετη δημιουργία του `Quizzes`. Το SQL αυτό δεν περιέχει `DROP`, `TRUNCATE` ή reset του `Results`. Για επόμενες αλλαγές σχήματος πρέπει να οργανωθούν EF migrations.

**Αρχεία κεφαλαίου:** `Program.cs`, `Quiz.Api.csproj`, `Models/QuizModels.cs`, `appsettings*.json`, `Properties/launchSettings.json`, `global.json`.

# HTTP API: συμβόλαια και validation

## Endpoints

| Μέθοδος και διαδρομή | Συμπεριφορά |
|---|---|
| `GET /api/health` | Ελέγχει `CanConnectAsync` και επιστρέφει `database`. |
| `GET /api/quizzes` | Συνδυάζει τρία featured quiz και έως 200 πρόσφατα αποθηκευμένα. |
| `GET /api/quizzes/{id}` | Επιστρέφει πλήρες quiz ή 404. |
| `POST /api/quizzes` | Ελέγχει input, αποθηκεύει quiz, επιστρέφει 201 και owner token. |
| `PUT /api/quizzes/{id}` | Ενημερώνει quiz με έγκυρο `X-Quiz-Token`. |
| `DELETE /api/quizzes/{id}` | Διαγράφει quiz με έγκυρο owner token, επιστρέφει 204. |
| `POST /api/sessions` | Δημιουργεί live session για ένα `quizId`. |
| `GET /api/sessions/{pin}` | Επιστρέφει τίτλο, φάση και αριθμό παικτών. |

Το `health` ελέγχει σύνδεση στη βάση, όχι κάθε λειτουργία της εφαρμογής. Μια επιτυχής απάντηση δεν αποδεικνύει από μόνη της ότι δουλεύουν αποθήκευση quiz, WebSockets ή βαθμολογία.

## Συμβόλαιο ερώτησης και quiz

Οι τύποι `Question`, `QuizInput`, `QuizDefinition` και `SessionInput` ορίζονται στο `Models/QuizModels.cs`. Ένα απλό input είναι:

```json
{
  "title": "Πρώτο quiz",
  "description": "Μια εισαγωγή στο web",
  "category": "Τεχνολογία",
  "theme": "purple",
  "questions": [{
    "text": "Ποια τεχνολογία χρησιμοποιούμε για live events;",
    "options": ["SQL", "SignalR", "CSS", "Git"],
    "correctOption": 1,
    "timeLimit": 20
  }]
}
```

Ο δείκτης `correctOption` είναι μηδενικής βάσης: 0, 1, 2 ή 3. Στο παράδειγμα η δεύτερη επιλογή είναι σωστή. Η frontend ένδειξη «Ερώτηση 1» δεν αλλάζει το γεγονός ότι ο server χρησιμοποιεί `questionIndex = 0` για τον πρώτο γύρο.

## Κανόνες ελέγχου

Το `QuizCatalog.Validate` επιβάλλει τίτλο 1–100 χαρακτήρων μετά το trim, περιγραφή έως 500, κατηγορία έως 40, επιτρεπόμενο θέμα και 1–30 ερωτήσεις. Κάθε ερώτηση έχει μη κενό κείμενο έως 250 χαρακτήρες, ακριβώς τέσσερις μη κενές απαντήσεις έως 120 χαρακτήρες, σωστό δείκτη 0–3 και χρόνο 5–120 δευτερολέπτων.

Ο editor διαθέτει επιπλέον άμεσους ελέγχους για καλύτερη εμπειρία. Ωστόσο, ο server παραμένει η τελική αρχή: κάποιος μπορεί να στείλει HTTP αίτημα χωρίς να χρησιμοποιήσει το UI. Το `QuizCatalog.From` αφαιρεί περιττά κενά και δημιουργεί την τελική μορφή του quiz.

## Αποθήκευση, ανάγνωση και ιδιοκτησία

Σε δημιουργία quiz, το `Program.cs` παράγει GUID για `Id` και ξεχωριστό GUID χωρίς παύλες για `OwnerToken`. Το quiz μετατρέπεται σε JSON με `JsonSerializerDefaults.Web`, ώστε οι JSON ιδιότητες να χρησιμοποιούν ονόματα όπως `correctOption`.

Στα `PUT` και `DELETE`, το token που στέλνει ο browser στο header συγκρίνεται με το token της εγγραφής. Αν δεν ταιριάζει, επιστρέφεται 403. Το 404 δηλώνει ότι δεν βρέθηκε εγγραφή. Τα featured quiz δεν είναι εγγραφές στον `Quizzes`, επομένως δεν ενημερώνονται σαν προσωπικά quiz· αντιγράφονται στον editor.

Το `GET /api/quizzes` επιστρέφει summaries, χωρίς owner tokens και χωρίς αναλυτικές ερωτήσεις. Αντίθετα, το `GET /api/quizzes/{id}` είναι δημόσιο και περιλαμβάνει το πλήρες quiz μαζί με τη σωστή επιλογή. Άρα η απόκρυψη σωστής απάντησης στο live event δεν αποτελεί πλήρες σύστημα αποτροπής εξαπάτησης: η βιβλιοθήκη παραμένει δημόσια.

**Αρχεία:** `Program.cs` για routes, `QuizModels.cs` για DTO/entities, `QuizCatalog.cs` για validation, featured δεδομένα, summaries και εύρεση quiz.

# MySQL και μοντέλο αποθήκευσης

## Γιατί διακρίνουμε quiz από session

Ένα quiz είναι περιεχόμενο που επαναχρησιμοποιείται. Μια session είναι μία συγκεκριμένη εκτέλεση αυτού του περιεχομένου. Το ίδιο quiz μπορεί να δημιουργήσει πολλά PIN. Στην τρέχουσα υλοποίηση το quiz αποθηκεύεται στη MySQL, ενώ η session διατηρείται στη μνήμη.

Δεν υπάρχει σήμερα πίνακας `Sessions`, `Players`, `Questions` ή `Answers`. Οι ερωτήσεις βρίσκονται μέσα στο JSON του quiz και οι ζωντανοί παίκτες μέσα στο `GameStore`. Είναι σημαντικό να περιγράφεται το πραγματικό μοντέλο και όχι μια ιδεατή κανονικοποιημένη βάση.

## Πίνακας `Quizzes`

| Στήλη | Τύπος στο ελεγμένο schema | Ρόλος |
|---|---|---|
| `Id` | `varchar(36)`, primary key | Μοναδική ταυτότητα του quiz. |
| `Content` | `longtext` | JSON με τίτλο, περιγραφή και ερωτήσεις. |
| `OwnerToken` | `varchar(64)` | Δικαίωμα επεξεργασίας και διαγραφής. |
| `CreatedAt` | `datetime(6)` | Χρόνος δημιουργίας σε UTC. |

Το `Content` είναι SQL `longtext`, όχι native MySQL `JSON`. Το JSON παράγεται και αναλύεται από το application. Αυτό επέτρεψε απλή αποθήκευση μεταβλητού αριθμού ερωτήσεων, αλλά δεν δίνει το ίδιο μοντέλο SQL querying με ξεχωριστούς πίνακες ερωτήσεων.

Η ενημέρωση αντικαθιστά όλο το `Content`. Το `CreatedAt` δεν μετατρέπεται σε χρόνο τελευταίας επεξεργασίας. Η βιβλιοθήκη ταξινομεί τα αποθηκευμένα quiz κατά χρόνο δημιουργίας και περιορίζει τη λίστα σε 200 εγγραφές.

## Πίνακας `Results`

| Στήλη | Τύπος στο ελεγμένο schema | Ρόλος |
|---|---|---|
| `Id` | `int`, auto increment, primary key | Ταυτότητα αποτελέσματος. |
| `Pin` | `longtext` | PIN του ολοκληρωμένου παιχνιδιού. |
| `Nickname` | `longtext` | Όνομα παίκτη. |
| `Score` | `int` | Τελική βαθμολογία. |

Οι τύποι `longtext` στα `Pin` και `Nickname` προκύπτουν από το μοντέλο EF που δεν έχει δηλωμένα μέγιστα μήκη για αυτά τα πεδία. Δεν αποθηκεύονται εδώ ημερομηνία ολοκλήρωσης, quiz ID ή κάθε επιμέρους απάντηση.

Δεν υπάρχει foreign key μεταξύ των δύο πινάκων. Το PIN δεν είναι μοναδικό ιστορικό αναγνωριστικό: είναι μοναδικό ανάμεσα στις ενεργές sessions και μπορεί να επαναχρησιμοποιηθεί μετά την αφαίρεσή τους. Για αξιόπιστα reports στο μέλλον χρειάζεται μόνιμο session ID και σύνδεση με quiz και χρόνο εκτέλεσης.

## Entity Framework Core και Pomelo

Το `QuizDb` είναι η γέφυρα C# και SQL. Το `DbSet<QuizDocument> Quizzes` αντιστοιχεί στον πίνακα `Quizzes` και το `DbSet<GameResult> Results` στον `Results`. Ο Pomelo μεταφράζει τις EF ενέργειες σε SQL συμβατό με MySQL.

Για εισαγωγή χρησιμοποιούμε `Add`/`AddRange` και `SaveChangesAsync`. Για αναγνώσεις χωρίς αλλαγές χρησιμοποιείται `AsNoTracking`, ώστε να μην κρατιούνται άσκοπα αντικείμενα στον change tracker. Οι EF αποθηκεύσεις χρησιμοποιούν παραμέτρους. Δεν συνθέτουμε SQL από τον τίτλο ή τις απαντήσεις του χρήστη.

Η μοναδική χειροκίνητη DDL εντολή στο startup δημιουργεί σταθερό schema και δεν περιέχει input χρήστη. Η διαγραφή quiz μέσω API αφαιρεί μόνο την αντίστοιχη εγγραφή. Δεν διαγράφει τελικά αποτελέσματα ή ήδη ενεργές sessions, που κρατούν τη δική τους φορτωμένη `QuizDefinition`.

## Παραδείγματα επιθεώρησης SQL

Με σύνδεση στη MySQL της πτυχιακής μπορείς να εξετάσεις το schema χωρίς να αλλάξεις δεδομένα:

```sql
USE thesis;
SHOW TABLES;
DESCRIBE Quizzes;
DESCRIBE Results;
SELECT Id, CreatedAt FROM Quizzes ORDER BY CreatedAt DESC;
SELECT Pin, Nickname, Score FROM Results ORDER BY Id DESC;
```

Για να δεις τίτλους από το JSON περιεχόμενο χωρίς να εμφανίσεις owner tokens:

```sql
SELECT Id, JSON_UNQUOTE(JSON_EXTRACT(Content, '$.title')) AS Title
FROM Quizzes;
```

Αυτές οι εντολές εκτελούνται στο `mysql>`. Η `JSON_EXTRACT` μπορεί να διαβάσει έγκυρο JSON που βρίσκεται σε `longtext`, χωρίς να σημαίνει ότι η στήλη έχει native τύπο JSON. Η εφαρμογή δημιουργεί το περιεχόμενο μέσω serializer.

## Προτεινόμενη μελλοντική κανονικοποίηση

Για μεγαλύτερη έκδοση θα μπορούσαν να προστεθούν πίνακες χρηστών, quiz, ερωτήσεων, επιλογών, sessions, συμμετοχών και απαντήσεων. Έτσι θα ήταν εφικτά προσωπική βιβλιοθήκη, αναλυτική πρόοδος, reports και σταθερά foreign keys. Αυτή είναι πρόταση εξέλιξης, όχι περιγραφή υπάρχοντος schema.

**Αρχεία:** `Models/QuizModels.cs`, `Program.cs`, `Services/GameStore.cs`, `Services/QuizCatalog.cs`.

# SignalR και καταστάσεις ζωντανού παιχνιδιού

## Το hub και οι συνδέσεις

Το hub δηλώνεται στο `/hubs/quiz` από το `Program.cs`. Το `Hubs/QuizHub.cs` κληρονομεί από `Hub`. Στον browser το `App.tsx` δημιουργεί `HubConnectionBuilder`, καταχωρίζει listener για το event `State` και εκκινεί τη σύνδεση.

Ο SignalR client διαχειρίζεται τη σύνδεση και τη διαπραγμάτευση transport. Στο development έχει ελεγχθεί λειτουργία WebSocket, ενώ το SignalR μπορεί να χρησιμοποιήσει υποστηριζόμενο fallback αν η υποδομή το απαιτεί. Το `ws: true` στο Vite proxy είναι κρίσιμο για την προώθηση WebSocket.

Κάθε σύνδεση αποκτά `ConnectionId`. Επειδή αυτό αλλάζει μετά από reconnect, δεν χρησιμοποιείται ως μόνιμη ταυτότητα παίκτη. Ο παίκτης αποκτά ξεχωριστό token, που συνδέεται με νέο ConnectionId κατά το `Resume`.

## Μέθοδοι hub

| Μέθοδος | Ορίσματα και αποτέλεσμα |
|---|---|
| `Join` | PIN και όνομα· προσθέτει παίκτη και επιστρέφει player token. |
| `Resume` | PIN και player token· επανασυνδέει υπάρχοντα παίκτη. |
| `Watch` | PIN και host token· συνδέει τον host με τη session. |
| `Start` | PIN και host token· ανοίγει την πρώτη ερώτηση. |
| `Answer` | PIN, επιλογή, δείκτης ερώτησης· καταχωρίζει απάντηση. |
| `Reveal` | PIN και host token· κλείνει την ενεργή ερώτηση. |
| `Next` | PIN και host token· ανοίγει επόμενη ερώτηση ή ολοκληρώνει. |
| `Finish` | PIN και host token· ολοκληρώνει νωρίτερα ενεργό παιχνίδι. |
| `OnDisconnectedAsync` | Καθαρίζει την ενεργή σύνδεση χωρίς να διαγράφει το σκορ. |

Το `EnsureUnattached` εμποδίζει την ίδια σύνδεση να συνδεθεί δεύτερη φορά σε παιχνίδι. Τα `Context.Items` αποθηκεύουν το PIN και το player token για τη συγκεκριμένη σύνδεση. Αυτό δεν είναι αποθήκευση στη βάση.

## Διάγραμμα καταστάσεων

```text
lobby --Start--> question --Reveal/timeout/all answered--> results
                    ^                                      |
                    |-------------- Next ------------------|
                                                           |
                                    Next μετά την τελευταία
                                                           v
                                                        finished

question ή results --Finish--> finished
```

Το lobby ξεκινά με `Index = -1`. Το `OpenQuestion` αυξάνει τον δείκτη, μηδενίζει απάντηση και κέρδος γύρου για κάθε παίκτη και ορίζει νέα προθεσμία. Τα συνολικά σκορ δεν μηδενίζονται.

Το `Reveal` μεταφέρει σε `results` και αφαιρεί την προθεσμία. Το `Next` επιτρέπεται μόνο από `results`. Αν υπάρχει επόμενη ερώτηση, καλεί `OpenQuestion`. Αν έχει ολοκληρωθεί η τελευταία, καλεί `Finish` και αποθηκεύει αποτελέσματα.

## Δημιουργία PIN και κανόνες lobby

Το `GameStore.Create` χρησιμοποιεί `RandomNumberGenerator.GetInt32(100000, 1000000)`. Το PIN έχει έξι ψηφία. Αν υπάρχει ήδη σε ενεργό store, παράγεται νέο. Το PIN δεν δίνει δικαίωμα host· το δικαίωμα αυτό απαιτεί το ανεξάρτητο `HostToken`.

Στο `Join`, το όνομα γίνεται trim και ελέγχεται για 1–24 χαρακτήρες. Δεν επιτρέπεται δεύτερο ίδιο όνομα χωρίς διάκριση πεζών/κεφαλαίων. Η session δέχεται έως 100 συνολικούς παίκτες και νέες συμμετοχές μόνο στο lobby. Η έναρξη απαιτεί τουλάχιστον έναν συνδεδεμένο παίκτη.

## Προσωποποιημένα μηνύματα `State`

Το `GameStore.State` δημιουργεί JSON-friendly προβολή του παιχνιδιού. Το `Broadcast` στέλνει με `Clients.Client(...)` ξεχωριστή κατάσταση στον host και σε κάθε συνδεδεμένο παίκτη. Δεν χρησιμοποιεί κοινό SignalR group broadcast στην τελική έκδοση.

Ο host λαμβάνει γενική κατάσταση χωρίς `me`. Ο παίκτης λαμβάνει και τη δική του επιλογή, σκορ και κέρδος. Τα tokens δεν περιλαμβάνονται στο `State`. Κατά τη φάση `question`, το `correctOption`, το `distribution` και το `leaderboard` είναι κρυμμένα. Το κέρδος γύρου αποκαλύπτεται στα αποτελέσματα.

**Αρχεία:** `Hubs/QuizHub.cs`, `Services/GameStore.cs`, `frontend/src/App.tsx`, `frontend/src/types.ts`, `frontend/src/components/Game.tsx`, `frontend/vite.config.ts`.

# Χρονόμετρο, σκορ και ταυτόχρονες ενέργειες

## Server-side χρόνος

Το `OpenQuestion` ορίζει `Deadline = UtcNow + TimeLimit`. Ο `GameClock`, που βρίσκεται στο ίδιο αρχείο με το `GameStore`, εκτελεί έλεγχο ανά 250 ms με `PeriodicTimer`. Αν η προθεσμία έχει περάσει, μεταφέρει τη session σε `results` και εκπέμπει νέα κατάσταση.

Ο έλεγχος των 250 ms αφορά το πότε ενημερώνεται η οθόνη. Η αποδοχή απάντησης έχει ανεξάρτητο έλεγχο προθεσμίας μέσα στο `Answer`. Άρα ένα μήνυμα που φτάνει μετά το deadline απορρίπτεται, ακόμη κι αν το επόμενο tick του clock δεν έχει εκτελεστεί.

Στο frontend, το `GameView` χρησιμοποιεί `deadline` και `serverTime`, με τοπική ενημέρωση ανά 100 ms. Το χρονόμετρο του browser είναι οπτική ένδειξη. Δεν μπορεί να παρατείνει τη server-side προθεσμία με αλλαγή του ρολογιού ή του CSS.

## Πώς υπολογίζεται η βαθμολογία

Για λάθος απάντηση αποδίδονται μηδέν πόντοι. Για σωστή απάντηση υπολογίζεται το ποσοστό χρόνου που απομένει:

```text
remaining = clamp(χρόνος που απομένει / συνολικός χρόνος, 0, 1)
earned = 500 + round(500 × remaining)
```

Σε ερώτηση 20 δευτερολέπτων, σωστή απάντηση περίπου στα 5 δευτερόλεπτα δίνει περίπου 875 πόντους. Σωστή απάντηση περίπου στα 15 δευτερόλεπτα δίνει περίπου 625. Ο υπολογισμός βασίζεται στον χρόνο παραλαβής από τον server, όχι σε χρόνο που δηλώνει ο client.

Το `Earned` κρατάει το κέρδος του τρέχοντος γύρου και το `Score` το σύνολο. Κατά την ενεργή ερώτηση, το προσωπικό `score` που στέλνεται στον παίκτη εξαιρεί το τρέχον κέρδος, ώστε να μην αποκαλύπτεται νωρίς η ορθότητα. Στα αποτελέσματα εμφανίζεται το πλήρες σκορ.

## Αποτροπή διπλών και παλιών απαντήσεων

Το `Answer` απαιτεί ενεργή ερώτηση, σωστό `questionIndex`, χρόνο εντός προθεσμίας, επιλογή 0–3, συνδεδεμένο παίκτη της συγκεκριμένης session και απουσία προηγούμενης απάντησης. Ο δείκτης γύρου εμποδίζει ένα καθυστερημένο μήνυμα από τον πρώτο γύρο να καταχωριστεί στον δεύτερο.

Η αδρανοποίηση κουμπιών στο UI διευκολύνει τον χρήστη, αλλά δεν είναι ο μηχανισμός προστασίας. Τα ίδια checks εφαρμόζονται στον server. Ένας χειροκίνητος client δεν μπορεί απλώς να υποβάλει δεύτερη απάντηση επειδή παρέκαμψε το κουμπί.

## Συγχρονισμός με semaphore

Το εξωτερικό store είναι `ConcurrentDictionary<string, Game>`. Αυτό προστατεύει τις λειτουργίες του dictionary sessions, όχι όλα τα εσωτερικά δεδομένα του κάθε παιχνιδιού. Κάθε `Game` έχει δικό του `SemaphoreSlim(1)`.

Οι μεταβολές αποκτούν το `Gate`, εκτελούν ελέγχους και ενημέρωση, στέλνουν τη νέα κατάσταση και απελευθερώνουν το gate σε `finally`. Έτσι, δύο απαντήσεις ή ένα timeout και μια απάντηση δεν μεταβάλλουν τα ίδια δεδομένα ταυτόχρονα. Διαφορετικές sessions διαθέτουν διαφορετικά gates.

Το `Broadcast` εκτελείται ενώ κρατείται το gate, ώστε η σειρά των ενημερώσεων να αντιστοιχεί στη σειρά αλλαγών. Αυτό είναι απλή και σαφής λύση για την τρέχουσα έκδοση. Δεν αποτελεί απόδειξη απόδοσης για χιλιάδες χρήστες· δεν έχουν γίνει load tests.

## Ολοκλήρωση, αποθήκευση και cleanup

Το `Finish` δημιουργεί ένα `GameResult` ανά παίκτη και καλεί `SaveChangesAsync`. Το `Persisted` εμποδίζει δεύτερη αποθήκευση στην ίδια ζωντανή session. Είναι σημαία στη μνήμη, όχι unique SQL constraint ή μηχανισμός exactly-once για πολλούς servers.

Στη συνέχεια η session γίνεται `finished`. Ο clock αφαιρεί sessions με περισσότερο από έξι ώρες από την τελευταία ενημέρωση `Updated`. Το όριο αφορά αδράνεια/τελευταία broadcast ενημέρωση, όχι ακριβώς έξι ώρες από τη δημιουργία κάθε παιχνιδιού.

# Frontend: θεμέλια και κοινή λειτουργία

## Από HTML σε React

Το `frontend/index.html` περιέχει `lang="el"`, viewport, περιγραφή, favicon και το `div#root`. Φορτώνει το `src/main.tsx`. Το `main.tsx` εισάγει `index.css`, δημιουργεί React root και αποδίδει το `App`.

Το `App.tsx` είναι ο συντονιστής. Κρατάει τη διαδρομή, το τελευταίο `GameState`, τη συμμετοχή, κατάσταση σύνδεσης, errors και busy flags. Τα επιμέρους components δέχονται δεδομένα και callbacks μέσω props.

## Πλοήγηση με hash routes

Η διεύθυνση `/#/discover` έχει path `/` για τον HTTP server και hash `#/discover` για το JavaScript. Το `route()` αφαιρεί το `#`. Ο listener `hashchange` ενημερώνει τη React και η `navigate` αλλάζει το hash και μεταφέρει το scroll στην αρχή.

Δεν χρησιμοποιείται React Router. Η επιλογή απλοποιεί τη φιλοξενία μιας μικρής SPA, αλλά όσο μεγαλώνουν οι routes μπορεί να αντικατασταθεί με router. Οι φάσεις lobby/question/results/finished μοιράζονται όλες το `/#/play`· δεν είναι ξεχωριστές URL σελίδες.

## Axios και μορφοποίηση σφαλμάτων

Το `src/api.ts` δημιουργεί Axios instance με `baseURL: /api` και timeout 12 δευτερολέπτων. Έτσι το `api.get('/quizzes')` καταλήγει σε `/api/quizzes`. Η `message(error)` προτιμά το server `message`, καθαρίζει τα hub exceptions και αλλιώς δείχνει γενικό μήνυμα επικοινωνίας.

Το γενικό μήνυμα δεν αποδεικνύει ότι χάθηκε το Wi-Fi. Μπορεί να προκύπτει από σταματημένο backend, HTTP σφάλμα, λάθος σύνδεση βάσης ή timeout. Γι’ αυτό η διάγνωση γίνεται και από server logs και από το `/api/health`.

## TypeScript και συμβόλαια

Το `types.ts` ορίζει `Question`, `Quiz`, `QuizInput`, `QuizSummary`, `GameState` και `Participation`. Το `GameState.phase` είναι ένωση τεσσάρων συγκεκριμένων strings. Οι nullable ιδιότητες εκφράζουν ότι πληροφορίες μπορεί να απουσιάζουν: για παράδειγμα, ο host δεν έχει προσωπικό `me`.

Τα TypeScript types βοηθούν στο build, αλλά δεν ελέγχουν αυτόματα το JSON κατά το runtime. Το backend validation είναι ξεχωριστό. Αν αλλάξει ένα server property, πρέπει να ενημερωθεί και το αντίστοιχο TypeScript contract.

## Κοινά γραφικά και styling

Το `Brand.tsx` περιέχει `Brand` για το λογότυπο και `Cover` για τα εξώφυλλα quiz. Τα εξώφυλλα κατασκευάζονται με CSS και γεωμετρικά σύμβολα, χωρίς εξωτερική υπηρεσία εικόνων. Το `symbols.ts` ορίζει τη σταθερή σειρά `▲`, `◆`, `●`, `■`.

Το `index.css` εισάγει Tailwind και ορίζει γενικό reset, inputs, typography, focus και screen-reader helper. Το `App.css` περιέχει το μεγαλύτερο μέρος του συγκεκριμένου σχεδιασμού. Επομένως η τελική εμφάνιση δεν βασίζεται αποκλειστικά σε Tailwind utilities.

Οι media queries προσαρμόζουν την εφαρμογή σε μεγάλα και μικρά πλάτη. Η μωβ ταυτότητα, τα τέσσερα χρώματα απαντήσεων, η χρήση σχημάτων μαζί με χρώματα και τα σαφή busy/disabled states συνδέουν το UI με τη ροή παιχνιδιού.

# Τεκμηρίωση ανά σελίδα και φάση

## Αρχική σελίδα — `/#/`

**Κύριο αρχείο:** `frontend/src/components/Landing.tsx`.

Η αρχική παρουσιάζει το προϊόν με hero, οπτικό mock quiz, ενότητες χρήσης, τρία βήματα και κάρτες προτεινόμενων quiz. Τα buttons καλούν το `navigate` του `App.tsx` για `/create`, `/join` ή `/discover`.

Το hero mock είναι εικονογράφηση, όχι πραγματικό παιχνίδι με API. Οι κάρτες στην αρχική είναι στατικές προτάσεις και μεταφέρουν στη βιβλιοθήκη. Η πραγματική λίστα φορτώνεται στη `Library`. Το navbar και το footer προέρχονται από το `App.tsx`, όχι από το `Landing`.

**Συνεργαζόμενα αρχεία:** `App.tsx` για πλοήγηση και shell, `Brand.tsx` για λογότυπο/εξώφυλλα, `symbols.ts` για mock απαντήσεις, `App.css` για `.hero`, `.steps-grid`, `.teaser-grid`, `.cta-section`, `index.css` για γενική εμφάνιση. Δεν γίνεται άμεσο SQL ή HTTP fetch από το `Landing.tsx`.

![Η αρχική σελίδα Quizjoy.](../screenshots/home.png){width=95%}

## Βιβλιοθήκη — `/#/discover`

**Κύριο αρχείο:** `frontend/src/components/Library.tsx`.

Στο mount εκτελεί `GET /api/quizzes`. Τα summaries μπαίνουν στο state `quizzes`. Το πεδίο αναζήτησης και τα φίλτρα κατηγορίας εφαρμόζονται στον browser, πάνω στη φορτωμένη λίστα. Δεν γίνεται νέο SQL query για κάθε πληκτρολόγηση.

Κάθε κάρτα δείχνει θέμα, τίτλο, περιγραφή και πλήθος ερωτήσεων. Το «Παίξε live» καλεί `host(id)` του `App.tsx`, το οποίο δημιουργεί session με HTTP και συνδέει τον host με SignalR. Η ένδειξη επεξεργασίας βασίζεται στο `owners()` του `api.ts`.

Αν ο browser έχει owner token, το μολύβι οδηγεί στο `/edit/{id}`. Διαφορετικά οδηγεί στο `/copy/{id}`. Η διαγραφή εμφανίζεται για quiz με τοπικά γνωστό token και στέλνει `DELETE` με `X-Quiz-Token`. Ο server ελέγχει ξανά το δικαίωμα· η εμφάνιση κουμπιού δεν αρκεί.

Υπάρχουν loading, error με retry και empty state. Το «0 quiz» μετά από αποτυχία request δεν σημαίνει ότι η βάση δεν περιέχει δεδομένα. Σημαίνει ότι δεν φορτώθηκε λίστα σε αυτόν τον browser.

**Frontend αρχεία:** `Library.tsx`, `App.tsx`, `api.ts`, `types.ts`, `Brand.tsx`, `App.css`. **Backend αρχεία:** `Program.cs`, `QuizCatalog.cs`, `QuizModels.cs`. **Δεδομένα:** featured array και πίνακας `Quizzes`.

## Προεπισκόπηση — modal της βιβλιοθήκης

**Κύριο αρχείο:** επίσης `Library.tsx`. Δεν υπάρχει `Preview.tsx` ή ξεχωριστό route.

Με επιλογή κάρτας εκτελείται `GET /api/quizzes/{id}`. Το πλήρες quiz μπαίνει στο `selected` και ανοίγει dialog. Εμφανίζονται ερωτήσεις, χρόνος και επιλογές, καθώς και button δημιουργίας live session.

Το Escape κλείνει το modal. Το Tab παραμένει μέσα στα focusable στοιχεία του dialog, ενώ μετά το κλείσιμο το focus επιστρέφει στο button που το άνοιξε. Η κύλιση του background απενεργοποιείται προσωρινά.

**Συνεργαζόμενα αρχεία:** `api.ts` για αίτημα, `types.ts` για `Quiz`, `Brand.tsx` για cover, `symbols.ts` για επιλογές, `App.css` για `.modal-backdrop`, `.quiz-preview`, `.preview-list`. Στον server εμπλέκονται `Program.cs` και `QuizCatalog.Find`.

## Δημιουργία quiz — `/#/create`

**Κύριο αρχείο:** `frontend/src/components/Editor.tsx`.

Το `blank()` δημιουργεί αρχικό quiz με μία κενή ερώτηση. Το `newQuestion()` ορίζει τέσσερις κενές επιλογές, αρχική σωστή επιλογή 0 και χρόνο 20. Το state `current` προσδιορίζει ποια ερώτηση επεξεργαζόμαστε.

Η αριστερή περιοχή κρατάει thumbnails ερωτήσεων. Η κεντρική περιλαμβάνει το κείμενο και τις απαντήσεις. Η δεξιά κρατάει τίτλο, περιγραφή, κατηγορία και χρωματικό θέμα. Σε κινητό οι περιοχές στοιβάζονται κατακόρυφα.

Οι `change` και `question` δημιουργούν νέα αντικείμενα/arrays αντί να μεταβάλλουν αθόρυβα το παλιό state. Η αντιγραφή ερώτησης αντιγράφει και το array επιλογών. Η διαγραφή δεν επιτρέπεται όταν έχει απομείνει μία ερώτηση. Το όριο προσθήκης είναι 30.

Το draft κρατιέται στο `localStorage` με κλειδί `quizjoy-draft:/create`. Αυτό διατηρεί μη αποθηκευμένη εργασία στον ίδιο browser, όχι στη MySQL. Το «Αποθήκευση» εκτελεί `POST /api/quizzes`, θυμάται το owner token και αφαιρεί το draft. Το «Αποθήκευση & παίξε» εκτελεί επιπλέον το `host(id)`.

**Frontend αρχεία:** `Editor.tsx`, `api.ts`, `types.ts`, `symbols.ts`, `Brand.tsx`, `App.tsx`, `App.css`. **Backend αρχεία:** `Program.cs`, `QuizCatalog.cs`, `QuizModels.cs`. **SQL:** εισαγωγή στον `Quizzes`.

![Ο editor με ερωτήσεις, επιλογές και ρυθμίσεις quiz.](../screenshots/studio.png){width=100%}

## Επεξεργασία και αντιγραφή — `/#/edit/{id}`, `/#/copy/{id}`

**Κύριο αρχείο:** το ίδιο `Editor.tsx`. Το `path` καθορίζει τον τρόπο λειτουργίας.

Το component φορτώνει το source quiz με `GET`. Αν υπάρχει draft για τη συγκεκριμένη διαδρομή, προτιμά τη μη αποθηκευμένη εργασία του browser. Στην αντιγραφή προσθέτει την ένδειξη «αντίγραφο» στον τίτλο και η αποθήκευση δημιουργεί νέο quiz με `POST` και νέο owner token.

Στην επεξεργασία απαιτείται token από το `owners()[sourceId]`. Η αποθήκευση εκτελεί `PUT /api/quizzes/{id}` με `X-Quiz-Token`. Η πρόσβαση δεν μεταφέρεται αυτόματα σε άλλο browser ή συσκευή. Το shared component αποφεύγει τρεις διαφορετικές υλοποιήσεις της ίδιας φόρμας.

**Αρχεία και δεδομένα:** ίδιο frontend σύνολο με τη δημιουργία, `Program.cs` για PUT/POST, `QuizCatalog.Validate/From`, `QuizDb.Quizzes`, browser owner map και χωριστά draft keys ανά route.

## Συμμετοχή — `/#/join`

**Κύριο αρχείο:** το `Join` component μέσα στο `frontend/src/components/Game.tsx`.

Το `Join` δεν είναι ξεχωριστό αρχείο. Περιέχει φόρμα PIN/ονόματος και διαβάζει προαιρετικό `pin` από το query τμήμα του hash, όπως `/#/join?pin=123456`. Αφαιρεί μη αριθμητικούς χαρακτήρες από το PIN και περιορίζει το όνομα σε 24 χαρακτήρες.

Με submit καλεί το callback `join` του `App.tsx`. Αυτό δημιουργεί SignalR σύνδεση, εκτελεί `Join(pin, name)`, αποθηκεύει player token στο `sessionStorage` και μεταφέρει στο `/play`. Δεν εισάγεται SQL εγγραφή παίκτη εκείνη τη στιγμή.

**Frontend αρχεία:** `Game.tsx`/`Join`, `App.tsx`, `types.ts`, `api.ts` για errors, `Brand.tsx`, `App.css`, `vite.config.ts`. **Backend αρχεία:** `QuizHub.Join`, `GameStore`, οι κλάσεις `Game`/`Player` στο `GameStore.cs`.

## Lobby host και παίκτη — `/#/play`, φάση `lobby`

**Κύριο αρχείο:** `GameView` μέσα στο `Game.tsx`.

Ο host βλέπει PIN, invite link, λίστα παικτών και έναρξη. Ο παίκτης βλέπει προσωπικό καλωσόρισμα και αναμονή. Το `participation.role` ξεχωρίζει τις δύο προβολές, ενώ ο server ελέγχει πραγματικά το host token σε κάθε control action.

Το `connectedCount` καθορίζει πότε ενεργοποιείται η έναρξη. Το `playerCount` περιλαμβάνει και προσωρινά αποσυνδεδεμένους παίκτες. Το `copy()` χρησιμοποιεί το `window.location.origin`, οπότε αν ο host ανοίξει από `localhost`, ο σύνδεσμος περιέχει localhost. Για πρόσκληση κινητού χρειάζεται ο host να ανοίξει την εφαρμογή με τη LAN διεύθυνση ή να μοιραστεί την κατάλληλη Network URL.

**Frontend αρχεία:** `Game.tsx`, `App.tsx`, `types.ts`, `Brand.tsx`, `App.css`. **Backend:** `Program.cs` για δημιουργία session, `QuizHub.Watch/Join/Start`, `GameStore.Create/State/Broadcast`.

## Ενεργή ερώτηση — `/#/play`, φάση `question`

**Κύριο αρχείο:** `GameView` στο `Game.tsx`.

Εμφανίζονται δείκτης γύρου, κείμενο, αντίστροφη μέτρηση, progress bar και τέσσερις απαντήσεις. Ο host βλέπει τις επιλογές ως παρουσίαση και μπορεί να εμφανίσει αποτελέσματα. Ο παίκτης μπορεί να απαντήσει μία φορά.

Το click καλεί `invoke('Answer', pin, option, questionIndex)` στο `App.tsx`. Ο server ενημερώνει τον παίκτη και επιστρέφει `State`. Το `me.answered` απενεργοποιεί επιλογές και το `me.selected` σημειώνει την επιλογή, χωρίς να αποκαλύπτει αν είναι σωστή πριν κλείσει ο γύρος.

**Frontend αρχεία:** `Game.tsx`, `App.tsx`, `types.ts`, `symbols.ts`, `App.css`. **Backend:** `QuizHub.Answer/Reveal`, `GameStore.OpenQuestion/State/Broadcast`, `GameClock`. Δεν γίνεται αποθήκευση κάθε απάντησης στη SQL.

![Προβολή ενεργής ερώτησης σε mobile viewport.](../screenshots/player-mobile.png){width=45%}

## Αποτελέσματα γύρου — `/#/play`, φάση `results`

Στο ίδιο `GameView` εμφανίζονται feedback παίκτη, σωστή επιλογή, bars κατανομής και οι πέντε πρώτοι παίκτες της τρέχουσας κατάταξης. Η κατάταξη δημιουργείται από τον server κατά σκορ φθίνουσα και έπειτα όνομα για ισοβαθμίες.

Το `distribution` περιέχει τέσσερις μετρήσεις, μία ανά επιλογή. Οι αποσυνδεδεμένοι ή όσοι δεν απάντησαν δεν προσθέτουν επιλογή. Ο host πατά «Επόμενη ερώτηση» ή «Δες το βάθρο» μετά την τελευταία. Ο παίκτης περιμένει.

**Αρχεία:** `Game.tsx` για rendering, `symbols.ts` και `App.css` για bars/σήματα, `types.ts` για nullable feedback, `App.tsx` για invocation, `QuizHub.Next`, `GameStore.Reveal/State`. Το SQL γράφεται στην ολοκλήρωση, όχι σε κάθε results screen.

## Βάθρο και τελική κατάταξη — φάση `finished`

Το `GameView` δείχνει έως τρεις θέσεις βάθρου και πλήρη τελική κατάταξη. Το μήνυμα αποθήκευσης εμφανίζεται αφού ο server έχει ολοκληρώσει `SaveChangesAsync` και εκπέμψει `finished`.

Η προβολή δεν κάνει πρόσθετο fetch ιστορικού από τη SQL. Χρησιμοποιεί το τελικό `State` της session. Το «Πάμε για άλλο ένα» καλεί `leave()`, κλείνει τη σύνδεση, καθαρίζει τη συμμετοχή του tab και επιστρέφει στη βιβλιοθήκη.

**Αρχεία:** `Game.tsx`, `App.tsx`, `App.css`, `types.ts`, `QuizHub.Next/Finish`, `GameStore.Finish`, `QuizModels.cs`. **SQL:** μία εγγραφή `Results` ανά παίκτη.

## Επανασύνδεση και άγνωστη σελίδα

Η οθόνη επαναφοράς στο `/play`, όταν δεν υπάρχει ακόμη `State`, βρίσκεται στο `App.tsx`. Το ίδιο αρχείο εμφανίζει button χειροκίνητης επανασύνδεσης και fallback για άγνωστο route. Δεν υπάρχουν ξεχωριστά `Reconnect.tsx` ή `NotFound.tsx`.

Η αποκατάσταση προϋποθέτει ότι το tab έχει το token και ο server διατηρεί τη session. Αν το backend επανεκκινήσει, το PIN δεν ανακτάται από τη SQL. Η σωστή ενέργεια είναι νέο παιχνίδι, όχι ατελείωτα retries σε session που δεν υπάρχει.

# Από το κλικ μέχρι τη βάση: πλήρεις ροές

## Αποθήκευση νέου quiz

1. Ο χρήστης συμπληρώνει `Editor.tsx`. Το React state κρατά το περιεχόμενο και το draft effect κρατά το πρόχειρο τοπικά.
2. Η `save()` ελέγχει τίτλο και επιλογές και χρησιμοποιεί το Axios instance του `api.ts`.
3. Το Vite proxy προωθεί το `POST /api/quizzes` στον backend.
4. Το `Program.cs` δέχεται `QuizInput` και καλεί `QuizCatalog.Validate`.
5. Δημιουργούνται ID, owner token και τελικό `QuizDefinition`. Το JSON μπαίνει στο `QuizDocument.Content`.
6. Το `QuizDb` και ο Pomelo εισάγουν την εγγραφή στη MySQL.
7. Η απάντηση 201 επιστρέφει quiz/token. Το `rememberOwner()` κρατάει το token στον browser και το draft αφαιρείται.
8. Η βιβλιοθήκη ξαναφορτώνεται ή δημιουργείται live session αν επιλέχθηκε «Αποθήκευση & παίξε».

## Δημιουργία session και είσοδος παίκτη

1. Η βιβλιοθήκη καλεί `App.host(id)`.
2. Το REST endpoint φορτώνει το quiz και το `GameStore.Create` δημιουργεί παιχνίδι και PIN.
3. Το `App.connect` ανοίγει SignalR και καλεί `Watch` με host token.
4. Ο δεύτερος browser εκτελεί `Join` από τη φόρμα του `Game.tsx`.
5. Ο hub δημιουργεί `Player`, κρατάει το token και μεταδίδει lobby state και στους δύο browsers.
6. Ο host πατά έναρξη και ο server ορίζει την πρώτη ερώτηση και το deadline.

## Υποβολή απάντησης και τελική αποθήκευση

Το κουμπί επιλογής περνάει την πρόθεση του παίκτη στο `App.invoke`. Ο `QuizHub.Answer` αποκτά gate, κάνει checks και υπολογίζει πόντους. Δεν απαιτείται POST ανά απάντηση ούτε SQL query για να συγκριθεί η σωστή επιλογή: το quiz έχει ήδη φορτωθεί στη session.

Όταν απαντήσουν όλοι οι συνδεδεμένοι παίκτες, κλείνει ο γύρος. Εναλλακτικά κλείνει από timer ή host. Στο τελευταίο `Next`, το `GameStore.Finish` δημιουργεί εγγραφές `Results`. Μόνο αφού πετύχει η αποθήκευση γίνεται broadcast της τελικής φάσης.

## Πού θα αλλάξεις έναν κανόνα

Για βαθμολογία άλλαξε τον υπολογισμό στο `QuizHub.Answer`, όχι τα labels του frontend. Για όριο χρόνου άλλαξε validation στο `QuizCatalog` και τις επιλογές χρόνου στο `Editor`. Για νέο theme άλλαξε validation, theme picker, `Cover` και CSS μαζί. Για νέο δεδομένο στο event άλλαξε `GameStore.State`, το `types.ts` και την οθόνη που το χρησιμοποιεί.

# Browser storage, δικαιώματα και όρια

## Τρία διαφορετικά tokens

| Token | Αποθήκευση | Δικαίωμα |
|---|---|---|
| Owner token | SQL `Quizzes.OwnerToken` και browser `localStorage` | Επεξεργασία/διαγραφή αποθηκευμένου quiz. |
| Host token | In-memory `Game.HostToken` και `sessionStorage` | Έλεγχος συγκεκριμένου παιχνιδιού. |
| Player token | In-memory `Player.Token` και `sessionStorage` | Resume συγκεκριμένου παίκτη. |

Το owner token δεν είναι κωδικός βάσης. Το host token δεν είναι PIN. Ο player token δεν είναι SignalR ConnectionId. Η διάκριση αυτή αποφεύγει το μπέρδεμα ανάμεσα σε περιεχόμενο, εξουσία host και ταυτότητα συμμετοχής.

## Κλειδιά και διάρκεια ζωής

Το `quizjoy-owners` κρατά map από quiz ID σε owner token. Τα `quizjoy-draft:{path}` κρατούν μη αποθηκευμένο περιεχόμενο editor. Το `quizjoy-participation` στο session storage κρατά PIN, token και role για το tab.

Η MySQL δεν χάνει το quiz όταν καθαρίσει το localStorage, αλλά ο συγκεκριμένος browser χάνει το γνωστό owner token. Δεν υπάρχει σήμερα ανάκτηση μέσω λογαριασμού. Η αλλαγή browser origin, για παράδειγμα από localhost σε LAN IP, σημαίνει διαφορετικό storage. Έτσι τα «δικά μου quiz» δεν αναγνωρίζονται απαραίτητα από την άλλη διεύθυνση, παρότι εμφανίζονται στην κοινή βιβλιοθήκη.

## Reconnect έναντι restart

Το `withAutomaticReconnect` δοκιμάζει καθυστερήσεις 0, 1, 3, 5 και 10 δευτερολέπτων. Μετά την επανασύνδεση το `App.tsx` καλεί `Watch` ή `Resume` για να επανασυνδέσει την application identity. Η απλή επαναφορά WebSocket δεν αρκεί.

Το `OnDisconnectedAsync` θέτει `ConnectionId = null`, αλλά δεν αφαιρεί τον παίκτη. Έτσι επανέρχονται σκορ και απάντηση. Αν το process του backend χαθεί, χάνεται όλο το `GameStore`, και το resume token δεν μπορεί να επαναφέρει session από τη βάση.

## Τι προστατεύει η τρέχουσα έκδοση

Υπάρχουν server-side validation, host authorization, edit/delete authorization, απόρριψη διπλών ή καθυστερημένων απαντήσεων και προσωπικά State messages. Αυτά είναι ουσιαστικοί κανόνες, αλλά δεν ισοδυναμούν με ολοκληρωμένο authentication ή production security.

Τα owner tokens αποθηκεύονται ως τιμές στη βάση και στον browser. Η βιβλιοθήκη είναι δημόσια και τα πλήρη quiz περιέχουν τις σωστές επιλογές. Δεν έχουν προστεθεί rate limiting, λογαριασμοί, audit log ή anti-cheat μηχανισμοί. Για δημοσίευση χρειάζεται ξεχωριστή σχεδίαση αυτών των απαιτήσεων.

# UI/UX και σχεδιαστικές αποφάσεις

## Οπτική ταυτότητα

Η εφαρμογή χρησιμοποιεί μωβ βάση, φωτεινά call-to-action, λευκές κάρτες και τέσσερα διακριτά χρώματα απαντήσεων. Τα γεωμετρικά σχήματα δίπλα στις επιλογές βοηθούν ώστε η αναγνώριση να μη βασίζεται μόνο στο χρώμα.

Το όνομα, το λογότυπο και οι εικονογραφήσεις είναι Quizjoy. Δεν χρησιμοποιήθηκαν αρχεία branding του Kahoot. Η αναφορά αφορούσε learning-through-play και τη γενική λογική live quiz. Η συγκεκριμένη σελίδα Kahoot επέστρεψε 403 από το cloud, επομένως δεν έγινε επαληθευμένη pixel-by-pixel αντιγραφή.

## Responsive συμπεριφορά

Στο desktop ο editor έχει τρεις περιοχές. Σε μικρότερα πλάτη αλλάζει σε δύο στήλες και τελικά σε κατακόρυφη διάταξη. Η βιβλιοθήκη αλλάζει από τρεις κάρτες ανά σειρά σε δύο και μία. Η nav εμφανίζει mobile menu.

Στους browser ελέγχους εντοπίστηκε ότι ένα σταθερό πλάτος εικονογράφησης μεγάλωνε το grid. Διορθώθηκε με `minmax(0, 1fr)`, κατάλληλο `min-width` και προσαρμοζόμενο πλάτος. Ο έλεγχος οριζόντιας υπερχείλισης συγκρίνει με το επιλεγμένο viewport, όχι μόνο με ένα ήδη διευρυμένο `innerWidth`.

## Feedback και προσβασιμότητα

Οι φόρμες έχουν labels και κουμπιά με περιγραφικά ονόματα. Τα errors χρησιμοποιούν `role="alert"`. Τα selectable σωστά answers έχουν `aria-pressed`. Το modal δηλώνει dialog, κρατά keyboard focus μέσα του και το επιστρέφει μετά το κλείσιμο.

Οι ενδείξεις loading, disabled και reconnect διαχωρίζουν «περιμένω» από «πέτυχε». Το UI δεν εμφανίζει σωστή απάντηση όσο ο γύρος είναι ενεργός. Στα αποτελέσματα δίνει θετικό feedback χωρίς να αποκρύπτει ποια επιλογή ήταν σωστή.

Το CSS περιλαμβάνει `:focus-visible`, helper `.sr-only` και `prefers-reduced-motion`. Το κείμενο πάνω στο κίτρινο answer tile έγινε πιο σκούρο για καλύτερη αναγνωσιμότητα. Αυτά είναι συγκεκριμένες βελτιώσεις· δεν αποτελούν πιστοποίηση πλήρους συμμόρφωσης προσβασιμότητας.

**Αρχεία σχεδιασμού:** `index.css`, `App.css`, `Brand.tsx`, `symbols.ts`, `public/favicon.svg` και τα JSX των components.

# Περιβάλλον Mac, cloud και κινητού

## Τα τρία terminals

| Terminal | Διεργασία | Ένδειξη επιτυχίας |
|---|---|---|
| Βάση | MySQL 8.4 στη 3307 | `ready for connections`. |
| Backend | ASP.NET Core στη 5080 | `Now listening on...5080`. |
| Frontend | Vite στη 5173 | `Local` και, αν εκτίθεται, `Network`. |

Όταν επιστρέψει το `%`, η προηγούμενη foreground εντολή δεν εκτελείται πλέον. Το γεγονός ότι υπάρχουν τρία παράθυρα δεν σημαίνει ότι και οι τρεις υπηρεσίες λειτουργούν. Χρειάζεται να διαβάζονται οι τελευταίες γραμμές.

## Εκκίνηση της βάσης που δημιουργήσαμε

Η ακόλουθη εντολή αφορά το ήδη αρχικοποιημένο νέο data directory. Δεν είναι εντολή πρώτης αρχικοποίησης:

```bash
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

Το `--no-defaults` αποφεύγει ανεπιθύμητες ρυθμίσεις άλλης MySQL/MariaDB. Το διαφορετικό port, socket και data directory διαχωρίζουν τη νέα εγκατάσταση από την υπάρχουσα στη 3306. Το `--mysqlx=OFF` αποφεύγει δεύτερο X Protocol listener που δεν χρειάζεται η εφαρμογή.

Το `--initialize-insecure` χρησιμοποιήθηκε μόνο στην πρώτη δημιουργία και δημιούργησε αρχικό root χωρίς κωδικό. Δεν πρέπει να επαναλαμβάνεται σε υπάρχον data directory. Το PDF δεν αποθηκεύει προσωπικούς κωδικούς ούτε υποθέτει ότι ο root έχει συγκεκριμένο password.

## Σύνδεση backend

```bash
cd /path/to/quizjoy
export ConnectionStrings__Quiz='Server=127.0.0.1;Port=3307;Database=thesis;User=thesis_app;Password=YOUR_APP_PASSWORD'
dotnet restore backend
dotnet run --project backend --no-launch-profile --urls http://localhost:5080
```

Το `YOUR_APP_PASSWORD` είναι placeholder και πρέπει να αντικατασταθεί τοπικά. Αν μείνει αυτούσιο, ο server θα απορρίψει τη σύνδεση. Ο app user χρειάζεται δικαιώματα στην `thesis.*`, περιλαμβανομένης δημιουργίας του νέου πίνακα.

Το `--no-launch-profile` σημαίνει ότι δεν χρησιμοποιούνται οι launch profiles του `Properties/launchSettings.json`. Γι’ αυτό στα logs μπορεί να εμφανίζεται `Hosting environment: Production` στην τοπική εκτέλεση. Η ένδειξη δεν σημαίνει ότι έχει δημοσιευτεί η εφαρμογή στο internet.

## Frontend και κινητό

```bash
cd /path/to/quizjoy/frontend
npm ci
npm run dev -- --host 0.0.0.0
```

Το `npm ci` χρησιμοποιεί το lockfile και εγκαθιστά εξαρτήσεις. Χρειάζεται στην πρώτη εγκατάσταση και όταν αλλάζουν dependencies, όχι υποχρεωτικά σε κάθε εκκίνηση. Το frontend σε localhost μπορεί να χρησιμοποιηθεί στο Mac. Για κινητό χρησιμοποιούμε τη Network URL του Vite, π.χ. `http://192.168.1.10:5173`, με πραγματική IP του Mac.

Mac και κινητό πρέπει να είναι στο ίδιο προσβάσιμο LAN. Το `localhost` στο κινητό αναφέρεται στο κινητό, όχι στο Mac. Αν το Vite επιλέξει διαφορετική θύρα επειδή η 5173 είναι κατειλημμένη, χρησιμοποιούμε αυτή που αναφέρει. Το guest Wi-Fi ή το firewall μπορεί να εμποδίζει επικοινωνία μεταξύ συσκευών.

Η MySQL μπορεί να παραμείνει δεσμευμένη στο `127.0.0.1` και το backend στο localhost. Το Vite proxy αναλαμβάνει την προώθηση. Για πρόσβαση από διαφορετικά δίκτυα απαιτείται ξεχωριστή φιλοξενία/HTTPS· δεν αρκεί μια ιδιωτική LAN IP.

## Cloud scripts

Το `scripts/cloud-env.sh` ενεργοποιεί τις διαδρομές .NET και caches που χρησιμοποιήθηκαν στο `/workspace`. Δεν είναι script για το Mac. Το `scripts/start-db.sh` ξεκινά υπάρχον container `thesis-mysql` ή δημιουργεί νέο MySQL 8.4 με volume και loopback port 3306, και περιμένει readiness.

Το cloud setup χρησιμοποιεί development-only root χωρίς password. Δεν είναι προτεινόμενη παραγωγική ρύθμιση. Οι αποθηκευμένες οδηγίες cloud περιγράφουν επανεκκίνηση υπηρεσιών, επειδή ζωντανές διεργασίες δεν πρέπει να θεωρούνται ότι επιβιώνουν σε νέα task restoration.

# Έλεγχοι και διάγνωση προβλημάτων

## Build και στατικός έλεγχος

Το `dotnet build backend` ελέγχει compilation C#. Το `npm run build` εκτελεί `tsc -b` και production Vite build. Το `npm run lint` χρησιμοποιεί Oxlint με ρυθμίσεις στο `.oxlintrc.json`. Τα `tsconfig.app.json` και `tsconfig.node.json` διαχωρίζουν κώδικα browser από Vite config.

Αυτοί οι έλεγχοι είναι αναγκαίοι αλλά δεν αρκούν για live quiz. Δεν αποδεικνύουν ότι ο SQL χρήστης έχει δικαιώματα ή ότι ένας πραγματικός παίκτης μπορεί να απαντήσει.

## Integration tests — `smoke.mjs`

Το αρχείο εκτελείται με `npm run test:smoke` στο `frontend`. Κάνει πραγματικά HTTP requests και ανοίγει SignalR clients. Ελέγχει invalid quiz input, αποθήκευση/ενημέρωση, μη εξουσιοδοτημένα edit/delete, host authorization, start χωρίς παίκτες, duplicate name και invalid resume.

Στη συνέχεια παίζει δύο γύρους, επιβεβαιώνει ότι η live σωστή επιλογή είναι κρυφή, απορρίπτει δεύτερη και stale απάντηση, επανασυνδέει παίκτη με ίδιο token και περιμένει αυτόματο timeout τρίτου γύρου. Ολοκληρώνει τη session και ελέγχει την τελική κατάσταση.

Το προσωρινό quiz καθαρίζεται με το owner token. Τα τελικά δοκιμαστικά σκορ παραμένουν στον `Results`. Η απευθείας επιθεώρηση SQL έγινε ξεχωριστά, επειδή το τεστ ελέγχει τη ροή API/Hub και όχι κάθε SQL στήλη μέσω ανεξάρτητου DB client.

## Browser tests — `browser-check.cjs`

Το αρχείο χρησιμοποιεί Playwright/Chromium. Ανοίγει desktop viewport 1440×1000 και mobile viewport 390×844. Ελέγχει αναζήτηση, modal, focus restoration, συμπλήρωση editor, save-and-play, join παίκτη, answer feedback, refresh/resume, timeout, βάθρο και διαγραφή δημιουργημένου quiz.

Τα screenshots γράφονται στο `frontend/test-results`, που αγνοείται από το Git. Αν είναι εγκατεστημένος Chromium, ορίζεται `BROWSER_EXECUTABLE`. Διαφορετικά χρειάζεται εγκατάσταση browser με `npx playwright install chromium`.

Το `docs/VALIDATION.md` καταγράφει τα αποτελέσματα που επιβεβαιώθηκαν στις 8 Οκτωβρίου 2026. Η emulator δοκιμή δεν ισοδυναμεί με έλεγχο κάθε φυσικού κινητού. Η μεταγενέστερη επιβεβαίωση χρήστη στο Safari κινητού αφορά πραγματική τοπική χρήση, όχι πλήρη δια-browser test suite.

## Προβλήματα που αντιμετωπίσαμε

**Homebrew lock:** δύο παράλληλες εγκαταστάσεις διεκδικούσαν το ίδιο package. Περιμέναμε την ενεργή εγκατάσταση αντί να επαναλαμβάνουμε την ίδια εντολή.

**Αργή εγκατάσταση:** αρκετές εξαρτήσεις χτίστηκαν από source. Το `cmake --build` ήταν στάδιο μεταγλώττισης, όχι απλή καθυστέρηση download.

**Μη διαθέσιμο service definition:** το `brew services start mysql@8.4` δεν βρήκε service. Εξετάστηκε απευθείας εκκίνηση αντί να θεωρηθεί ότι η εγκατάσταση είναι έτοιμη υπηρεσία.

**Port 3306 κατειλημμένο:** το `sudo lsof` έδειξε ήδη τρέχουσα MySQL στο `/usr/local/mysql`. Επιλέχθηκε ξεχωριστή εγκατάσταση στη 3307, χωρίς επέμβαση στα παλιά δεδομένα.

**Κλείδωμα `ibdata1`:** δεύτερη διεργασία προσπάθησε να χρησιμοποιήσει ίδιο data directory. Δεν διαγράψαμε το αρχείο. Ελέγξαμε ποιος server ήδη λειτουργεί.

**Λάθος password ή δικαιώματα:** το `Access denied ... using password: YES` σχετίζεται με authentication, ενώ το `... to database 'thesis'` δείχνει δικαίωμα πρόσβασης στη βάση. Το `GRANT ALL PRIVILEGES ON thesis.*` διόρθωσε την πρόσβαση του app user.

**`zsh: command not found: ALTER`:** SQL εντολή γράφτηκε στο shell. Οι `ALTER USER` και `GRANT` εκτελούνται μετά από σύνδεση, στο `mysql>`.

**Κενή σελίδα στο 5080:** η θύρα είναι API και δεν υπάρχει UI route `/`. Το UI ανοίγει στο frontend 5173.

**Error βιβλιοθήκης:** το backend είχε σταματήσει λόγω connection string με placeholder password. Με σωστή τιμή και επιτυχή startup, η λίστα φορτώθηκε.

**Safari κινητού δεν συνδέεται:** χρησιμοποιήθηκε η Network URL και frontend bind `0.0.0.0`, με κοινό Wi-Fi. Δεν χρειάστηκε να εκτεθεί η MySQL στο δίκτυο.

## Σειρά διάγνωσης

Πρώτα ελέγχουμε αν το frontend λειτουργεί. Μετά ανοίγουμε `/api/health`, διαβάζουμε backend logs, ελέγχουμε `/api/quizzes` και τέλος τη live σύνδεση. Ένα γενικό UI error δεν δικαιολογεί διαγραφή βάσης ή αλλαγή κωδικού χωρίς στοιχεία.

# Συντήρηση, τεκμηρίωση και επόμενα βήματα

## Πώς ενημερώνεται το project

Ο κώδικας ανεβαίνει στο `main`. Για clone χρησιμοποιείται το Git και για απλό download το GitHub «Code → Download ZIP». Στην περίπτωση ZIP, κρατάμε αντίγραφο του προηγούμενου φακέλου αν περιέχει προσωπικές αλλαγές. Η MySQL βρίσκεται σε ξεχωριστό data directory και δεν αντικαθίσταται από νέο ZIP κώδικα.

Με αλλαγή dependencies εκτελούνται `dotnet restore` και `npm ci`. Το `.gitignore` αποκλείει `bin`, `obj`, `node_modules`, `dist`, test outputs και συγκεκριμένα τοπικά αρχεία. Δεν αποτελεί γενικό μηχανισμό εντοπισμού secrets: δεν πρέπει να αποθηκεύονται κωδικοί στα tracked `appsettings`.

## Προτεραιότητες εξέλιξης

Πρώτη ουσιαστική επέκταση είναι authentication και ownership ανά λογαριασμό. Ακολουθούν EF migrations και μόνιμα session IDs για reports. Μετά μπορούν να προστεθούν αναλυτικές απαντήσεις, εκπαιδευτικά στατιστικά, εικόνες στις ερωτήσεις και παραγωγική φιλοξενία.

Για πολλούς backend servers, το in-memory singleton δεν αρκεί. Θα χρειαστούν κοινή διαχείριση session state, κατάλληλη υποδομή SignalR/backplane και δοκιμές συμπεριφοράς σε failures. Για χρήση σε μεγάλη τάξη ή δημόσια υπηρεσία απαιτούνται επίσης μετρήσεις φορτίου και μελέτη πρόσβασης/ιδιωτικότητας.

## Διάκριση τεκμηρίωσης και ακαδημαϊκού κειμένου

Το PDF είναι τεχνική τεκμηρίωση του συγκεκριμένου project. Μπορεί να χρησιμοποιηθεί ως υλικό για συγγραφή πτυχιακής και παρουσίαση της υλοποίησης. Δεν υποκαθιστά τον κανονισμό του τμήματος, την επιστημονική βιβλιογραφία ή αξιολόγηση από επιβλέποντα. Οι παρακάτω επίσημες πηγές είναι προτεινόμενη συνέχεια μελέτης, όχι ισχυρισμός ότι όλες χρησιμοποιήθηκαν κατά την αρχική υλοποίηση.

# Παράρτημα Α: πλήρες ευρετήριο αρχείων

## Backend και κοινές ρυθμίσεις

| Αρχείο | Τι περιέχει / πότε το χρησιμοποιούμε |
|---|---|
| `global.json` | Επιλογή SDK 8.0.4xx· όταν ρυθμίζουμε toolchain. |
| `backend/Quiz.Api.csproj` | Target, nullable settings, Pomelo dependency. |
| `backend/Program.cs` | DI, CORS, DB startup, όλα τα REST endpoints, hub mapping. |
| `backend/Models/QuizModels.cs` | Records input/quiz/question, SQL entities και `QuizDb`. |
| `backend/Services/QuizCatalog.cs` | Featured quiz, validation, normalization, lookup και summaries. |
| `backend/Services/GameStore.cs` | `Player`, `Game`, session storage, State, broadcast, persistence και `GameClock`. |
| `backend/Hubs/QuizHub.cs` | Join/resume/host controls, answers, scoring και disconnect handling. |
| `backend/appsettings.json` | Βασικό logging και AllowedHosts. |
| `backend/appsettings.Development.json` | Development logging override. |
| `backend/Properties/launchSettings.json` | Τοπικά launch profiles· παρακάμπτονται με `--no-launch-profile`. |

## Frontend οθόνες και υποδομή

| Αρχείο | Τι περιέχει / πότε το χρησιμοποιούμε |
|---|---|
| `frontend/index.html` | HTML shell, root, ελληνική γλώσσα, metadata και entry script. |
| `frontend/src/main.tsx` | React mount και global CSS import. |
| `frontend/src/App.tsx` | Routes, navbar/footer, SignalR connection, global state και resume. |
| `frontend/src/api.ts` | Axios instance, errors και owner map browser storage. |
| `frontend/src/types.ts` | Συμβόλαια TypeScript για quiz, session state και participation. |
| `frontend/src/symbols.ts` | Κοινή σειρά σχημάτων των τεσσάρων απαντήσεων. |
| `frontend/src/components/Brand.tsx` | `Brand` και `Cover` επαναχρησιμοποιούμενα γραφικά. |
| `frontend/src/components/Landing.tsx` | Αρχική marketing/εισαγωγική οθόνη. |
| `frontend/src/components/Library.tsx` | Βιβλιοθήκη, αναζήτηση, preview modal και delete. |
| `frontend/src/components/Editor.tsx` | Create/edit/copy, draft, ερωτήσεις και save. |
| `frontend/src/components/Game.tsx` | `Join` και όλες οι live φάσεις του `GameView`. |
| `frontend/src/index.css` | Tailwind import, reset, typography, inputs και focus. |
| `frontend/src/App.css` | Συγκεκριμένες οθόνες, themes, responsive layout και animations. |
| `frontend/public/favicon.svg` | Εικονίδιο browser tab της εφαρμογής. |
| `frontend/vite.config.ts` | React/Tailwind plugins και HTTP/WebSocket proxy. |
| `frontend/package.json` | Dependencies και scripts dev/build/lint/tests. |
| `frontend/package-lock.json` | Ακριβείς npm dependency resolutions για `npm ci`. |
| `frontend/tsconfig.json` | Σύνδεση επιμέρους TypeScript projects. |
| `frontend/tsconfig.app.json` | Ρυθμίσεις compiler για React/browser. |
| `frontend/tsconfig.node.json` | Ρυθμίσεις compiler για Vite configuration. |
| `frontend/.oxlintrc.json` | Rules και plugins στατικού ελέγχου. |
| `frontend/.gitignore` | Frontend caches, outputs, logs και τοπικά αρχεία. |

## Έλεγχοι, scripts και docs

| Αρχείο | Ρόλος |
|---|---|
| `frontend/smoke.mjs` | Πραγματικοί έλεγχοι REST/SignalR. |
| `frontend/browser-check.cjs` | End-to-end browser checks και screenshots. |
| `scripts/cloud-env.sh` | Περιβάλλον εργαλείων/caches του cloud. |
| `scripts/start-db.sh` | Docker MySQL startup και readiness στο cloud. |
| `.gitignore` | Αγνοεί build/dependency/test outputs και συγκεκριμένα τοπικά αρχεία. |
| `README.md` | Κεντρικές οδηγίες, capabilities, αρχιτεκτονική και περιορισμοί. |
| `frontend/README.md` | Σύντομες οδηγίες και οργάνωση frontend. |
| `docs/VALIDATION.md` | Καταγεγραμμένο αποτέλεσμα επαλήθευσης redesign. |
| `docs/screenshots/home.png` | Στιγμιότυπο αρχικής. |
| `docs/screenshots/studio.png` | Στιγμιότυπο editor. |
| `docs/screenshots/player-mobile.png` | Στιγμιότυπο live mobile προβολής. |
| `docs/documentation/Quizjoy-Documentation.md` | Επεξεργάσιμο κείμενο αυτού του PDF. |
| `docs/documentation/Quizjoy-Documentation.pdf` | Τελική αναγνώσιμη τεκμηρίωση. |
| `docs/documentation/template.html` | Εξώφυλλο, περιεχόμενα και τυπογραφία εκτύπωσης. |
| `docs/documentation/build_pdf.cjs` | Pandoc/Chromium pipeline δημιουργίας του PDF. |
| `docs/documentation/README.md` | Οδηγίες ενημέρωσης και αναδημιουργίας του PDF. |

# Παράρτημα Β: γλωσσάρι και επίσημες πηγές

## Γλωσσάρι

**API:** interface μέσω του οποίου το frontend ζητά ή αλλάζει δεδομένα στον server. **Endpoint:** συγκεκριμένη HTTP διαδρομή και μέθοδος. **DTO:** τύπος δεδομένων που μεταφέρεται μεταξύ client/server. **ORM:** αντιστοίχιση αντικειμένων εφαρμογής με SQL εγγραφές. **DbContext:** EF μονάδα πρόσβασης και παρακολούθησης δεδομένων.

**Hub:** σημείο εισόδου real-time επικοινωνίας SignalR. **Session:** ένα συγκεκριμένο live παιχνίδι. **State:** η τρέχουσα προβολή της session που λαμβάνει ο client. **Token:** τιμή που αποδεικνύει συγκεκριμένο δικαίωμα ή ταυτότητα. **Semaphore:** μηχανισμός ελεγχόμενης πρόσβασης σε κοινό mutable state.

**SPA:** εφαρμογή που αλλάζει οθόνες μέσα στο ίδιο HTML shell. **Component:** επαναχρησιμοποιούμενο τμήμα React UI. **Props:** δεδομένα/callbacks από γονικό component. **Hook:** React μηχανισμός για state, effects και references. **Proxy:** ενδιάμεση προώθηση HTTP/WebSocket αιτημάτων.

**localhost:** η συσκευή στην οποία εκτελείται ο browser ή η εντολή. **LAN IP:** διεύθυνση στο τοπικό δίκτυο. **Migration:** ελεγχόμενη έκδοση αλλαγής schema. **Integration test:** έλεγχος συνεργασίας πραγματικών συστατικών. **End-to-end test:** έλεγχος πλήρους ροής από το UI.

## Πηγές για περαιτέρω μελέτη

- ASP.NET Core: <https://learn.microsoft.com/aspnet/core/>
- ASP.NET Core SignalR: <https://learn.microsoft.com/aspnet/core/signalr/introduction>
- Entity Framework Core: <https://learn.microsoft.com/ef/core/>
- Pomelo MySQL provider: <https://github.com/PomeloFoundation/Pomelo.EntityFrameworkCore.MySql>
- MySQL 8.4 manual: <https://dev.mysql.com/doc/refman/8.4/en/>
- React documentation: <https://react.dev/learn>
- TypeScript handbook: <https://www.typescriptlang.org/docs/handbook/intro.html>
- Vite configuration: <https://vite.dev/config/>
- Tailwind CSS: <https://tailwindcss.com/docs>
- Axios: <https://axios-http.com/docs/intro>
- Playwright: <https://playwright.dev/docs/intro>

Οι ακριβείς εξαρτήσεις της εφαρμογής τεκμηριώνονται στα project manifests και lockfile. Οι οδηγίες τρίτων μπορεί να εξελιχθούν ανεξάρτητα από την έκδοση που περιγράφει αυτό το PDF.
