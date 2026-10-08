# Quizjoy frontend

React + TypeScript + Vite. Δες το [κεντρικό README](../README.md) για εκκίνηση backend/MySQL και πλήρη ροή παιχνιδιού.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Το Vite προωθεί `/api` και `/hubs` στον backend στη θύρα 5080. Η πλοήγηση χρησιμοποιεί hash routes ώστε να μην απαιτείται πρόσθετη ρύθμιση server για τις σελίδες.

Οι οθόνες χωρίζονται σε `Landing`, `Library`, `Editor`, `Join` και `GameView`. Τα shared API/types και τα σύμβολα απαντήσεων βρίσκονται στα `api.ts`, `types.ts`, `symbols.ts`.

Η οπτική ταυτότητα και οι εικονογραφήσεις είναι πρωτότυπες. Δεν απαιτούνται εξωτερικές υπηρεσίες εικόνων ή γραμματοσειρών.
