# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

## [1.0.0] - 2026-12-11
### Added
- Autenticacion y registro de usuarios (comprador, empresa, administrador).
- Flujo del comprador: catalogo, detalle de producto, compra, despacho y postventa.
- Modulo de empresa: cuenta, sucursales, notificaciones y bot.
- Modulo de administrador: gestion y cupones.
- Integracion continua con GitHub Actions (lint, typecheck y pruebas).
- Documentacion del repositorio: README, CONTRIBUTING, LICENSE, plantilla de PR.

### Security
- Reglas de rama en `main` y `develop`: Pull Request con 1 aprobacion y check `verificar` obligatorio.
- Dependabot alerts, Dependabot security updates, secret scanning y push protection activados.

### Known issues
- Alertas de Dependabot descartadas con justificacion (todas son dependencias transitivas):
  - `zod` (alta), `minimatch` y `glob` (moderadas): llegan solo por herramientas de compilacion y pruebas de Expo, no van en la app publicada. La correccion de `zod` exige Expo 58 y se revisara al actualizar Expo.
  - `css-what` (moderadas): llega por `react-native-svg`, pero la app solo usa sus componentes declarativos y no analiza selectores CSS.

[Sin publicar]: https://github.com/AndersonBaez12/zenvu-frontend/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/AndersonBaez12/zenvu-frontend/releases/tag/v1.0.0
