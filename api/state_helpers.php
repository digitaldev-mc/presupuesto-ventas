<?php

declare(strict_types=1);

/**
 * Normaliza el JSON guardado en user_states.
 * Soporta formato app { overrides, real, ... } o legacy { state: "...", updated: "..." }.
 */
function normalize_user_state(mixed $state): ?string
{
    if ($state === null) {
        return null;
    }

    if (is_string($state)) {
        $decoded = json_decode($state, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            return $state;
        }
        $state = $decoded;
    }

    if (!is_array($state)) {
        return null;
    }

    // Legacy: archivo presupuesto-state.json envuelto
    if (array_key_exists('state', $state) && !array_key_exists('overrides', $state)) {
        $inner = $state['state'];
        if (is_string($inner)) {
            return $inner;
        }
        if (is_array($inner)) {
            return json_encode($inner, JSON_UNESCAPED_UNICODE);
        }
        return null;
    }

    return json_encode($state, JSON_UNESCAPED_UNICODE);
}

function is_empty_app_state(?string $stateJson): bool
{
    if ($stateJson === null || $stateJson === '') {
        return true;
    }

    $decoded = json_decode($stateJson, true);
    if (!is_array($decoded)) {
        return false;
    }

    $keys = ['overrides', 'priceOverrides', 'real', 'realIngresosOverride', 'sales', 'unitReal', 'unitSales', 'kpis', 'vendedores'];
    foreach ($keys as $key) {
        $value = $decoded[$key] ?? null;
        if ($key === 'vendedores') {
            if (is_array($value) && count($value) > 0) {
                return false;
            }
            continue;
        }
        if (is_array($value) && count($value) > 0) {
            return false;
        }
    }

    return true;
}
