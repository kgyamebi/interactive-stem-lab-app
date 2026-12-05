# Interactive STEM Lab

## The problem

In a mechanics class, a student can slide the controls until the figure falls inside the answer band, then write that figure down. The prediction and the measurement are the same act, so the lab never shows whether the model was understood.

Interactive STEM Lab splits those acts. The student writes the number first and seals it. The bench then reports the measurement. The teacher marks the sealed number, not a number typed after the result is visible.

## Who it serves

| Person | What they need |
| --- | --- |
| The student | A place to seal a prediction, run the bench, and hand that sealed number to a class. |
| The teacher | The twelve weeks posted once, best and latest kept apart, a revision when a sitting should be redone, and a mark export. |
| The guest | Any bench, with no account. Saving a preset or joining a class waits until sign-in. |

Each course week also names a person outside the classroom who has to make that same kind of decision: a groundskeeper opening a sprinkler, a surveyor on a slope, a technician dropping a handset, a clockmaker choosing a mass, two students with carts. The sentence is on the course page and on the bench when the week is open. The data lives in `data/cases.php`. `data/sittings.php` holds one worked hand-in per week, recomputed by the tests from the formulas. Those rows are examples, not records from a real class.

The app that stores accounts and marks is https://web-production-dd399133.up.railway.app. The benches, without accounts or marks, are https://kgyamebi.github.io/interactive-stem-lab/.

## The workflow

1. A guest opens a bench and runs it. Nothing is saved.
2. A student seals an idea and a number. Until that seal, the measured digits stay closed.
3. The student launches. The bench reports the measurement. The sealed number is the one that can be marked.
4. The student joins a class with the teacher's code and hands the sitting in.
5. The teacher posts the twelve weeks, compares best with latest, pauses or anonymizes the board, asks for a revision, and exports the marks.
6. An administrator activates accounts and reads lab-wide runs. An administrator does not replace the teacher's mark.

Ten benches are in the app. Five stay on the home page as open demos: projectile motion, orbits, the ideal gas, sorting, and search. The course uses projectile motion and five more: range on a slope, the bounce, energy, the spring, and a straight collision. Sorting and search are not course weeks.

## The team

Five people carry this lab. Kofi Gyamebi wrote the laboratories, the twelve-week course, the class tools, and this repository. The commit history is his because the code is his. The other four own a check he does not grade alone. Kwadwo, Anthony, and Christabel have write access. Selorm's write access is invited, so he can record the access check once he accepts. Their checks are GitHub issues on the Team review milestone. How a review is filed is in [CONTRIBUTING.md](CONTRIBUTING.md). Code review for every path stays with the lead (`.github/CODEOWNERS`).

| Person | GitHub | What they own | The open check |
| --- | --- | --- | --- |
| Kofi Gyamebi | [kgyamebi](https://github.com/kgyamebi) | Lead. Product, course, formulas, marks, and the merge. | Reviews every pull request. |
| Kwadwo Adjei Awuah Akotoh | [Kwadwo-Awuah](https://github.com/Kwadwo-Awuah) | Whether a class can follow a week: the person, the decision, the seal, and the band. | [Course review](https://github.com/kgyamebi/interactive-stem-lab-app/issues/1) |
| Anthony | [fiadzoanthony84-cloud](https://github.com/fiadzoanthony84-cloud) | The benches and the hand-in: seal first, then launch, and the marked number is the sealed one. | [Bench test](https://github.com/kgyamebi/interactive-stem-lab-app/issues/2) |
| Christabel Eyiah | [ChristabelEyiah](https://github.com/ChristabelEyiah) | A new visitor's reading of the home page, the course, and one week. | [Visitor read](https://github.com/kgyamebi/interactive-stem-lab-app/issues/3) |
| Selorm Hlodze | [hlodze](https://github.com/hlodze) | The access choices: larger text, another language, and the marked number still in metres. | [Access review](https://github.com/kgyamebi/interactive-stem-lab-app/issues/4) |

A change moves through the people whose work it touches.

1. The lead writes the change and opens the pull request.
2. A week change goes to Kwadwo.
3. A bench or a hand-in change goes to Anthony, who runs it on the live app.
4. A change to public wording goes to Christabel, who reads it signed out.
5. A change to access or to a language pack goes to Selorm.
6. The lead merges. A review comment stays on the issue or the pull request.

The same split is in the issue templates (Course review, Bench test, Visitor read, Access review) and in the pull request checklist.

## Laboratories

| Lab | Controls | What you see |
| --- | --- | --- |
| Projectile motion | Angle, velocity, gravity | Cannon, predicted parabola, glowing shell, time / height / range |
| Orbital mechanics | Click or Add planet, star mass | Planets orbit with gravity; mass changes reshape the paths |
| Ideal gas | Temperature, molecule count | Hundreds of particles; hotter gas hits the walls harder |
| Sorting | Bubble, insertion, or quick sort, size, speed | Bars compare, swap, and settle into place |
| Search | Linear or binary search, target, size, speed | Cells are checked, eliminated, or marked found |
| Range on a slope | Angle, speed, incline | Landing measured along the slope, and the gap against flat ground |
| The bounce | Drop, restitution | The next apex, then the second apex |
| Energy | Mass, speed, height | Total energy, and the frictionless apex |
| The spring | Mass, stiffness, amplitude | Period, and the energy stored in the pull |
| A straight collision | Two masses, two speeds, restitution | The second speed, including the shared speed when the masses stick |

Sorting and search stay open demos, as do orbital mechanics and the ideal gas. The twelve course weeks use projectile motion, range on a slope, the bounce, energy, the spring, and a straight collision. Each week shows its aim, its band, and the assumption in force before a prediction is sealed.

## Requirements

- PHP 8.2 or newer with `pdo_mysql`
- MySQL 8 or MariaDB 10.5+
- Optional: Redis (`phpredis`) for session storage and preset cache. Without it, sessions stay in MySQL and the cache uses files.
- `SESSION_DRIVER=files` keeps sessions on one machine for local `php -S` only. Use `database` or `redis` when more than one app server is running.
- Optional: Docker, for the compose stack

## Run it locally

```powershell
copy .env.example .env
```

Edit `.env`. `APP_SECRET` must be at least 32 characters. `ADMIN_PASSWORD` needs 10 or more characters, including a letter and a number. Keep `ENFORCE_HTTPS=false` for `php -S`.

Create the database, then apply the schema and admin account:

```powershell
mysql -u root -p -e "CREATE DATABASE stemlab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php scripts/setup-db.php
php scripts/seed-admin.php
php -S localhost:8080 -t public public/router.php
```

Open `http://localhost:8080`. Register a student, or sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Unit tests do not need MySQL:

```powershell
php tests/run.php
```

With the database configured, the integration test creates a student, saves a preset, logs a projectile run, and deletes that data:

```powershell
php tests/integration.php
```

## Docker

Put the same values in `.env` that Compose interpolates (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_SECRET`). Compose points the app at the `db` and `redis` services.

```powershell
docker compose up --build
```

The site listens on `http://localhost:8080`. The entrypoint waits for MySQL, applies `sql/schema.sql`, and seeds the admin account. `GET /health.php` returns 200 when the database answers `SELECT 1`.

The default image does not compile the Redis PHP extension. Session rows stay in MySQL, which is enough for more than one app container behind a load balancer. Install `phpredis` and set `SESSION_DRIVER=redis` when you want session reads off the database. Preset lists still fall back to files if Redis is unreachable.

## Production

1. Set `APP_ENV=production`, `ENFORCE_HTTPS=true`, and `TRUST_PROXY=true` when TLS ends at Nginx or the load balancer.
2. Load secrets from the environment or a vault. Do not commit `.env`.
3. Use `deploy/nginx/stemlab.conf` or `deploy/apache/stemlab.conf`. Both redirect HTTP to HTTPS and keep the document root on `public/`.
4. Copy `deploy/php/php.ini` into the PHP-FPM pool. `opcache.validate_timestamps=0` means reload PHP after each release.
5. Enable binary logs with `deploy/mysql/binlog.cnf` if you want point-in-time recovery.
6. Put `ASSET_CDN_URL` on a CDN that pulls `/assets/`. `asset()` appends a file-mtime query string so edge caches can keep CSS and JS for a week.
7. Leave `DB_PERSISTENT=false` unless the pool is understood. Persistent PDO connections are per PHP worker, not a shared pool. A proxy such as ProxySQL is the safer pool in front of many workers.
8. Set `SENTRY_DSN` and `SENTRY_RELEASE` to ship exceptions. The app posts a Sentry store payload itself, so the SDK is optional.
9. Point uptime checks, Slack, email, or PagerDuty at `https://your-host/health.php`. A database failure returns HTTP 503.
10. Roll forward with `deploy/rollout.sh`: apply the additive schema, reload PHP-FPM, then shift traffic after the health check. Keep the previous release directory for rollback.

Sampled request latency lands in `request_metrics` (`METRICS_SAMPLE_RATE`, default 0.2 outside the example file). The admin page shows average, p95, and p99 for the latest samples. Queries slower than `DB_SLOW_MS` are written as `db.slow_query` log lines. Logs are JSON lines in `storage/logs/app.log` with timestamp, level, message, request id, user, and role. Passwords, tokens, and secrets are redacted.

`public/.well-known/security.txt` publishes the security contact for this installation. Set `SECURITY_CONTACT` to the same address.

## Accounts and access

| Role | Can do |
| --- | --- |
| Guest | Run all ten simulations. Cannot save presets, log runs, or join a class. |
| Student | Save and delete own presets, log runs, read own history, edit profile, join a class, and seal a marked check. |
| Teacher | Open a class, share its join code, post the twelve-week course, pause or anonymize the class, and export marks. |
| Admin | Everything a student can do, plus activate or deactivate members and read lab-wide runs and latency. |

Passwords use `password_hash()` / `password_verify()`. Login is throttled (8 failures per email, 30 per IP, in 15 minutes). State-changing forms require a session CSRF token. Queries go through PDO prepared statements. Pages send a Content-Security-Policy, `X-Frame-Options: DENY`, `X-Content-Type-Options`, Referrer-Policy, and HSTS when the request is HTTPS.

The last active administrator cannot be deactivated.

## Backups

`scripts/backup.sh` (or `scripts/backup.ps1`) writes an AES-256-CBC dump with `BACKUP_PASSPHRASE`. Schedule it daily. Restore with `scripts/restore.sh path/to/file.sql.enc`.

To practice a restore: take a backup, note a preset row, drop and recreate the schema, run the restore script, and confirm the row is back. For point-in-time recovery, restore the newest dump, then replay binary logs with `mysqlbinlog --start-datetime=...` up to the moment you need.

Dumps older than 30 days are deleted by the shell script. Request metrics older than 14 days are pruned by the app.

## Where the production pieces live

| Concern | Where |
| --- | --- |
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

## Accessibility

Controls are native inputs and buttons with visible `:focus-visible` outlines. Canvas regions have text alternatives and an `aria-live` summary. Color is paired with labels (comparing, swapping, sorted, checking, eliminated, found). Continuous simulations start paused when the visitor asks for reduced motion.

Access, in the header, stores a choice on this browser: English, French, or Spanish for the interface; text size; contrast; a more readable typeface; underlined links; larger targets; a visible number readout; and reduced or allowed canvas motion. Course sentences and marked numbers stay in English and metres, so a sealed check means the same thing in every language. Feet can be shown beside the metres without replacing them.
