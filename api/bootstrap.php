<?php

declare(strict_types=1);

$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Servidor sin configurar (falta api/config.php)']);
    exit;
}

$config = require $configPath;
$GLOBALS['app_config'] = $config;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, private');
header('Pragma: no-cache');

if (session_status() !== PHP_SESSION_ACTIVE) {
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');

    session_name($config['session_name'] ?? 'presupuesto_mc_sess');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    session_start();
}

function app_config(): array
{
    return $GLOBALS['app_config'] ?? [];
}

function json_response(array $payload, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    return is_array($data) ? $data : [];
}

function current_user_id(): ?int
{
    $id = $_SESSION['user_id'] ?? null;
    if ($id === null || $id === '') {
        return null;
    }
    return (int) $id;
}

function require_auth(): int
{
    $userId = current_user_id();
    if ($userId <= 0) {
        json_response(['error' => 'No autenticado'], 401);
    }
    return $userId;
}

function auth_bind_user(int $userId): void
{
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
}
