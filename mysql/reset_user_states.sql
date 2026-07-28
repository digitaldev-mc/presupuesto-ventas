-- Reset total de datos de presupuesto (mantiene cuentas en users).
-- Ejecutar en consola MySQL del VPS:

USE presupuesto_mc;

DELETE FROM user_states;

-- Verificar:
SELECT u.id, u.email,
       CASE WHEN us.user_id IS NULL THEN 'sin datos' ELSE 'tiene datos' END AS estado
FROM users u
LEFT JOIN user_states us ON us.user_id = u.id
ORDER BY u.id;
