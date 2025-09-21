# 🌐 PANAS Ecosystem - Monorepo

<div align="center">

![PANAS Ecosystem](https://img.shields.io/badge/PANAS-ECOSYSTEM-00D4AA?style=for-the-badge&logo=medical-cross&logoColor=white)
![Monorepo](https://img.shields.io/badge/Monorepo-Architecture-FF6B6B?style=for-the-badge&logo=github&logoColor=white)
![Multi-Platform](https://img.shields.io/badge/Multi--Platform-iOS%20%7C%20Web%20%7C%20API-10B981?style=for-the-badge&logo=devices&logoColor=white)

**"El ecosistema completo de PANAS.app - Blockchain + IA + Estilo de vida"** 🚀

</div>

---

## 🎯 **Visión General**

El **PANAS Ecosystem** es un monorepo que contiene todas las aplicaciones, servicios y paquetes del ecosistema PANACEA. Diseñado para escalar desde Bolivia hacia el mundo, integrando medicina, blockchain, inteligencia artificial y estilo de vida.

### **Filosofía**
- **Monorepo**: Un solo repositorio para todo el ecosistema
- **Modular**: Componentes reutilizables y escalables
- **Multi-plataforma**: iOS, Web, API, Telegram
- **CI/CD**: Automatización completa de despliegue

---

## 🏗️ **Arquitectura del Monorepo**

```
panas-ecosystem/
├── apps/                          # Aplicaciones principales
│   ├── ios/                       # App iOS (SwiftUI)
│   ├── web/next/                  # Frontend Web (Next.js)
│   └── telegram-miniapp/          # Telegram Mini App
├── services/                      # Servicios backend
│   ├── api/fastapi/               # API principal (FastAPI)
│   └── workers/                   # Workers y jobs
├── packages/                      # Paquetes compartidos
│   ├── ui/                        # Design system
│   └── sdk/                       # SDK para consumir APIs
├── prompts/                       # Prompts de IA versionados
├── infra/                         # Infraestructura y DevOps
│   ├── docker/                    # Configuración Docker
│   └── ci/                        # Scripts de CI/CD
└── .github/                       # GitHub Actions y templates
    ├── workflows/                 # Workflows automatizados
    └── ISSUE_TEMPLATE/            # Templates de issues
```

---

## 🚀 **Getting Started**

### **Prerrequisitos**
- **Node.js**: 18+
- **Python**: 3.9+
- **Docker**: 20+
- **Xcode**: 14+ (para iOS)
- **Git**: 2.30+

### **Instalación Rápida**

```bash
# Clonar el repositorio
git clone https://github.com/panacea-icono/panas-ecosystem.git
cd panas-ecosystem

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Iniciar servicios con Docker
docker-compose up -d
```

### **Desarrollo Local**

```bash
# Frontend Web
cd apps/web/next
npm run dev
# http://localhost:3000

# API Backend
cd services/api/fastapi
uvicorn app.main:app --reload
# http://localhost:8000

# iOS App
cd apps/ios
open PanasApp.xcodeproj
# Abrir en Xcode
```

---

## 📱 **Aplicaciones**

### **iOS App** (`apps/ios/`)
- **Tecnología**: SwiftUI + Swift
- **Target**: iOS 16+
- **Features**: Wallet, IA, Salud, Educación
- **Deployment**: TestFlight + App Store

### **Web App** (`apps/web/next/`)
- **Tecnología**: Next.js 14 + TypeScript
- **Styling**: Tailwind CSS
- **Features**: Landing, Dashboard, Marketplace
- **Deployment**: Vercel

### **Telegram Mini App** (`apps/telegram-miniapp/`)
- **Tecnología**: React + TypeScript
- **Features**: Wallet, Pagos, NFTs
- **Deployment**: Telegram Cloud

---

## 🔧 **Servicios**

### **API Principal** (`services/api/fastapi/`)
- **Tecnología**: FastAPI + Python
- **Database**: PostgreSQL
- **Features**: Auth, Users, Tokens, IA
- **Deployment**: Heroku + Docker

### **Workers** (`services/workers/`)
- **Tecnología**: Python + Celery
- **Features**: Jobs de IA, Notificaciones
- **Deployment**: Heroku + Redis

---

## 📦 **Paquetes**

### **UI Package** (`packages/ui/`)
- **Tecnología**: React + TypeScript
- **Features**: Componentes reutilizables
- **Usage**: `@panas/ui`

### **SDK Package** (`packages/sdk/`)
- **Tecnología**: TypeScript
- **Features**: Cliente para APIs
- **Usage**: `@panas/sdk`

---

## 🤖 **IA y Prompts**

### **Prompts** (`prompts/`)
- **IA Creativa**: Stable Diffusion, Fluxus
- **Chatbots Médicos**: Especializados
- **Generación de Contenido**: Automatizada
- **Versionado**: Git para control de cambios

---

## 🐳 **Infraestructura**

### **Docker** (`infra/docker/`)
- **Development**: `docker-compose.dev.yml`
- **Production**: `docker-compose.prod.yml`
- **Services**: API, DB, Redis, Workers

### **CI/CD** (`infra/ci/`)
- **GitHub Actions**: Automatización completa
- **Testing**: Unit, Integration, E2E
- **Deployment**: Multi-environment

---

## 🔐 **Seguridad**

### **Mejores Prácticas**
- **Secrets**: Nunca en el código
- **Dependencies**: Auditoría continua
- **Code**: Linting y formatting
- **Commits**: Conventional Commits

### **Compliance**
- **GDPR**: Protección de datos
- **HIPAA**: Seguridad médica
- **PCI**: Pagos seguros
- **SOC2**: Auditoría de seguridad

---

## 📊 **Monitoreo**

### **Métricas**
- **Uptime**: 99.9% objetivo
- **Performance**: < 200ms API
- **Errors**: < 0.1% error rate
- **Coverage**: > 80% test coverage

### **Herramientas**
- **APM**: Sentry
- **Analytics**: PostHog
- **Logs**: Centralized logging
- **Metrics**: Prometheus + Grafana

---

## 🤝 **Contribución**

### **Flujo de Trabajo**
1. **Fork** del repositorio
2. **Branch** feature: `git checkout -b feature/nueva-funcionalidad`
3. **Commit**: `git commit -m 'feat: agregar nueva funcionalidad'`
4. **Push**: `git push origin feature/nueva-funcionalidad`
5. **PR**: Crear Pull Request

### **Convenciones**
- **Commits**: [Conventional Commits](https://conventionalcommits.org/)
- **Branches**: `feature/`, `bugfix/`, `hotfix/`
- **Code Style**: ESLint + Prettier
- **Testing**: Mínimo 80% coverage

---

## 📚 **Documentación**

### **Guías**
- [Arquitectura](docs/architecture.md)
- [Desarrollo](docs/development.md)
- [Despliegue](docs/deployment.md)
- [API](docs/api.md)

### **APIs**
- [API Docs](https://api.panas.app/docs)
- [OpenAPI](https://api.panas.app/openapi.json)
- [Postman](docs/postman-collection.json)

---

## 🌍 **Despliegue**

### **Environments**
- **Development**: Local + Docker
- **Staging**: Heroku + Vercel Preview
- **Production**: Heroku + Vercel

### **URLs**
- **Web**: https://panas.app
- **API**: https://api.panas.app
- **Docs**: https://docs.panas.app

---

## 📞 **Soporte**

### **Canales**
- **GitHub Issues**: Para bugs y features
- **Discord**: Para chat en tiempo real
- **Email**: repositorios.panacea@gmail.com

### **Recursos**
- **Website**: [panas.app](https://panas.app)
- **Documentación**: [docs.panas.app](https://docs.panas.app)
- **Status**: [status.panas.app](https://status.panas.app)

---

<div align="center">

### **"Construyendo el futuro de la tecnología médica, un commit a la vez."** 🚀

**¡Únete a la revolución PANACEA!** 💻

[![GitHub](https://img.shields.io/badge/GitHub-Contribute-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/panacea-icono/panas-ecosystem)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/panacea)

</div>

---

*Última actualización: Enero 2025*
