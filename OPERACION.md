# Presupuesto de Ventas MC — Operación

Documento único del proyecto: qué es, cómo desarrollar, desplegar y gestionar cambios.

---

## 1. Qué es

App de presupuesto de ventas Jul–Dic 2026 para Manizales Comparte: presupuesto por unidad estratégica,
ventas reales, tablero de control y presentación ejecutiva.

| Recurso | URL |
|---|---|
| **Producción** | https://presupuesto.manizalescomparte.com |
| **Repo** | https://github.com/digitaldev-mc/presupuesto-ventas |

**Stack:** React 18 · Vite 6 · Recharts · PHP 8 · MySQL · DreamHost VPS.

**Hosting:** solo DreamHost (`presupuesto.manizalescomparte.com`). No hay deploy en Vercel ni Supabase.

Cada usuario tiene **su propia sesión** y **sus propios datos** (login con correo y contraseña).

---

## 2. Cómo gestionar cambios

```bash
npm install          # si cambiaron dependencias
npm run dev          # frontend (Vite, puerto 5173)

# Desarrollo local con API PHP (otra terminal):
php -S 127.0.0.1:8080 -t .

npm run build        # probar build antes de subir
git add .
git commit -m "Descripción del cambio"
git push origin main
```

Al hacer `git push`, **GitHub Actions** despliega automáticamente en DreamHost (~30–60 s).

**Verificar:** GitHub → repo → **Actions** (verde = ok).

---

## 3. Arquitectura

```
Navegador (React SPA)
        │  cookies de sesión PHP
        ▼
Apache + PHP (DreamHost)
        ├── api/auth.php     → login / registro / logout
        └── api/state.php    → GET/POST estado del usuario autenticado
        │
        ▼
MySQL presupuesto_mc
        ├── users            → cuentas
        └── user_states      → JSON de datos por usuario
```

El frontend estático (`dist/`) se sirve desde Apache. No hay Node en producción.

---

## 4. Autenticación y datos por usuario

| Endpoint | Método | Descripción |
|---|---|---|
| `api/auth.php` | GET | Devuelve `{ user }` o `{ user: null }` |
| `api/auth.php` | POST | `{ action: "login", email, password }` |
| `api/auth.php` | POST | `{ action: "register", name, email, password }` |
| `api/auth.php` | POST | `{ action: "logout" }` |
| `api/state.php` | GET | Estado JSON del usuario (requiere sesión) |
| `api/state.php` | POST | `{ state: "<json string>" }` guardar |

- Contraseñas con `password_hash` (PHP).
- Sesión PHP con cookie `HttpOnly`.
- Registro habilitado por defecto (`allow_registration` en config); desactivar si solo admins crean cuentas.

**Campos guardados por usuario:** `overrides`, `priceOverrides`, `real`, `realIngresosOverride`,
`unitReal`, `unitSales`, `sales`, `kpis`, `vendedores`.

**Datos base del presupuesto** (catálogo 2026): `src/data/rawData.js` — igual para todos, en código.

---

## 5. Setup inicial en DreamHost (una vez)

### A) MySQL

1. Panel DreamHost → crear BD `presupuesto_mc` y usuario `presupuesto_user`.
2. Ejecutar `mysql/schema.sql` en phpMyAdmin.

### B) Config PHP en el servidor

```bash
ssh presupuesto_mzl@vps16389.dreamhostps.com
cd ~/presupuesto-src/api
cp config.example.php config.php
nano config.php   # pegar password real de MySQL
```

`config.php` **no va en Git** (está en `.gitignore`).

### C) Secrets GitHub Actions

| Secret | Valor |
|---|---|
| `VPS_HOST` | `vps16389.dreamhostps.com` |
| `VPS_USER` | `presupuesto_mzl` |
| `VPS_SSH_KEY` | llave privada de deploy |
| `VPS_WEB_PATH` | `/home/presupuesto_mzl/presupuesto.manizalescomparte.com` |

---

## 6. Estructura del proyecto

```
presupuesto-ventas-mc/
├── src/
│   ├── app/BudgetApp.jsx
│   ├── components/auth/          # LoginScreen, AuthGate
│   ├── utils/auth.js             # Cliente API auth
│   └── utils/storage.js          # localStorage + api/state.php
├── api/
│   ├── auth.php
│   ├── state.php
│   ├── bootstrap.php
│   ├── db.php
│   └── config.example.php
├── mysql/schema.sql
├── scripts/deploy.sh
└── .github/workflows/deploy.yml
```

---

## 7. Infraestructura

| Cosa | Valor |
|---|---|
| Dominio | `presupuesto.manizalescomparte.com` |
| VPS | `vps16389.dreamhostps.com` |
| Usuario VPS | `presupuesto_mzl` |
| Código en VPS | `~/presupuesto-src` |
| Web root | `~/presupuesto.manizalescomparte.com` |
| MySQL | `presupuesto_mc` @ `mysql.manizalescomparte.com` |

```bash
ssh presupuesto_mzl@vps16389.dreamhostps.com
tail -f ~/logs/presupuesto.manizalescomparte.com/https/error.log
bash ~/presupuesto-src/scripts/deploy.sh
```

---

## 8. Qué NO subir a Git

- `node_modules/`, `dist/`
- `api/config.php`
- `data/` (legacy JSON en disco, ya no se usa para usuarios nuevos)

### Reparar aislamiento entre usuarios

Si usuarios nuevos ven datos del admin (copia de migración):

```bash
# Diagnóstico
php ~/presupuesto-src/scripts/repair_user_states.php

# Asignar JSON legacy solo al admin (si aún no tiene fila)
php ~/presupuesto-src/scripts/repair_user_states.php --admin-email=admin@ejemplo.com

# Borrar filas duplicadas en otros usuarios (idénticas al admin)
php ~/presupuesto-src/scripts/repair_user_states.php --admin-email=admin@ejemplo.com --fix-duplicates
```

O en MySQL: `mysql/diagnose_user_states.sql`

---
