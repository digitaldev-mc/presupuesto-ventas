<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';
require __DIR__ . '/db.php';

function user_public(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
    ];
}

function find_user_by_email(string $email): ?array
{
    $stmt = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $row = $stmt->fetch();
    return $row ?: null;
}

function find_user_by_id(int $id): ?array
{
    $stmt = db()->prepare('SELECT id, name, email FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $userId = current_user_id();
    if (!$userId) {
        json_response(['user' => null]);
    }
    $user = find_user_by_id($userId);
    if (!$user) {
        $_SESSION = [];
        session_destroy();
        json_response(['user' => null]);
    }
    json_response(['user' => user_public($user)]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['error' => 'Método no permitido'], 405);
}

$body = read_json_body();
$action = $body['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(['ok' => true]);
}

if ($action === 'login') {
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($email === '' || $password === '') {
        json_response(['error' => 'Correo y contraseña son obligatorios'], 400);
    }

    $user = find_user_by_email($email);
    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(['error' => 'Correo o contraseña incorrectos'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    json_response(['user' => user_public($user)]);
}

if ($action === 'register') {
    if (empty($config['allow_registration'])) {
        json_response(['error' => 'El registro está deshabilitado'], 403);
    }

    $name = trim((string) ($body['name'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($name === '' || $email === '' || $password === '') {
        json_response(['error' => 'Nombre, correo y contraseña son obligatorios'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['error' => 'Correo inválido'], 400);
    }

    if (strlen($password) < 8) {
        json_response(['error' => 'La contraseña debe tener al menos 8 caracteres'], 400);
    }

    if (find_user_by_email($email)) {
        json_response(['error' => 'Ya existe una cuenta con ese correo'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    $stmt->execute([$name, $email, $hash]);
    $userId = (int) db()->lastInsertId();

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;

    json_response([
        'user' => [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
        ],
    ], 201);
}

json_response(['error' => 'Acción no válida'], 400);
