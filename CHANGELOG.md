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
- Alerta de Dependabot en `zod` (severidad alta, dependencia transitiva de `@expo/cli`): descartada como riesgo tolerable porque solo afecta herramientas de desarrollo; su correccion exige Expo 58 y se revisara al actualizar Expo.

[Sin publicar]: https://github.com/AndersonBaez12/zenvu-frontend/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/AndersonBaez12/zenvu-frontend/releases/tag/v1.0.0
