# Technical notes

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Axios |
| Backend | C#, ASP.NET Core (.NET 8), Entity Framework Core |
| Real-time communication | SignalR |
| Database | MySQL 8.4, Pomelo EF Core provider |
| Testing | Oxlint, API/SignalR integration tests, Playwright |

## Architecture

```mermaid
flowchart LR
    H[Host browser] -->|REST| API[ASP.NET Core API]
    H <-->|SignalR| Hub[QuizHub]
    P[Player browser] <-->|SignalR| Hub
    Hub --> Game[GameStore / GameClock]
    API --> EF[EF Core]
    Game --> EF
    EF --> DB[(MySQL)]
```

The REST API manages quizzes and creates live sessions. SignalR synchronizes the game state across browser clients. The server validates answer submissions, controls deadlines and calculates scores; the client does not decide which answers are accepted. A per-game semaphore serializes state changes. Saved quizzes and final results persist in MySQL; active sessions remain in memory.

## Project scope

Quizjoy is an academic project designed for local development, not a production-ready public service. The shared library exposes quiz answers through its detail endpoint to support copying. Host and owner permissions use temporary tokens rather than full user accounts. There is no request rate limiting or distributed session storage. Restarting the backend clears active games.

Future improvements include account-based ownership, protected question sets, rate limiting, EF Core migrations, deployment over HTTPS and load testing.

