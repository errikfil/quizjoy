# Quizjoy

A real-time quiz web application for classrooms, university courses and group activities. I started Quizjoy as part of my Informatics thesis to explore full-stack development, real-time communication and responsive UI design.

![Quizjoy home page](docs/screenshots/home.png)

## Features

- Create and edit quizzes with 1–30 questions, four answer choices and a configurable time limit.
- Browse a shared quiz library, preview questions and copy existing quizzes.
- Host live games with a six-digit PIN and join from a desktop or mobile browser.
- Control question rounds, view live answer counts and close voting from the host screen.
- Server-side countdown, speed-based scoring, answer distribution and leaderboard.
- Reconnect to an active game after a page refresh or connection interruption.
- Store quizzes and final scores in MySQL.

The current interface is in Greek.

## Screenshots

| Quiz editor | Mobile player |
| --- | --- |
| ![Quiz editor](docs/screenshots/studio.png) | ![Mobile question screen](docs/screenshots/player-mobile.png) |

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

## Run locally

**Requirements:** .NET SDK 8.0.419 or a later patch in the 8.0.4xx feature band, Node.js 24 and MySQL 8.4 (native or Docker).

Clone the repository after obtaining access:

```bash
git clone https://github.com/errikfil/quizjoy.git
cd quizjoy
```

### 1. Database

Use a running MySQL server. Create a database named `thesis` and a dedicated application user with privileges on that database, not a root account. For example, from a MySQL administrative session:

```sql
CREATE DATABASE IF NOT EXISTS thesis CHARACTER SET utf8mb4;
CREATE USER 'thesis_app'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON thesis.* TO 'thesis_app'@'localhost';
```

Replace the placeholder with your own strong password; use your existing application account instead if already configured. MySQL should be reachable at `127.0.0.1:3306` (adjust the port if your setup differs). The API creates the required tables on startup.

Alternatively, use the development-only Docker script from the repository root in Bash:

```bash
read -rs -p 'MySQL root password: ' MYSQL_ROOT_PASSWORD; echo
read -rs -p 'MySQL app password: ' MYSQL_PASSWORD; echo
export MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
bash scripts/start-db.sh
unset MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
```

Use distinct strong passwords and retain them securely for later starts of the same volume. The script uses a new container and volume and binds MySQL to localhost. If an old `thesis-mysql` container already uses port 3306, stop it first; do not delete its volume. Existing data is not automatically migrated. Docker administrators can read container environment variables.

### 2. Backend

From the repository root in Bash:

```bash
read -rs -p 'MySQL app password: ' DB_PASSWORD; echo
export ConnectionStrings__Quiz="Server=127.0.0.1;Port=3306;Database=thesis;User=thesis_app;Password=$DB_PASSWORD"
unset DB_PASSWORD
dotnet restore backend
dotnet run --project backend --no-launch-profile --urls http://localhost:5080
```

The example assumes a password containing no connection-string delimiters (e.g. a randomly generated hexadecimal password). Adjust the connection string to your database configuration. Never commit credentials. For an existing native MySQL installation on port 3307, keep that port and the existing app account.

### 3. Frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open [http://localhost:5173](http://localhost:5173). To try a game, create or select a quiz, host it, open another browser tab, enter the PIN and join as a player. Starting a question on the host screen enables voting on the player screen.

For testing on another device on a trusted local network, bind Vite to `0.0.0.0` and open the computer's LAN address on that device. Keep the database bound to localhost. This is not a public deployment.

## Tests

```bash
dotnet build backend
cd frontend
npm run build
npm run lint
npm run test:smoke

# With the frontend and backend already running:
npx playwright install chromium
npm run test:browser
```

The smoke test requires MySQL and the running API. It covers API validation, ownership checks, host permissions, scoring, duplicate/late answers, reconnects and timeout. Browser tests cover the editor and desktop/mobile game flow. Test sessions may leave final score records; use a development database.

See [validation notes](docs/VALIDATION.md) for the recorded test results from the original application version. Those tests have not yet been rerun on the security-hardening branch.

## Project scope

Quizjoy is an academic project designed for local development, not a production-ready public service. The shared library exposes quiz answers through its detail endpoint to support copying. Host and owner permissions use temporary tokens rather than full user accounts. There is no request rate limiting or distributed session storage. Restarting the backend clears active games.

Future improvements include account-based ownership, protected question sets, rate limiting, EF Core migrations, deployment over HTTPS and load testing.

## Documentation

The [technical documentation](docs/documentation/Quizjoy-Documentation.md) (Greek) describes the original application architecture and implementation in more detail. Use this README for the current database setup.
