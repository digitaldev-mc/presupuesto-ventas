#!/usr/bin/env php
<?php

declare(strict_types=1);

/**
 * Restablecer contraseña de un usuario (CLI, en el VPS).
 *
 * Uso:
 *   php scripts/reset_user_password.php --email=admin@ejemplo.com --password=NuevaClave123
 */

if (php_sapi_name() !== 'cli') {
    fwrite(STDERR, "Ejecutar solo por CLI.\n");
    exit(1);
}

$email = null;
$password = null;

foreach ($argv as $arg) {
    if (str_starts_with($arg, '--email=')) {
        $email = strtolower(trim(substr($arg, strlen('--email='))));
    }
    if (str_starts_with($arg, '--password=')) {
        $password = substr($arg, strlen('--password='));
    }
}

if (!$email || !$password) {
    fwrite(STDERR, "Uso: php scripts/reset_user_password.php --email=USER@MAIL --password=NuevaClave123\n");
    exit(1);
}

if (strlen($password) < 8) {
    fwrite(STDERR, "La contraseña debe tener al menos 8 caracteres.\n");
    exit(1);
}

$repoRoot = dirname(__DIR__);
$configPath = $repoRoot . '/api/config.php';
if (!is_file($configPath)) {
    $configPath = dirname($repoRoot) . '/presupuesto.manizalescomparte.com/api/config.php';
}
if (!is_file($configPath)) {
    fwrite(STDERR, "No se encontró api/config.php\n");
    exit(1);
}

$config = require $configPath;
$db = $config['db'];
$pdo = new PDO(
    sprintf('mysql:host=%s;dbname=%s;charset=%s', $db['host'], $db['name'], $db['charset'] ?? 'utf8mb4'),
    $db['user'],
    $db['pass'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

$stmt = $pdo->prepare('SELECT id, name, email FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    fwrite(STDERR, "No existe usuario con email: $email\n");
    fwrite(STDERR, "Usuarios actuales:\n");
    foreach ($pdo->query('SELECT id, email, name FROM users ORDER BY id') as $row) {
        fwrite(STDERR, "  id={$row['id']}  {$row['email']}  ({$row['name']})\n");
    }
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$upd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
$upd->execute([$hash, (int) $user['id']]);

echo "OK: contraseña actualizada para id={$user['id']} email={$user['email']}\n";
