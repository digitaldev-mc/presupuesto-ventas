#!/usr/bin/env php
<?php

declare(strict_types=1);

/**
 * Diagnóstico y reparación de aislamiento en user_states.
 *
 * Uso en el VPS:
 *   php scripts/repair_user_states.php                     # solo diagnóstico
 *   php scripts/repair_user_states.php --admin-email=X@Y  # diagnóstico + asignar legacy JSON al admin
 *   php scripts/repair_user_states.php --admin-email=X@Y --fix-duplicates  # borrar filas duplicadas en otros usuarios
 */

if (php_sapi_name() !== 'cli') {
    fwrite(STDERR, "Ejecutar solo por CLI.\n");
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
require $repoRoot . '/api/state_helpers.php';

$adminEmail = null;
$fixDuplicates = false;
$assignLegacy = false;

foreach ($argv as $arg) {
    if (str_starts_with($arg, '--admin-email=')) {
        $adminEmail = strtolower(trim(substr($arg, strlen('--admin-email='))));
        $assignLegacy = true;
    }
    if ($arg === '--fix-duplicates') {
        $fixDuplicates = true;
    }
}

$db = $config['db'];
$pdo = new PDO(
    sprintf('mysql:host=%s;dbname=%s;charset=%s', $db['host'], $db['name'], $db['charset'] ?? 'utf8mb4'),
    $db['user'],
    $db['pass'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);

echo "=== users ===\n";
$users = $pdo->query('SELECT id, name, email, created_at FROM users ORDER BY id')->fetchAll();
foreach ($users as $u) {
    echo sprintf("  id=%d  email=%s  name=%s  created=%s\n", $u['id'], $u['email'], $u['name'], $u['created_at']);
}

echo "\n=== user_states ===\n";
$states = $pdo->query(
    'SELECT us.user_id, u.email, us.updated_at, CHAR_LENGTH(us.state) AS bytes
     FROM user_states us
     JOIN users u ON u.id = us.user_id
     ORDER BY us.user_id'
)->fetchAll();

if (!$states) {
    echo "  (sin filas)\n";
} else {
    foreach ($states as $s) {
        echo sprintf(
            "  user_id=%d  email=%s  bytes=%s  updated=%s\n",
            $s['user_id'],
            $s['email'],
            $s['bytes'],
            $s['updated_at']
        );
    }
}

$legacyPaths = [
    dirname($repoRoot) . '/presupuesto.manizalescomparte.com/data/presupuesto-state.json',
    $repoRoot . '/data/presupuesto-state.json',
];

echo "\n=== legacy JSON en disco ===\n";
$legacyInner = null;
foreach ($legacyPaths as $path) {
    if (!is_file($path)) {
        echo "  no existe: $path\n";
        continue;
    }
    echo "  encontrado: $path\n";
    $raw = file_get_contents($path);
    $parsed = json_decode($raw ?: '', true);
    if (!is_array($parsed)) {
        echo "  (archivo inválido)\n";
        continue;
    }
    $legacyInner = normalize_user_state($parsed);
    echo '  bytes inner: ' . strlen((string) $legacyInner) . "\n";
    break;
}

if ($assignLegacy) {
    if (!$adminEmail) {
        fwrite(STDERR, "Falta --admin-email=\n");
        exit(1);
    }
    $stmt = $pdo->prepare('SELECT id, email FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$adminEmail]);
    $admin = $stmt->fetch();
    if (!$admin) {
        fwrite(STDERR, "No existe usuario admin con email $adminEmail\n");
        exit(1);
    }
    $adminId = (int) $admin['id'];
    echo "\n=== admin objetivo: id=$adminId email={$admin['email']} ===\n";

    $stmt = $pdo->prepare('SELECT state FROM user_states WHERE user_id = ? LIMIT 1');
    $stmt->execute([$adminId]);
    $adminRow = $stmt->fetch();

    if ($adminRow) {
        echo "  admin ya tiene fila en user_states (no se modifica).\n";
    } elseif ($legacyInner) {
        $insert = $pdo->prepare('INSERT INTO user_states (user_id, state) VALUES (?, ?)');
        $insert->execute([$adminId, $legacyInner]);
        echo "  legacy JSON asignado al admin (INSERT).\n";
    } else {
        echo "  admin sin fila y no hay legacy JSON en disco para asignar.\n";
    }
}

if ($fixDuplicates) {
    if (!$adminEmail) {
        fwrite(STDERR, "Para --fix-duplicates indica --admin-email=\n");
        exit(1);
    }
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$adminEmail]);
    $admin = $stmt->fetch();
    if (!$admin) {
        fwrite(STDERR, "Admin no encontrado\n");
        exit(1);
    }
    $adminId = (int) $admin['id'];

    $stmt = $pdo->prepare('SELECT state FROM user_states WHERE user_id = ? LIMIT 1');
    $stmt->execute([$adminId]);
    $adminRow = $stmt->fetch();
    if (!$adminRow) {
        fwrite(STDERR, "Admin no tiene fila en user_states; nada que comparar.\n");
        exit(1);
    }

    $adminNorm = normalize_user_state($adminRow['state']);
    echo "\n=== --fix-duplicates (referencia admin id=$adminId) ===\n";

    $others = $pdo->query('SELECT user_id, state FROM user_states WHERE user_id != ' . $adminId)->fetchAll();
    foreach ($others as $row) {
        $otherNorm = normalize_user_state($row['state']);
        if ($otherNorm === $adminNorm) {
            $del = $pdo->prepare('DELETE FROM user_states WHERE user_id = ?');
            $del->execute([(int) $row['user_id']]);
            echo "  DELETE user_id={$row['user_id']} (copia idéntica al admin)\n";
        } else {
            echo "  conservar user_id={$row['user_id']} (datos propios distintos)\n";
        }
    }
}

echo "\n=== SELECT final ===\n";
$final = $pdo->query(
    'SELECT u.id, u.email,
            CASE WHEN us.user_id IS NULL THEN "sin fila" ELSE "tiene fila" END AS estado,
            CHAR_LENGTH(us.state) AS bytes
     FROM users u
     LEFT JOIN user_states us ON us.user_id = u.id
     ORDER BY u.id'
)->fetchAll();
foreach ($final as $r) {
    echo sprintf(
        "  id=%d email=%s estado=%s bytes=%s\n",
        $r['id'],
        $r['email'],
        $r['estado'],
        $r['bytes'] ?? '-'
    );
}

echo "\nListo.\n";
