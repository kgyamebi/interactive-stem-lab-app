# Interactive STEM Lab

A mechanics lab where the student **seals a prediction before the bench reports the measurement**, so the number a teacher marks is the number the student committed to, not one typed after seeing the result.

| | Link | What it has |
| --- | --- | --- |
| **Full app** | https://web-production-dd399133.up.railway.app | Accounts, classes, sealed predictions, marks |
| **Open benches** | https://kgyamebi.github.io/interactive-stem-lab/ | The simulations only: no accounts, no marks |

## Contents

- [The problem](#the-problem)
- [Who it serves](#who-it-serves)
- [The workflow](#the-workflow)
- [Laboratories](#laboratories)
- [Quick start](#quick-start)
- [Docker](#docker)
- [Configuration reference](#configuration-reference)
- [Production](#production)
- [Accounts and access](#accounts-and-access)
- [Backups](#backups)
- [Accessibility](#accessibility)
- [Where things live](#where-things-live)
- [Contributing](#contributing)

## The problem

In a mechanics class, a student can slide the controls until the figure falls inside the answer band, then write that figure down. The prediction and the measurement are the same act, so the lab never shows whether the model was understood.

Interactive STEM Lab splits those acts. The student writes the number first and seals it. The bench then reports the measurement. The teacher marks the sealed number.

## Who it serves

| Person | What they need |
| --- | --- |
| **Student** | A place to seal a prediction, run the bench, and hand that sealed number to a class. |
| **Teacher** | The twelve weeks posted once, best and latest kept apart, a revision when a sitting should be redone, and a mark export. |
| **Guest** | Any bench, with no account. Saving a preset or joining a class waits until sign-in. |

Each course week also names a person outside the classroom who has to make that same kind of decision: a groundskeeper opening a sprinkler, a surveyor on a slope, a technician dropping a handset, a clockmaker choosing a mass, two students with carts. The sentence appears on the course page and on the bench when the week is open.

- Week text lives in `data/cases.php`.
- `data/sittings.php` holds one worked hand-in per week, recomputed by the tests from the formulas. These rows are examples, not records from a real class.

## The workflow

1. **Guest:** opens a bench and runs it. Nothing is saved.
2. **Student seals:** writes an idea and a number. Until that seal, the measured digits stay closed.
3. **Student launches:** the bench reports the measurement. The sealed number is the one that can be marked.
4. **Student hands in:** joins a class with the teacher's code and submits the sitting.
5. **Teacher:** posts the twelve weeks, compares best with latest, pauses or anonymizes the board, asks for a revision, and exports the marks.
6. **Administrator:** activates accounts and reads lab-wide runs. An administrator does not replace the teacher's mark.

## Laboratories

Ten benches are included. Five are open demos on the home page. Six are used by the twelve-week course (projectile motion is both). Sorting and search are not course weeks.

| Bench | Controls | What you see | Course | Open demo |
| --- | --- | --- | :---: | :---: |
| Projectile motion | Angle, velocity, gravity | Cannon, predicted parabola, glowing shell, time / height / range | ✓ | ✓ |
| Orbital mechanics | Click or Add planet, star mass | Planets orbit with gravity; mass changes reshape the paths | | ✓ |
| Ideal gas | Temperature, molecule count | Hundreds of particles; hotter gas hits the walls harder | | ✓ |
| Sorting | Bubble, insertion, or quick sort; size; speed | Bars compare, swap, and settle into place | | ✓ |
| Search | Linear or binary search, target, size, speed | Cells are checked, eliminated, or marked found | | ✓ |
| Range on a slope | Angle, speed, incline | Landing measured along the slope, and the gap against flat ground | ✓ | |
| The bounce | Drop, restitution | The next apex, then the second apex | ✓ | |
| Energy | Mass, speed, height | Total energy, and the frictionless apex | ✓ | |
| The spring | Mass, stiffness, amplitude | Period, and the energy stored in the pull | ✓ | |
| A straight collision | Two masses, two speeds, restitution | The second speed, including the shared speed when the masses stick | ✓ | |

Each course week shows its aim, its band, and the assumption in force before a prediction is sealed.

## Quick start

**Requirements**

- PHP 8.2 or newer with `pdo_mysql`
- MySQL 8 or MariaDB 10.5+
- Optional: Redis (`phpredis`) for session storage and preset cache. Without it, sessions stay in MySQL and the cache uses files.
- Optional: Docker, for the compose stack

**1. Configure**

```bash
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Edit `.env`:

- `APP_SECRET` must be at least 32 characters.
- `ADMIN_PASSWORD` needs 10 or more characters, including a letter and a number.
- Keep `ENFORCE_HTTPS=false` for `php -S`.

**2. Create the database, schema, and admin account**

```bash
mysql -u root -p -e "CREATE DATABASE stemlab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php scripts/setup-db.php
php scripts/seed-admin.php
```

**3. Start the server**

```bash
php -S localhost:8080 -t public public/router.php
```

Open `http://localhost:8080`. Register a student, or sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**Tests**

```bash
php tests/run.php           # unit tests, no MySQL needed
php tests/integration.php   # needs the database: creates a student, saves a preset,
                            # logs a projectile run, then deletes that data
```

## Docker

Put the values Compose interpolates in `.env`: `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_SECRET`. Compose points the app at the `db` and `redis` services.

```bash
docker compose up --build
```

- The site listens on `http://localhost:8080`.
- The entrypoint waits for MySQL, applies `sql/schema.sql`, and seeds the admin account.
- `GET /health.php` returns 200 when the database answers `SELECT 1`.

The default image does not compile the Redis PHP extension. Session rows stay in MySQL, which is enough for more than one app container behind a load balancer. Install `phpredis` and set `SESSION_DRIVER=redis` to take session reads off the database. Preset lists fall back to files if Redis is unreachable.

## Configuration reference

| Variable | Purpose |
| --- | --- |
| `APP_ENV` | Set to `production` in production. |
| `APP_SECRET` | At least 32 characters. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First administrator account. Password: 10+ characters with a letter and a number. |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_ROOT_PASSWORD` | Database credentials (Compose). |
| `DB_PERSISTENT` | Leave `false` unless the pool is understood. Persistent PDO connections are per PHP worker, not a shared pool. |
| `DB_SLOW_MS` | Queries slower than this are logged as `db.slow_query`. |
| `ENFORCE_HTTPS` | `true` in production; `false` for local `php -S`. |
| `TRUST_PROXY` | `true` when TLS ends at Nginx or a load balancer. |
| `SESSION_DRIVER` | `database` (default for multi-server), `redis`, or `files`. `files` is for local `php -S` only. |
| `ASSET_CDN_URL` | CDN that pulls `/assets/`. |
| `SENTRY_DSN`, `SENTRY_RELEASE` | Ship exceptions to Sentry. |
| `METRICS_SAMPLE_RATE` | Share of requests sampled for latency (default 0.2 outside the example file). |
| `SECURITY_CONTACT` | Address published in `public/.well-known/security.txt`. |
| `BACKUP_PASSPHRASE` | Encrypts backup dumps. |

## Production

1. Set `APP_ENV=production`, `ENFORCE_HTTPS=true`, and `TRUST_PROXY=true` when TLS ends at Nginx or the load balancer.
2. Load secrets from the environment or a vault. Do not commit `.env`.
3. Use `deploy/nginx/stemlab.conf` or `deploy/apache/stemlab.conf`. Both redirect HTTP to HTTPS and keep the document root on `public/`.
4. Copy `deploy/php/php.ini` into the PHP-FPM pool. `opcache.validate_timestamps=0` means you must reload PHP after each release.
5. Enable binary logs with `deploy/mysql/binlog.cnf` for point-in-time recovery.
6. Set `ASSET_CDN_URL`. `asset()` appends a file-mtime query string so edge caches can keep CSS and JS for a week.
7. Set `SENTRY_DSN` and `SENTRY_RELEASE`. The app posts a Sentry store payload itself, so the SDK is optional.
8. Point uptime checks, Slack, email, or PagerDuty at `https://your-host/health.php`. A database failure returns HTTP 503.
9. Roll forward with `deploy/rollout.sh`: apply the additive schema, reload PHP-FPM, then shift traffic after the health check. Keep the previous release directory for rollback.

**Observability**

- Sampled request latency lands in `request_metrics`. The admin page shows average, p95, and p99 for the latest samples.
- Logs are JSON lines in `storage/logs/app.log` with timestamp, level, message, request id, user, and role. Passwords, tokens, and secrets are redacted.
- Request metrics older than 14 days are pruned by the app.

## Accounts and access

| Role | Can do |
| --- | --- |
| Guest | Run all ten simulations. Cannot save presets, log runs, or join a class. |
| Student | Save and delete own presets, log runs, read own history, edit profile, join a class, and seal a marked check. |
| Teacher | Open a class, share its join code, post the twelve-week course, pause or anonymize the class, and export marks. |
| Admin | Everything a student can do, plus activate or deactivate members and read lab-wide runs and latency. |

The last active administrator cannot be deactivated.

**Security**

- Passwords use `password_hash()` / `password_verify()`.
- Login is throttled: 8 failures per email and 30 per IP in 15 minutes.
- State-changing forms require a session CSRF token.
- Queries go through PDO prepared statements.
- Pages send a Content-Security-Policy, `X-Frame-Options: DENY`, `X-Content-Type-Options`, and Referrer-Policy, plus HSTS on HTTPS.

## Backups

`scripts/backup.sh` (or `scripts/backup.ps1`) writes an AES-256-CBC dump using `BACKUP_PASSPHRASE`. Schedule it daily. Restore with:

```bash
scripts/restore.sh path/to/file.sql.enc
```

The shell script deletes dumps older than 30 days.

**Practice a restore:** take a backup, note a preset row, drop and recreate the schema, run the restore script, and confirm the row is back.

**Point-in-time recovery:** restore the newest dump, then replay binary logs with `mysqlbinlog --start-datetime=...` up to the moment you need.

## Accessibility

- Controls are native inputs and buttons with visible `:focus-visible` outlines.
- Canvas regions have text alternatives and an `aria-live` summary.
- Color is always paired with a label (comparing, swapping, sorted, checking, eliminated, found).
- Continuous simulations start paused when the visitor asks for reduced motion.

**Access menu** (in the header, stored per browser):

- Interface language: English, French, or Spanish
- Text size, contrast, a more readable typeface, underlined links, larger targets
- A visible number readout
- Reduced or allowed canvas motion

Course sentences and marked numbers stay in English and metres, so a sealed check means the same thing in every language. Feet can be shown beside the metres without replacing them.

## Where things live

| Concern | Where |
| --- | --- |
| Course weeks, worked hand-ins | `data/cases.php`, `data/sittings.php` |
| HTTPS redirect, HSTS, gzip, PHP-FPM, asset cache | `deploy/nginx/stemlab.conf`, `deploy/apache/stemlab.conf` |
| CSP, CSRF, sessions, RBAC | `src/Headers.php`, `src/Csrf.php`, `src/SessionManager.php`, `src/Rbac.php` |
| Secrets | `.env` / process environment via `src/Env.php` |
| Schema, indexes, roles | `sql/schema.sql` |
| Presets, runs, consent, health | `public/api/presets.php`, `public/api/runs.php`, `public/api/consent.php`, `public/health.php` |
| Cache | `src/Cache.php` (Redis, otherwise files) and `Cache-Control` on responses |
| CI | `.github/workflows/ci.yml` |
| Logs, Sentry, latency | `src/Logger.php`, `src/SentryClient.php`, `src/Metrics.php` |
| SEO and consent | `public/robots.php`, `public/sitemap.php`, `templates/legal/`, cookie banner in `templates/layout.php` |
| Errors | `src/ErrorHandler.php`, `templates/errors/`, `public/errors/500.html` |

## Contributing

Five people share the work on this lab evenly. Who owns which benches, weeks, and areas is in [CONTRIBUTING.md](CONTRIBUTING.md).
