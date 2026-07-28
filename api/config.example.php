<?php
/**
 * Copiar a config.php en el servidor (no commitear).
 * DreamHost: ~/presupuesto.manizalescomparte.com/api/config.php
 */
return [
    'db' => [
        'host' => 'mysql.manizalescomparte.com',
        'name' => 'presupuesto_mc',
        'user' => 'presupuesto_user',
        'pass' => 'CAMBIAR_PASSWORD',
        'charset' => 'utf8mb4',
    ],
    'session_name' => 'presupuesto_mc_sess',
    'allow_registration' => true,
];
