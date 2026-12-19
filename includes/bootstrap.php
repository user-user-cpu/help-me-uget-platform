<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name('HMUGETSESSID');
    session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS']),'samesite'=>'Lax']);
    session_start();
}
try {
    $pdo = new PDO('mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4', DB_USER, DB_PASS, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);
} catch (PDOException $e) { http_response_code(503); exit('Database unavailable. Import database/database.sql and check config/config.php.'); }
$pdo->exec('CREATE TABLE IF NOT EXISTS platform_settings (setting_key VARCHAR(80) PRIMARY KEY, setting_value TEXT NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)');
function h(?string $s): string { return htmlspecialchars($s ?? '', ENT_QUOTES|ENT_SUBSTITUTE, 'UTF-8'); }
function csrf(): string { if (empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32)); return $_SESSION['csrf']; }
function verify_csrf(): void { if (!hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf'] ?? '')) { http_response_code(400); exit('Invalid request token. Please go back and try again.'); } }
function user(): ?array { return $_SESSION['user'] ?? null; }
function require_role(array $roles): void { if (!user() || !in_array(user()['role'], $roles, true)) { http_response_code(403); exit('You do not have permission to view this page.'); } }
function flash(string $msg): void { $_SESSION['flash']=$msg; }
function take_flash(): string { $x=$_SESSION['flash']??''; unset($_SESSION['flash']); return $x; }
function go(string $url): never { header('Location: '.$url); exit; }
function layout_start(string $title): void { $u=user(); ?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?=h($title)?> | HELP ME UGET</title><link rel="stylesheet" href="/HelpMe_UGET/assets/css/style.css"></head><body><header class="site-header"><div class="container nav-wrap"><a class="brand" href="/HelpMe_UGET/"><img src="/HelpMe_UGET/logo-uget.jpeg" alt=""><span>HELP ME UGET<small>STUDENT SUPPORT PLATFORM</small></span></a><nav class="nav-links"><a href="/HelpMe_UGET/">Home</a><a href="/HelpMe_UGET/student/questions.php">Questions</a><a href="/HelpMe_UGET/news.php">News</a><a href="/HelpMe_UGET/members.php">Members</a><?php if($u): ?><a href="/HelpMe_UGET/profile.php">Profile</a><?php if($u['role']==='admin'): ?><a href="/HelpMe_UGET/admin/">Admin</a><?php endif; ?><form method="post" action="/HelpMe_UGET/auth/logout.php"><input type="hidden" name="csrf" value="<?=h(csrf())?>"><button class="btn btn-outline">Logout</button></form><?php else: ?><a href="/HelpMe_UGET/login.php">Login / Register</a><?php endif; ?></nav></div></header><main class="container page-main"><?php if($m=take_flash()): ?><p class="panel" role="status"><?=h($m)?></p><?php endif; ?><h1><?=h($title)?></h1><?php }
function layout_end(): void { ?></main><footer class="site-footer"><div class="container footer-wrap"><strong>HELP ME UGET</strong><p>Student solidarity · Information · Support</p></div></footer></body></html><?php }
