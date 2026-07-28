<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';
require __DIR__ . '/db.php';
require __DIR__ . '/state_helpers.php';

$userId = require_auth();

// Verificar que el usuario de la sesión existe (evita IDs huérfanos)
$check = db()->prepare('SELECT id FROM users WHERE id = ? LIMIT 1');
$check->execute([$userId]);
if (!$check->fetchColumn()) {
    json_response(['error' => 'No autenticado'], 401);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Solo la fila de ESTE usuario. Sin fallback global ni JSON legacy en disco.
    $stmt = db()->prepare('SELECT state FROM user_states WHERE user_id = ? LIMIT 1');
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->execute();
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        json_response(['state' => null, 'user_id' => $userId]);
    }

    $normalized = normalize_user_state($row['state']);
    if ($normalized === null || is_empty_app_state($normalized)) {
        json_response(['state' => null, 'user_id' => $userId]);
    }

    json_response(['state' => finalize_app_state_json($normalized), 'user_id' => $userId]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = read_json_body();
    $state = $body['state'] ?? null;

    if ($state === null) {
        json_response(['error' => 'Falta el campo state'], 400);
    }

    if (is_array($state)) {
        $stateJson = json_encode($state, JSON_UNESCAPED_UNICODE);
    } elseif (is_string($state)) {
        json_decode($state);
        if (json_last_error() !== JSON_ERROR_NONE) {
            json_response(['error' => 'state no es JSON válido'], 400);
        }
        $stateJson = $state;
    } else {
        json_response(['error' => 'state inválido'], 400);
    }

    $stmt = db()->prepare(
        'INSERT INTO user_states (user_id, state) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE state = VALUES(state), updated_at = CURRENT_TIMESTAMP'
    );
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->bindValue(2, $stateJson, PDO::PARAM_STR);
    $stmt->execute();

    json_response(['ok' => true, 'user_id' => $userId]);
}

json_response(['error' => 'Método no permitido'], 405);
