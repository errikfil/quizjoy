# Running Quizjoy locally

**Requirements:** .NET SDK 8.0.419 or a later patch in the 8.0.4xx feature band, Node.js 24 and MySQL 8.4 (native or Docker).

Clone the repository:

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

See [validation notes](VALIDATION.md) for the original test results and [GitHub Actions](https://github.com/errikfil/quizjoy/actions) for the latest automated checks.

