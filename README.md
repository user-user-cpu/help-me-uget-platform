# HELP ME UGET

Student-support platform built with PHP 8+, MySQL/MariaDB, HTML, CSS, and vanilla JavaScript.

## Important: GitHub is source hosting, not PHP hosting

You can publish this repository on GitHub to share and version the source code. GitHub Pages serves static sites; it does not execute this project's PHP or provide its MySQL database. To make the app available to visitors at a public URL, deploy it to a web host that supports PHP and MySQL/MariaDB, then connect a domain if desired.

## Local Windows/XAMPP setup

1. Put the project folder at `C:\xampp\htdocs\HelpMe_UGET`.
2. Start Apache and MySQL in the XAMPP Control Panel.
3. In phpMyAdmin, import `database/database.sql`.
4. Copy `config/config.example.php` to `config/config.php` and set local DB details (`help_me_uget`, `root`, and the password configured for your MySQL installation).
5. Open `http://localhost/HelpMe_UGET/`.

Keep `config/config.php` private. It is excluded by `.gitignore`; commit only the example template.

## Publish the source to GitHub

1. Create a GitHub repository. Do not add a GitHub Pages workflow for this PHP app.
2. From this project folder, initialize Git if needed, review `git status`, then commit and push the project to the repository.
3. Verify that `config/config.php`, `.env`, database dumps containing real user data, and uploaded private files are not staged. `.gitignore` excludes the local config.
4. Share the GitHub repository URL for source access. For an actual public website, separately deploy the code and imported database to PHP/MySQL hosting.

## Public deployment checklist

- Use a PHP 8+ host with PDO MySQL enabled and a MySQL/MariaDB database.
- Upload application files; create a database and import `database/database.sql`.
- Copy `config/config.example.php` to a private `config/config.php` on the server and enter host-provided database credentials.
- Update hard-coded `/HelpMe_UGET/` links in PHP files if the app is installed at the domain root or another path.
- Use HTTPS and replace shared role passwords with individual accounts before inviting real users. Shared passkeys are not suitable for public production because anyone with a passkey can use the shared role identity.
- Test registration, login, authorization, question/answer workflows, administration, and mobile layouts on the hosting server before launch.

## Main routes

- `/` or `/index.php` — homepage
- `/register.php`, `/login.php`, `/auth/logout.php` — accounts
- `/student/questions.php` — questions and answers
- `/news.php`, `/members.php`, `/profile.php`
- `/admin/` — administrator dashboard

## Current status and limitations

This remains a work in progress. Several requested functions are not implemented, including student question editing/deletion, a notifications inbox, full moderation/report tools, department and category filters, and a first-run secure administrator setup. Admin passkey settings and shared member/admin sign-in depend on the database. The PHP files have had syntax checks, but full end-to-end tests against a live MySQL server and mobile-browser checks have not been completed. Do not treat this as production-ready until those gaps are resolved and tested.
