<?php
require __DIR__.'/includes/bootstrap.php';
$role = $_GET['role'] ?? $_POST['role'] ?? '';
if (!in_array($role, ['student','member','admin'], true)) $role = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    if ($role === '') { flash('Choose Student, UGET Member, or Administrator sign in.'); go('/HelpMe_UGET/login.php'); }
    $password = (string)($_POST['password'] ?? '');
    $expectedHash = null;
    if (in_array($role, ['member','admin'], true)) {
        $setting = $pdo->prepare('SELECT setting_value FROM platform_settings WHERE setting_key=?');
        $setting->execute([$role.'_passkey_hash']);
        $expectedHash = $setting->fetchColumn() ?: ($role === 'member' ? MEMBER_ACCESS_HASH : ADMIN_ACCESS_HASH);
    }
    $email = $role === 'student' ? strtolower(trim($_POST['email'] ?? '')) : 'shared-'.$role.'-access';
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $q = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE (email=? OR ip_address=?) AND attempted_at>NOW()-INTERVAL 15 MINUTE');
    $q->execute([$email,$ip]);
    if ((int)$q->fetchColumn() >= 8) { flash('Too many attempts. Try again in 15 minutes.'); go('/HelpMe_UGET/login.php?role='.rawurlencode($role)); }
    if ($role === 'student') {
        $q = $pdo->prepare("SELECT id,name,email,password_hash,role,active FROM users WHERE email=? AND role='student'");
        $q->execute([$email]); $u=$q->fetch();
        $valid = $u && $u['active'] && password_verify($password, $u['password_hash']);
    } else {
        $q = $pdo->prepare('SELECT id,name,email,role,active FROM users WHERE role=? AND active=1 ORDER BY id LIMIT 1');
        $q->execute([$role]); $u=$q->fetch();
        $valid = $expectedHash && password_verify($password, $expectedHash);
        // Provision one shared role identity on first valid password entry.
        if ($valid && !$u) {
            $name = $role === 'member' ? 'UGET Member Account' : 'Platform Administrator';
            $serviceEmail = 'shared-'.$role.'@helpmeuget.local';
            $create = $pdo->prepare('INSERT INTO users(name,email,password_hash,role,active) VALUES(?,?,?,?,1)');
            $create->execute([$name,$serviceEmail,$expectedHash,$role]);
            $u = ['id'=>(int)$pdo->lastInsertId(),'name'=>$name,'email'=>$serviceEmail,'role'=>$role,'active'=>1];
        }
        $valid = $valid && (bool)$u;
    }
    if ($valid) {
        $pdo->prepare('DELETE FROM login_attempts WHERE email=?')->execute([$email]);
        session_regenerate_id(true); unset($u['password_hash'],$u['active']); $_SESSION['user']=$u; go('/HelpMe_UGET/');
    }
    $pdo->prepare('INSERT INTO login_attempts(email,ip_address) VALUES(?,?)')->execute([$email,$ip]);
    flash($role === 'member' ? 'Incorrect member password or no active member account has been approved yet.' : ($role === 'admin' ? 'Incorrect administrator password or no active administrator account is configured.' : 'Email or password is incorrect.'));
    go('/HelpMe_UGET/login.php?role='.rawurlencode($role));
}
layout_start($role ? ucfirst($role).' sign in' : 'Choose your sign in');
?>
<?php if (!$role): ?>
<div class="feature-grid">
  <article class="feature-card"><h2>Student</h2><p>Sign in to ask questions and manage your student account.</p><a class="btn" href="/HelpMe_UGET/login.php?role=student">Student sign in</a><p><a href="/HelpMe_UGET/register.php">Create a student account</a></p></article>
  <article class="feature-card"><h2>UGET member</h2><p>Enter the shared member password to answer student questions and publish announcements.</p><a class="btn" href="/HelpMe_UGET/login.php?role=member">Member sign in</a></article>
  <article class="feature-card"><h2>Administrator</h2><p>Enter the administrator password for platform management.</p><a class="btn btn-outline" href="/HelpMe_UGET/login.php?role=admin">Admin sign in</a></article>
</div>
<?php else: ?>
<form class="panel stack" method="post"><input type="hidden" name="csrf" value="<?=h(csrf())?>"><input type="hidden" name="role" value="<?=h($role)?>"><?php if($role==='student'): ?><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" required><?php endif; ?><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required><button class="btn">Sign in as <?=h(ucfirst($role))?></button><?php if($role==='student'): ?><a href="/HelpMe_UGET/register.php">Create a student account</a><?php endif; ?><a href="/HelpMe_UGET/login.php">Choose another account type</a></form>
<?php endif; ?>
<?php layout_end(); ?>
