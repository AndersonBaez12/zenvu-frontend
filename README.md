# ZENVU Frontend

Aplicacion cliente de ZENVU construida con Expo / React Native (con salida web), TypeScript y pruebas con Jest.

## Requisitos
- Node.js 24 LTS y npm
- Git

## Instalacion
```bash
git clone https://github.com/AndersonBaez12/zenvu-frontend.git
cd zenvu-frontend
cp .env.example .env
npm ci
```

## Scripts
| Comando | Descripcion |
|---|---|
| `npm start` / `npm run web` | Servidor de desarrollo de Expo |
| `npm run lint` | ESLint (sin advertencias) |
| `npm run typecheck` | Verificacion de tipos con TypeScript |
| `npm test` | Pruebas con Jest |
| `npm run build:web` | Exportacion web en `dist/` |

## Estructura
```
src/        codigo (pantallas, componentes, hooks, datos, tema)
__tests__/  pruebas
docs/       documentacion y requisitos
assets/     recursos graficos
public/     archivos estaticos web
.github/    CI y plantilla de Pull Request
```

## Flujo de trabajo
Ramas `main` (versiones) y `develop` (integracion); todo cambio entra por Pull Request. Ver [CONTRIBUTING.md](CONTRIBUTING.md).

## Alcance
Este repositorio contiene solo el frontend. No incluye backend ni base de datos; los datos son simulados (`src/data`).

## Verificacion antes de un Pull Request
Antes de abrir un PR ejecute en local `npm run lint && npm run typecheck && npm test`. La integracion continua repite estas tres verificaciones en el check `verificar`.

## Licencia
Ver [LICENSE](LICENSE).
