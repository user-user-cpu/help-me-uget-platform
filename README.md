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
- Upload the project files and folders to the host's web root. The included Apache `.htaccess` selects `index.php` first, disables directory listings, and blocks web access to `config/`, `database/`, and dotfiles. Keep the host's Apache rewrite and access-control rules enabled.
- Create a database and database user in the hosting control panel, then import `database/database.sql` using the host's phpMyAdmin or database tool.
- Copy `config/config.example.php` to a private `config/config.php` on the server and enter host-provided database credentials.
- Update hard-coded `/HelpMe_UGET/` links in PHP files if the app is installed at the domain root or another path.
- Enable HTTPS in the hosting panel. Configure new role credentials privately on the server; the example config uses placeholders and must not be used unchanged.
- Test registration, login, authorization, question/answer workflows, administration, and mobile layouts on the hosting server before launch.

GitHub stores the source code only. These files prepare an Apache/PHP host for the app but do not provision hosting, a domain, or a MySQL database. A host-specific deployment still needs its own database credentials in the private `config/config.php` file.

## Main routes

- `/` or `/index.php` — homepage
- `/register.php`, `/login.php`, `/auth/logout.php` — accounts
- `/student/questions.php` — questions and answers
- `/news.php`, `/members.php`, `/profile.php`
- `/admin/` — administrator dashboard

## Current status and limitations

This remains a work in progress. Several requested functions are not implemented, including student question editing/deletion, a notifications inbox, full moderation/report tools, department and category filters, and a first-run secure administrator setup. Admin passkey settings and shared member/admin sign-in depend on the database. The PHP files have had syntax checks, but full end-to-end tests against a live MySQL server and mobile-browser checks have not been completed. Do not treat this as production-ready until those gaps are resolved and tested.
