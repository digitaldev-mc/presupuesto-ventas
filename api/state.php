<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';
require __DIR__ . '/db.php';

$userId = require_auth();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = db()->prepare('SELECT state FROM user_states WHERE user_id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $row = $stmt->fetch();

    if (!$row) {
        json_response(['state' => null]);
    }

    $state = $row['state'];
    if (is_string($state)) {
        json_response(['state' => $state]);
    }

    json_response(['state' => json_encode($state, JSON_UNESCAPED_UNICODE)]);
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
    $stmt->execute([$userId, $stateJson]);

    json_response(['ok' => true]);
}

json_response(['error' => 'Método no permitido'], 405);
