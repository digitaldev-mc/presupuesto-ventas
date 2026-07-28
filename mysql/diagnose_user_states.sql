-- Diagnóstico: una fila por usuario y contenido distinto
SELECT
  u.id,
  u.email,
  u.name,
  CASE WHEN us.user_id IS NULL THEN 'sin fila (estado limpio en API)' ELSE 'tiene fila' END AS estado,
  CHAR_LENGTH(us.state) AS state_bytes,
  us.updated_at
FROM users u
LEFT JOIN user_states us ON us.user_id = u.id
ORDER BY u.id;

-- Comparar si varios usuarios tienen el mismo JSON (copia de migración)
SELECT us.user_id, u.email, MD5(us.state) AS state_hash, CHAR_LENGTH(us.state) AS bytes
FROM user_states us
JOIN users u ON u.id = us.user_id
ORDER BY state_hash, us.user_id;
