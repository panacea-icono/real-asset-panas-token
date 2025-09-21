# 📖 Guía de Uso del Master Repository Orquestador

## 🎯 **Introducción**

Esta guía te ayudará a utilizar el **Master Repository Orquestador** de **Panacea Icono S.A.** para gestionar, sincronizar y automatizar todos los repositorios de la organización de manera eficiente.

## 🚀 **Inicio Rápido**

### **1. Configuración Inicial**

#### **Prerrequisitos**
- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Git >= 2.30.0
- Cuenta de GitHub con acceso a la organización

#### **Instalación**
```bash
# Clonar el Master Repository
git clone https://github.com/panacea-icono/PANACEA-MASTER-REPOSITORY.git
cd PANACEA-MASTER-REPOSITORY

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp env.example .env
# Editar .env con tus credenciales
```

#### **Configuración de Variables de Entorno**
```bash
# GitHub Configuration
GITHUB_ORG_NAME=panacea-icono
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Algorand Configuration
ALGORAND_NETWORK=testnet
ALGORAND_API_KEY=your_algorand_api_key

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/panacea_master
```

### **2. Configuración de la Organización**

```bash
# Configurar la organización completa
pnpm run setup:organization

# Verificar configuración
pnpm run monitor:status
```

## 🔧 **Scripts Principales**

### **Gestión de Organización**

#### **Configurar Organización**
```bash
pnpm run setup:organization
```
**Funcionalidades:**
- Crea repositorios del ecosistema PANAS
- Configura equipos de la organización
- Establece webhooks de sincronización
- Genera reporte de configuración

#### **Sincronizar Repositorios**
```bash
# Sincronizar todos los repositorios
pnpm run sync:repositories

# Sincronizar repositorios específicos
node scripts/sync-repositories.js --filter="panas-app,panas-token"
```

**Funcionalidades:**
- Sincroniza workflows de GitHub Actions
- Actualiza templates de issues y PRs
- Configura branch protection
- Sincroniza labels y configuraciones de seguridad

### **Gestión de Templates**

#### **Crear Nuevo Repositorio desde Template**
```bash
pnpm run create:template
```

**Proceso Interactivo:**
1. Selecciona template (panas-app, panas-token, panas-pay, panas-shop)
2. Ingresa nombre del repositorio
3. Configura descripción y visibilidad
4. Personaliza template automáticamente
5. Crea repositorio en GitHub
6. Sube código y configura repositorio

#### **Actualizar Templates**
```bash
pnpm run update:templates
```

**Funcionalidades:**
- Actualiza todos los templates existentes
- Propaga cambios a repositorios existentes
- Genera reporte de actualizaciones

### **Monitoreo y Reportes**

#### **Monitorear Estado**
```bash
pnpm run monitor:status
```

**Métricas Incluidas:**
- Estado de sincronización de repositorios
- Métricas de seguridad
- Estado de builds y deployments
- Métricas de compliance

#### **Generar Reportes**
```bash
pnpm run docs:generate
```

**Reportes Generados:**
- Reporte de sincronización
- Reporte de seguridad
- Reporte de compliance
- Dashboard de métricas

## 🏗️ **Workflows de GitHub Actions**

### **1. Workflow Orquestador Principal**

**Archivo:** `.github/workflows/orchestrator.yml`

**Triggers:**
- Push a rama `main` o `develop`
- Repository dispatch events
- Manual dispatch

**Funcionalidades:**
- Sincronización automática de repositorios
- Actualización de templates
- Despliegue de workflows
- Escaneo de seguridad
- Actualización de dependencias

### **2. Repository Dispatch Handler**

**Archivo:** `.github/workflows/repository-dispatch.yml`

**Eventos Soportados:**
- `sync-repository`: Sincronizar repositorio específico
- `update-template`: Actualizar template específico
- `deploy-workflow`: Desplegar workflow específico
- `security-scan`: Ejecutar escaneo de seguridad
- `dependency-update`: Actualizar dependencias

### **3. Security Scan Workflow**

**Archivo:** `.github/workflows/security-scan.yml`

**Tipos de Escaneo:**
- **Dependencies**: Vulnerabilidades en dependencias
- **Secrets**: Detección de secretos expuestos
- **Code**: Análisis de código estático
- **Infrastructure**: Configuración de infraestructura
- **Blockchain**: Seguridad de contratos inteligentes
- **Medical Compliance**: Cumplimiento médico (HIPAA, FDA)

## 📋 **Casos de Uso Comunes**

### **1. Crear Nueva Aplicación PANAS**

```bash
# 1. Crear repositorio desde template
pnpm run create:template

# Seleccionar: panas-app
# Nombre: mi-nueva-app-panas
# Descripción: Nueva aplicación de salud digital
# Privado: No

# 2. Configurar repositorio
cd ../mi-nueva-app-panas
pnpm install
pnpm run dev

# 3. Sincronizar con Master Repository
# El repositorio se sincroniza automáticamente
```

### **2. Actualizar Workflows en Todos los Repositorios**

```bash
# 1. Modificar workflow en Master Repository
# Editar .github/workflows/orchestrator.yml

# 2. Commit y push
git add .
git commit -m "feat: update orchestrator workflow"
git push origin main

# 3. Sincronizar automáticamente
# El workflow se propaga automáticamente a todos los repositorios
```

### **3. Ejecutar Escaneo de Seguridad**

```bash
# Escaneo completo
pnpm run security:scan

# Escaneo específico
node scripts/security-scan.js --type=dependencies --repos="panas-app-frontend,panas-app-backend"

# Escaneo de compliance médico
node scripts/security-scan.js --type=medical --standard=hipaa
```

### **4. Actualizar Dependencias**

```bash
# Actualizar todas las dependencias
pnpm run update:dependencies

# Actualizar dependencias específicas
node scripts/update-dependencies.js --repos="panas-app-frontend" --packages="react,next.js"
```

## 🔐 **Gestión de Seguridad**

### **1. Configuración de Secretos**

```bash
# Configurar secretos de GitHub
gh secret set GITHUB_TOKEN --body "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
gh secret set ALGORAND_API_KEY --body "your_algorand_api_key"
gh secret set DATABASE_URL --body "postgresql://user:password@localhost:5432/panacea_master"
```

### **2. Configuración de Branch Protection**

```bash
# Configurar branch protection para repositorio específico
node scripts/sync-branch-protection.js --repo="panas-app-frontend" --branch="main"
```

### **3. Configuración de Labels de Seguridad**

```bash
# Sincronizar labels de seguridad
node scripts/sync-labels.js --repo="panas-app-frontend" --type="security"
```

## 📊 **Monitoreo y Alertas**

### **1. Dashboard Principal**

Accede al dashboard en: `https://github.com/panacea-icono/PANACEA-MASTER-REPOSITORY/monitoring`

**Métricas Disponibles:**
- Estado de repositorios
- Métricas de sincronización
- Alertas de seguridad
- Métricas de performance

### **2. Configuración de Alertas**

```bash
# Configurar alertas de Slack
node scripts/configure-alerts.js --service=slack --webhook="https://hooks.slack.com/services/xxx/xxx/xxx"

# Configurar alertas de Discord
node scripts/configure-alerts.js --service=discord --webhook="https://discord.com/api/webhooks/xxx/xxx"
```

### **3. Reportes Automáticos**

Los reportes se generan automáticamente:
- **Diario**: Reporte de estado general
- **Semanal**: Reporte de seguridad y compliance
- **Mensual**: Reporte de métricas y KPIs

## 🛠️ **Troubleshooting**

### **Problemas Comunes**

#### **Error de Autenticación**
```bash
# Verificar token de GitHub
gh auth status

# Renovar token
gh auth refresh
```

#### **Error de Sincronización**
```bash
# Verificar permisos del repositorio
gh api repos/panacea-icono/panas-app-frontend

# Reintentar sincronización
pnpm run sync:repositories --retry
```

#### **Error de Template**
```bash
# Verificar template
ls templates/

# Limpiar cache
pnpm run clean
pnpm install
```

### **Logs y Debugging**

```bash
# Habilitar logs detallados
DEBUG=true pnpm run sync:repositories

# Ver logs de GitHub Actions
gh run list --repo panacea-icono/PANACEA-MASTER-REPOSITORY
gh run view <run-id> --log
```

## 📚 **Recursos Adicionales**

### **Documentación Técnica**
- [Arquitectura del Sistema](architecture.md)
- [Configuración Avanzada](configuration.md)
- [Guía de Seguridad](security.md)
- [API Reference](api-reference.md)

### **Comunidad y Soporte**
- **GitHub Issues**: [Reportar problemas](https://github.com/panacea-icono/PANACEA-MASTER-REPOSITORY/issues)
- **Discord**: [Canal de soporte](https://discord.gg/panacea)
- **Email**: dev@panacea-icono.com

### **Ejemplos y Tutoriales**
- [Crear tu primera app PANAS](tutorials/first-panas-app.md)
- [Configurar blockchain integration](tutorials/blockchain-setup.md)
- [Implementar compliance médico](tutorials/medical-compliance.md)

---

<div align="center">
  <strong>📖 Guía completa para dominar el Master Repository Orquestador 📖</strong>
</div>
