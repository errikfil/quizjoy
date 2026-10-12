# Τεχνική τεκμηρίωση Quizjoy

- `Quizjoy-Documentation.pdf`: τελικό ελληνικό PDF.
- `Quizjoy-Documentation.md`: επεξεργάσιμο κείμενο, με πραγματικά αρχεία και λειτουργίες.
- `template.html`: εξώφυλλο και CSS εκτύπωσης.
- `build_pdf.cjs`: μετατροπή Markdown → HTML μέσω Pandoc και HTML → PDF μέσω Playwright/Chromium.
- `Quizjoy-Documentation.html`: παράγεται κατά το build και αγνοείται από Git.

Αναδημιουργία από το root του repository, με Pandoc, frontend dependencies και Playwright Chromium διαθέσιμα:

```sh
node docs/documentation/build_pdf.cjs
```

Αν χρησιμοποιείς ήδη εγκατεστημένο Chromium, όρισε τη διαδρομή του στο `BROWSER_EXECUTABLE`. Αυτά τα εργαλεία χρειάζονται μόνο για αναδημιουργία PDF, όχι για να τρέξει το Quizjoy. Δεν προστίθενται PDF dependencies στο backend ή στη βάση.

Το κείμενο τεκμηριώνει το application commit `fd5fe90`. Με αλλαγή κώδικα, ενημέρωσε πρώτα το Markdown και το version label στο εξώφυλλο και μετά αναδημιούργησε το PDF.
