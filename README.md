# meraki-video-enginecr

Sistema de edición audiovisual asistida por IA de Meraki Studio, operable desde iPhone.

- Estado, arquitectura y backlog: [MERAKI_MASTER.md](MERAKI_MASTER.md)
- Resultados de pruebas: [docs/TECHNICAL_TESTS.md](docs/TECHNICAL_TESTS.md)
- Instrucciones para Claude Code: [CLAUDE.md](CLAUDE.md)

```bash
npm ci
npm run doctor
npm run render   # out/MerakiPoc.mp4 + informe + hoja de contactos
```

Requiere Node.js 22.18 o superior y FFmpeg. No se admite material de clientes en este repositorio.

![Hoja de contactos de la prueba de concepto](docs/poc/contact-sheet.jpg)
