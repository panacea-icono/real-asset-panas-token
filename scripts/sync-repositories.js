#!/usr/bin/env node

/**
 * 🔄 Script de Sincronización de Repositorios
 * 
 * Este script sincroniza configuraciones, workflows y templates
 * entre el Master Repository y todos los repositorios de la organización.
 */

import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';
import dotenv from 'dotenv';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config();

class RepositorySync {
    constructor() {
        this.octokit = null;
        this.organization = process.env.GITHUB_ORG_NAME || 'panacea-icono';
        this.masterRepo = process.env.MASTER_REPO_NAME || 'PANACEA-MASTER-REPOSITORY';
        this.syncSpinner = null;
        this.syncResults = [];
    }

    /**
     * Inicializar cliente de GitHub
     */
    async initializeGitHubClient() {
        this.syncSpinner = ora('Inicializando cliente de GitHub...').start();

        try {
            if (process.env.GITHUB_APP_ID && process.env.GITHUB_APP_PRIVATE_KEY_PATH) {
                const privateKey = await fs.readFile(process.env.GITHUB_APP_PRIVATE_KEY_PATH, 'utf8');

                this.octokit = new Octokit({
                    auth: createAppAuth({
                        appId: process.env.GITHUB_APP_ID,
                        privateKey: privateKey,
                        installationId: process.env.GITHUB_APP_INSTALLATION_ID,
                    }),
                });
            } else if (process.env.GITHUB_TOKEN) {
                this.octokit = new Octokit({
                    auth: process.env.GITHUB_TOKEN,
                });
            } else {
                throw new Error('No se encontró token de GitHub');
            }

            this.syncSpinner.succeed('Cliente de GitHub inicializado');
        } catch (error) {
            this.syncSpinner.fail(`Error al inicializar GitHub: ${error.message}`);
            throw error;
        }
    }

    /**
     * Obtener lista de repositorios objetivo
     */
    async getTargetRepositories(filter = 'all') {
        this.syncSpinner = ora('Obteniendo repositorios objetivo...').start();

        try {
            const { data: repos } = await this.octokit.rest.repos.listForOrg({
                org: this.organization,
                type: 'all',
                per_page: 100,
                sort: 'updated',
                direction: 'desc',
            });

            let filteredRepos = repos;

            if (filter !== 'all') {
                const filters = filter.split(',').map(f => f.trim());
                filteredRepos = repos.filter(repo =>
                    filters.some(f => repo.name.includes(f))
                );
            }

            // Excluir el master repository
            filteredRepos = filteredRepos.filter(repo => repo.name !== this.masterRepo);

            this.syncSpinner.succeed(`Encontrados ${filteredRepos.length} repositorios para sincronizar`);
            return filteredRepos;
        } catch (error) {
            this.syncSpinner.fail(`Error al obtener repositorios: ${error.message}`);
            throw error;
        }
    }

    /**
     * Sincronizar workflows de GitHub Actions
     */
    async syncWorkflows(repo) {
        const workflowsPath = path.join(__dirname, '..', '.github', 'workflows');
        const workflows = await fs.readdir(workflowsPath);

        for (const workflow of workflows) {
            if (!workflow.endsWith('.yml') && !workflow.endsWith('.yaml')) continue;

            try {
                const workflowContent = await fs.readFile(
                    path.join(workflowsPath, workflow),
                    'utf8'
                );

                // Personalizar workflow para el repositorio específico
                const personalizedContent = this.personalizeWorkflow(workflowContent, repo);

                // Crear o actualizar workflow en el repositorio
                await this.octokit.rest.repos.createOrUpdateFileContents({
                    owner: this.organization,
                    repo: repo.name,
                    path: `.github/workflows/${workflow}`,
                    message: `🔄 Sync workflow: ${workflow}`,
                    content: Buffer.from(personalizedContent).toString('base64'),
                    branch: 'main',
                });

                console.log(chalk.green(`  ✅ Workflow ${workflow} sincronizado`));
            } catch (error) {
                console.log(chalk.red(`  ❌ Error sincronizando ${workflow}: ${error.message}`));
            }
        }
    }

    /**
     * Personalizar workflow para repositorio específico
     */
    personalizeWorkflow(content, repo) {
        // Reemplazar variables específicas del repositorio
        let personalized = content
            .replace(/\{\{REPO_NAME\}\}/g, repo.name)
            .replace(/\{\{REPO_DESCRIPTION\}\}/g, repo.description || '')
            .replace(/\{\{ORGANIZATION\}\}/g, this.organization)
            .replace(/\{\{MASTER_REPO\}\}/g, this.masterRepo);

        // Configuraciones específicas por tipo de repositorio
        if (repo.name.includes('frontend')) {
            personalized = personalized.replace(/NODE_VERSION: '18'/g, "NODE_VERSION: '18'");
            personalized = personalized.replace(/pnpm install/g, 'pnpm install --frozen-lockfile');
        }

        if (repo.name.includes('mobile')) {
            personalized = personalized.replace(/NODE_VERSION: '18'/g, "NODE_VERSION: '18'");
            personalized = personalized.replace(/pnpm install/g, 'npm install');
        }

        if (repo.name.includes('contracts') || repo.name.includes('token')) {
            personalized = personalized.replace(/NODE_VERSION: '18'/g, "NODE_VERSION: '18'");
            personalized = personalized.replace(/pnpm install/g, 'npm install');
        }

        return personalized;
    }

    /**
     * Sincronizar templates de issues y PRs
     */
    async syncTemplates(repo) {
        const templatesPath = path.join(__dirname, '..', '.github', 'templates');

        if (!await fs.pathExists(templatesPath)) {
            return;
        }

        const templates = await fs.readdir(templatesPath);

        for (const template of templates) {
            try {
                const templateContent = await fs.readFile(
                    path.join(templatesPath, template),
                    'utf8'
                );

                // Personalizar template
                const personalizedContent = templateContent
                    .replace(/\{\{REPO_NAME\}\}/g, repo.name)
                    .replace(/\{\{ORGANIZATION\}\}/g, this.organization);

                // Crear o actualizar template
                await this.octokit.rest.repos.createOrUpdateFileContents({
                    owner: this.organization,
                    repo: repo.name,
                    path: `.github/${template}`,
                    message: `📝 Sync template: ${template}`,
                    content: Buffer.from(personalizedContent).toString('base64'),
                    branch: 'main',
                });

                console.log(chalk.green(`  ✅ Template ${template} sincronizado`));
            } catch (error) {
                console.log(chalk.red(`  ❌ Error sincronizando ${template}: ${error.message}`));
            }
        }
    }

    /**
     * Sincronizar configuración de branch protection
     */
    async syncBranchProtection(repo) {
        try {
            const protectionRules = {
                required_status_checks: {
                    strict: true,
                    contexts: ['ci', 'security-scan', 'dependency-check'],
                },
                enforce_admins: true,
                required_pull_request_reviews: {
                    required_approving_review_count: 2,
                    dismiss_stale_reviews: true,
                    require_code_owner_reviews: true,
                },
                restrictions: null,
                allow_force_pushes: false,
                allow_deletions: false,
            };

            await this.octokit.rest.repos.updateBranchProtection({
                owner: this.organization,
                repo: repo.name,
                branch: 'main',
                ...protectionRules,
            });

            console.log(chalk.green(`  ✅ Branch protection configurada`));
        } catch (error) {
            console.log(chalk.red(`  ❌ Error configurando branch protection: ${error.message}`));
        }
    }

    /**
     * Sincronizar labels del repositorio
     */
    async syncLabels(repo) {
        const labels = [
            { name: 'bug', color: 'd73a4a', description: 'Algo no funciona' },
            { name: 'enhancement', color: 'a2eeef', description: 'Nueva funcionalidad' },
            { name: 'documentation', color: '0075ca', description: 'Mejoras en documentación' },
            { name: 'good first issue', color: '7057ff', description: 'Buen primer issue' },
            { name: 'help wanted', color: '008672', description: 'Se necesita ayuda' },
            { name: 'priority: high', color: 'ff0000', description: 'Prioridad alta' },
            { name: 'priority: medium', color: 'ffa500', description: 'Prioridad media' },
            { name: 'priority: low', color: 'ffff00', description: 'Prioridad baja' },
            { name: 'blockchain', color: '1f2937', description: 'Relacionado con blockchain' },
            { name: 'medical', color: '10b981', description: 'Relacionado con salud' },
            { name: 'security', color: 'ef4444', description: 'Relacionado con seguridad' },
            { name: 'panas-app', color: '3b82f6', description: 'PANAS APP' },
            { name: 'panas-token', color: '8b5cf6', description: 'PANAS TOKEN' },
            { name: 'panas-pay', color: 'f59e0b', description: 'PANAS PAY' },
            { name: 'panas-shop', color: 'ec4899', description: 'PANAS SHOP' },
        ];

        for (const label of labels) {
            try {
                await this.octokit.rest.issues.createLabel({
                    owner: this.organization,
                    repo: repo.name,
                    name: label.name,
                    color: label.color,
                    description: label.description,
                });

                console.log(chalk.green(`  ✅ Label ${label.name} creado`));
            } catch (error) {
                if (error.status === 422) {
                    // Label ya existe, actualizar
                    try {
                        await this.octokit.rest.issues.updateLabel({
                            owner: this.organization,
                            repo: repo.name,
                            name: label.name,
                            color: label.color,
                            description: label.description,
                        });
                        console.log(chalk.yellow(`  🔄 Label ${label.name} actualizado`));
                    } catch (updateError) {
                        console.log(chalk.red(`  ❌ Error actualizando label ${label.name}: ${updateError.message}`));
                    }
                } else {
                    console.log(chalk.red(`  ❌ Error creando label ${label.name}: ${error.message}`));
                }
            }
        }
    }

    /**
     * Sincronizar configuración de seguridad
     */
    async syncSecuritySettings(repo) {
        try {
            // Configurar security policy
            const securityPolicy = `# Política de Seguridad

## Reportar Vulnerabilidades

Si encuentras una vulnerabilidad de seguridad, por favor:

1. **NO** crear un issue público
2. Enviar un email a security@panacea-icono.com
3. Incluir detalles de la vulnerabilidad
4. Esperar respuesta en 24-48 horas

## Proceso de Reporte

- **Respuesta inicial**: 24-48 horas
- **Resolución**: 7-14 días (dependiendo de la severidad)
- **Disclosure**: Coordinado con el reportero

## Alcance

Esta política se aplica a todos los repositorios de Panacea Icono S.A.

## Recompensas

Ofrecemos recompensas por vulnerabilidades reportadas de manera responsable.

---

**Panacea Icono S.A. - Seguridad en Salud Digital**`;

            await this.octokit.rest.repos.createOrUpdateFileContents({
                owner: this.organization,
                repo: repo.name,
                path: 'SECURITY.md',
                message: '🛡️ Add security policy',
                content: Buffer.from(securityPolicy).toString('base64'),
                branch: 'main',
            });

            console.log(chalk.green(`  ✅ Security policy configurada`));
        } catch (error) {
            console.log(chalk.red(`  ❌ Error configurando security policy: ${error.message}`));
        }
    }

    /**
     * Sincronizar un repositorio individual
     */
    async syncSingleRepository(repo) {
        console.log(chalk.blue(`\n🔄 Sincronizando ${repo.name}...`));

        const syncResult = {
            repository: repo.name,
            timestamp: new Date().toISOString(),
            workflows: 0,
            templates: 0,
            labels: 0,
            errors: [],
        };

        try {
            // Sincronizar workflows
            await this.syncWorkflows(repo);
            syncResult.workflows = 1;

            // Sincronizar templates
            await this.syncTemplates(repo);
            syncResult.templates = 1;

            // Sincronizar branch protection
            await this.syncBranchProtection(repo);

            // Sincronizar labels
            await this.syncLabels(repo);
            syncResult.labels = 1;

            // Sincronizar configuración de seguridad
            await this.syncSecuritySettings(repo);

            console.log(chalk.green(`✅ ${repo.name} sincronizado correctamente`));
        } catch (error) {
            syncResult.errors.push(error.message);
            console.log(chalk.red(`❌ Error sincronizando ${repo.name}: ${error.message}`));
        }

        this.syncResults.push(syncResult);
    }

    /**
     * Generar reporte de sincronización
     */
    async generateSyncReport() {
        const report = {
            timestamp: new Date().toISOString(),
            organization: this.organization,
            totalRepositories: this.syncResults.length,
            successfulSyncs: this.syncResults.filter(r => r.errors.length === 0).length,
            failedSyncs: this.syncResults.filter(r => r.errors.length > 0).length,
            results: this.syncResults,
        };

        const reportPath = path.join(__dirname, '..', 'reports', 'sync-report.json');
        await fs.ensureDir(path.dirname(reportPath));
        await fs.writeJson(reportPath, report, { spaces: 2 });

        console.log(chalk.blue(`\n📊 Reporte de sincronización guardado en: ${reportPath}`));
        return report;
    }

    /**
     * Ejecutar sincronización completa
     */
    async run() {
        try {
            console.log(chalk.blue.bold('\n🔄 SINCRONIZACIÓN DE REPOSITORIOS'));
            console.log(chalk.gray('=====================================\n'));

            // Obtener parámetros
            const questions = [
                {
                    type: 'input',
                    name: 'filter',
                    message: 'Filtrar repositorios (separados por comas, o "all" para todos):',
                    default: 'all',
                },
                {
                    type: 'confirm',
                    name: 'proceed',
                    message: '¿Proceder con la sincronización?',
                    default: true,
                },
            ];

            const answers = await inquirer.prompt(questions);
            if (!answers.proceed) {
                console.log(chalk.yellow('Sincronización cancelada'));
                return;
            }

            // Ejecutar sincronización
            await this.initializeGitHubClient();
            const repositories = await this.getTargetRepositories(answers.filter);

            console.log(chalk.blue(`\nIniciando sincronización de ${repositories.length} repositorios...\n`));

            for (const repo of repositories) {
                await this.syncSingleRepository(repo);
            }

            const report = await this.generateSyncReport();

            console.log(chalk.green.bold('\n✅ SINCRONIZACIÓN COMPLETADA'));
            console.log(chalk.gray('================================'));
            console.log(chalk.white(`📊 Total repositorios: ${report.totalRepositories}`));
            console.log(chalk.green(`✅ Exitosos: ${report.successfulSyncs}`));
            console.log(chalk.red(`❌ Fallidos: ${report.failedSyncs}`));

        } catch (error) {
            console.error(chalk.red.bold('\n❌ ERROR EN LA SINCRONIZACIÓN'));
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    }
}

// Ejecutar script si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
    const sync = new RepositorySync();
    sync.run();
}

export default RepositorySync;
