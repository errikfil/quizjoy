# Quizjoy

Quizjoy is a live quiz web app I developed for my Informatics thesis at the University of Piraeus. The idea is simple: a host starts a quiz, players join with a PIN from their phones and everyone answers the same questions in real time.

![Quizjoy home page](docs/screenshots/home.png)

## What it does

- Create and edit quizzes with four answer choices and a time limit.
- Browse and copy quizzes from the shared library.
- Host a live game and let players join using a six-digit PIN.
- Start and close each question, see the results and view the leaderboard.
- Reconnect to a game after refreshing the page.

The interface is in Greek and works on desktop and mobile browsers.

## Screenshots

| Quiz editor | Mobile player |
| --- | --- |
| ![Quiz editor](docs/screenshots/studio.png) | ![Mobile question screen](docs/screenshots/player-mobile.png) |

## How it works

The frontend is built with React, TypeScript and Tailwind CSS. The backend uses ASP.NET Core (.NET 8) and Entity Framework Core with MySQL. I used SignalR to keep the host and player screens in sync during a game.

The backend handles the timer, accepts answers and calculates scores. Quizzes and final scores are stored in MySQL, while active games are kept in memory.

## Run it locally

You'll need .NET 8, Node.js 24 and MySQL 8.4.

```bash
git clone https://github.com/errikfil/quizjoy.git
cd quizjoy
```

Follow the [local setup guide](docs/LOCAL_SETUP.md) to configure the database, start the API and run the frontend. Then open the app in two browser tabs: one as the host and one as a player.

## What's next

This is a thesis project, not a hosted service. Before deploying it publicly, it needs user accounts, better protection of quiz answers and rate limiting. The existing game flow is tested with Playwright and API integration tests.

For more details, see the [technical notes](docs/TECHNICAL_NOTES.md) or the full [thesis documentation in Greek](docs/documentation/Quizjoy-Documentation.md).
