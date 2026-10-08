# Thesis Live Quiz

Αρχικό full-stack demo για πτυχιακή: ASP.NET Core 8, SignalR, EF Core/Pomelo, MySQL 8.4, React/TypeScript, Tailwind CSS και Axios.

## Εκκίνηση

Χρειάζεσαι .NET SDK 8, Node.js 22.12+ (προτείνεται 24 LTS), MySQL 8.4 και Git. Στο Mac με 8 GB RAM μπορείς να τρέξεις MySQL απευθείας, χωρίς Docker Desktop. Η εφαρμογή περιμένει database `thesis`. Όρισε `ConnectionStrings__Quiz` στο shell του backend για δικό σου χρήστη/κωδικό· μην αποθηκεύεις credentials στο Git.

Στο cloud, από `/workspace/thesis`, εκτέλεσε `source scripts/cloud-env.sh` και `bash scripts/start-db.sh`. Η βάση του cloud είναι αποκλειστικά για development, με root χωρίς password και port δεσμευμένο στο loopback.

```sh
dotnet restore backend
dotnet run --project backend --no-launch-profile --urls http://localhost:5080
```

Σε δεύτερο terminal:

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Άνοιξε το frontend τοπικά, δημιούργησε demo quiz ως host και μπες από δεύτερο browser/tab με το PIN και όνομα. Ξεκίνα την ερώτηση και ολοκλήρωσε το παιχνίδι για αποθήκευση αποτελεσμάτων.

## Έλεγχοι

```sh
dotnet build backend
cd frontend
npm run build
node smoke.mjs
```

Το smoke test χρειάζεται backend και MySQL σε λειτουργία. Ελέγχει δύο SignalR clients, PIN join, host authorization, live ερώτηση, σκορ, απόρριψη διπλής απάντησης και ολοκλήρωση. Τα αποτελέσματα αποθηκεύονται στον πίνακα `Results`.

## Τρέχον εύρος

Μία demo ερώτηση, in-memory sessions και αποθήκευση τελικών αποτελεσμάτων. Οι sessions χάνονται με restart του backend. Δεν υπάρχουν ακόμη λογαριασμοί, quiz editor, χρονόμετρο, reconnect/resume, cleanup sessions ή production deployment. Το host token είναι προσωρινό δικαίωμα ελέγχου της session. Το `EnsureCreated` χρησιμοποιείται μόνο για το αρχικό demo· πριν την εξέλιξη του schema χρειάζονται EF migrations.

Επόμενα βήματα: μοντέλο quiz/ερωτήσεων και editor, πολλαπλοί γύροι και timer, διαχείριση αποσύνδεσης, authentication και ολοκληρωμένα tests/UI UX.
