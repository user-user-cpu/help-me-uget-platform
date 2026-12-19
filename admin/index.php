<?php
require __DIR__.'/../includes/bootstrap.php';
require_role(['admin']);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? 'role';
    $id = (int)($_POST['id'] ?? 0);

    if ($action === 'passkeys') {
        $memberPass = (string)($_POST['member_passkey'] ?? '');
        $adminPass = (string)($_POST['admin_passkey'] ?? '');
        if (($memberPass !== '' && strlen($memberPass) < 8) || ($adminPass !== '' && strlen($adminPass) < 8)) {
            flash('Passkeys must be at least 8 characters.');
            go('/HelpMe_UGET/admin/');
        }
        $pdo->beginTransaction();
        try {
            foreach (['member'=>$memberPass,'admin'=>$adminPass] as $key=>$value) {
                if ($value === '') continue;
                $q=$pdo->prepare('INSERT INTO platform_settings(setting_key,setting_value) VALUES(?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)');
                $q->execute([$key.'_passkey_hash',password_hash($value,PASSWORD_DEFAULT)]);
            }
            $pdo->commit();
            flash('Passkeys updated. Leave a field blank to keep its current passkey.');
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error_log('Passkey update failed: '.$e->getMessage());
            flash('Could not update passkeys. Import the latest database/database.sql and try again.');
        }
        go('/HelpMe_UGET/admin/');
    }

    if ($action === 'delete_member') {
        if ($id === (int)user()['id']) {
            flash('You cannot delete your own account here.');
            go('/HelpMe_UGET/admin/');
        }
        $pdo->beginTransaction();
        try {
            $check = $pdo->prepare("SELECT id FROM users WHERE id=? AND role='member' FOR UPDATE");
            $check->execute([$id]);
            if (!$check->fetch()) {
                $pdo->rollBack();
                flash('That member account was not found.');
                go('/HelpMe_UGET/admin/');
            }
            $affected = $pdo->prepare('SELECT question_id FROM answers WHERE user_id=?');
            $affected->execute([$id]);
            $questionIds = $affected->fetchAll(PDO::FETCH_COLUMN);
            $pdo->prepare('DELETE FROM reports WHERE reporter_id=?')->execute([$id]);
            $pdo->prepare('DELETE FROM news WHERE author_id=?')->execute([$id]);
            $pdo->prepare('DELETE FROM answers WHERE user_id=?')->execute([$id]);
            $pdo->prepare("UPDATE questions q SET status='open' WHERE q.status='answered' AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.question_id=q.id)")->execute();
            $pdo->prepare('DELETE FROM users WHERE id=? AND role=\'member\'')->execute([$id]);
            $pdo->commit();
            flash('Member deleted. Their news and answers were removed; unanswered questions are open again.');
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            error_log('Member deletion failed: '.$e->getMessage());
            flash('Could not delete the member. No changes were saved.');
        }
        go('/HelpMe_UGET/admin/');
    }

    $role = $_POST['role'] ?? '';
    if ($id !== (int)user()['id'] && in_array($role, ['student','member','admin'], true)) {
        $pdo->prepare('UPDATE users SET role=? WHERE id=?')->execute([$role,$id]);
        flash('User role updated.');
    } else {
        flash('That role change is not allowed.');
    }
    go('/HelpMe_UGET/admin/');
}

$stats=[];
foreach(['users','questions','answers','news','reports'] as $t) $stats[$t]=(int)$pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
$users=$pdo->query('SELECT id,name,email,role,active FROM users ORDER BY created_at DESC')->fetchAll();
layout_start('Administration');
?>
<div class="feature-grid"><?php foreach($stats as $k=>$v): ?><div class="panel"><strong><?=h(ucfirst($k))?></strong><h2><?=$v?></h2></div><?php endforeach; ?></div>
<section class="panel"><h2>Change shared passkeys</h2><p class="muted">Enter a new passkey for either role. Leave the other field blank to keep it unchanged. Minimum 8 characters.</p><form method="post" class="stack"><input type="hidden" name="csrf" value="<?=h(csrf())?>"><input type="hidden" name="action" value="passkeys"><label for="member-passkey">New UGET member passkey</label><input id="member-passkey" name="member_passkey" type="password" minlength="8" autocomplete="new-password"><label for="admin-passkey">New administrator passkey</label><input id="admin-passkey" name="admin_passkey" type="password" minlength="8" autocomplete="new-password"><button class="btn">Save passkeys</button></form></section>
<section class="panel"><h2>Manage users and member authorization</h2>
<?php foreach($users as $u): ?><div class="manager-row">
  <span><?=h($u['name'])?> · <?=h($u['email'])?></span>
  <form method="post"><input type="hidden" name="csrf" value="<?=h(csrf())?>"><input type="hidden" name="id" value="<?=$u['id']?>"><input type="hidden" name="action" value="role"><select name="role" aria-label="Role for <?=h($u['name'])?>"><?php foreach(['student','member','admin'] as $r): ?><option <?= $u['role']===$r?'selected':'' ?>><?=$r?></option><?php endforeach; ?></select><button class="btn">Save role</button></form>
  <?php if($u['role']==='member'): ?><form method="post" onsubmit="return confirm('Permanently delete this member? Their published news and answers will also be removed.');"><input type="hidden" name="csrf" value="<?=h(csrf())?>"><input type="hidden" name="id" value="<?=$u['id']?>"><input type="hidden" name="action" value="delete_member"><button class="btn" style="background:#8b1e3f;border-color:#8b1e3f">Delete member</button></form><?php endif; ?>
</div><?php endforeach; ?></section>
<?php layout_end(); ?>
