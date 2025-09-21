#!/usr/bin/env node

/**
 * 🏗️ Script de Configuración de Organización
 * 
 * Este script configura la organización de GitHub y todos los repositorios
 * del ecosistema PANAS de Panacea Icono S.A.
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config();

class OrganizationSetup {
    constructor() {
        this.octokit = null;
        this.organization = process.env.GITHUB_ORG_NAME || 'panacea-icono';
        this.setupSpinner = null;
    }

    /**
     * Inicializar cliente de GitHub
     */
    async initializeGitHubClient() {
        this.setupSpinner = ora('Inicializando cliente de GitHub...').start();

        try {
            if (process.env.GITHUB_APP_ID && process.env.GITHUB_APP_PRIVATE_KEY_PATH) {
                // Usar GitHub App
                const privateKey = await fs.readFile(process.env.GITHUB_APP_PRIVATE_KEY_PATH, 'utf8');

                this.octokit = new Octokit({
                    auth: createAppAuth({
                        appId: process.env.GITHUB_APP_ID,
                        privateKey: privateKey,
                        installationId: process.env.GITHUB_APP_INSTALLATION_ID,
                    }),
                });
            } else if (process.env.GITHUB_TOKEN) {
                // Usar Personal Access Token
                this.octokit = new Octokit({
                    auth: process.env.GITHUB_TOKEN,
                });
            } else {
                throw new Error('No se encontró token de GitHub. Configura GITHUB_TOKEN o GITHUB_APP_ID');
            }

            this.setupSpinner.succeed('Cliente de GitHub inicializado correctamente');
        } catch (error) {
            this.setupSpinner.fail(`Error al inicializar GitHub: ${error.message}`);
            throw error;
        }
    }

    /**
     * Verificar acceso a la organización
     */
    async verifyOrganizationAccess() {
        this.setupSpinner = ora('Verificando acceso a la organización...').start();

        try {
            const { data: org } = await this.octokit.rest.orgs.get({
                org: this.organization,
            });

            this.setupSpinner.succeed(`Acceso verificado a la organización: ${org.name}`);
            return org;
        } catch (error) {
            this.setupSpinner.fail(`Error al acceder a la organización: ${error.message}`);
            throw error;
        }
    }

    /**
     * Obtener lista de repositorios existentes
     */
    async getExistingRepositories() {
        this.setupSpinner = ora('Obteniendo repositorios existentes...').start();

        try {
            const { data: repos } = await this.octokit.rest.repos.listForOrg({
                org: this.organization,
                type: 'all',
                per_page: 100,
            });

            this.setupSpinner.succeed(`Encontrados ${repos.length} repositorios`);
            return repos;
        } catch (error) {
            this.setupSpinner.fail(`Error al obtener repositorios: ${error.message}`);
            throw error;
        }
    }

    /**
     * Crear repositorio si no existe
     */
    async createRepositoryIfNotExists(repoName, description, isPrivate = true) {
        try {
            await this.octokit.rest.repos.get({
                owner: this.organization,
                repo: repoName,
            });

            console.log(chalk.yellow(`⚠️  Repositorio ${repoName} ya existe`));
            return false;
        } catch (error) {
            if (error.status === 404) {
                this.setupSpinner = ora(`Creando repositorio ${repoName}...`).start();

                try {
                    await this.octokit.rest.repos.createInOrg({
                        org: this.organization,
                        name: repoName,
                        description: description,
                        private: isPrivate,
                        auto_init: true,
                        gitignore_template: 'Node',
                        license_template: 'mit',
                        has_issues: true,
                        has_projects: true,
                        has_wiki: true,
                        has_downloads: true,
                        allow_squash_merge: true,
                        allow_merge_commit: true,
                        allow_rebase_merge: true,
                        delete_branch_on_merge: true,
                    });

                    this.setupSpinner.succeed(`Repositorio ${repoName} creado correctamente`);
                    return true;
                } catch (createError) {
                    this.setupSpinner.fail(`Error al crear repositorio ${repoName}: ${createError.message}`);
                    throw createError;
                }
            } else {
                throw error;
            }
        }
    }

    /**
     * Configurar repositorios del ecosistema PANAS
     */
    async setupPanasEcosystem() {
        console.log(chalk.blue('\n🏥 Configurando ecosistema PANAS...'));

        const panasRepos = [
            {
                name: 'panas-app-frontend',
                description: 'Frontend principal de PANAS APP - Aplicación de salud digital',
                private: false,
            },
            {
                name: 'panas-app-backend',
                description: 'Backend API y servicios de PANAS APP',
                private: false,
            },
            {
                name: 'panas-app-mobile',
                description: 'Aplicación móvil nativa de PANAS APP',
                private: false,
            },
            {
                name: 'panas-token-contracts',
                description: 'Contratos inteligentes ASA de PANAS TOKEN en Algorand',
                private: false,
            },
            {
                name: 'panas-pay-service',
                description: 'Servicio de pagos P2P sin custodia PANAS PAY',
                private: false,
            },
            {
                name: 'panas-shop-platform',
                description: 'Marketplace de productos médicos tokenizados PANAS SHOP',
                private: false,
            },
        ];

        for (const repo of panasRepos) {
            await this.createRepositoryIfNotExists(repo.name, repo.description, repo.private);
        }
    }

    /**
     * Configurar repositorios de infraestructura
     */
    async setupInfrastructureRepos() {
        console.log(chalk.blue('\n🏗️ Configurando repositorios de infraestructura...'));

        const infraRepos = [
            {
                name: 'panas-infrastructure',
                description: 'Infraestructura como código para el ecosistema PANAS',
                private: true,
            },
            {
                name: 'panas-monitoring',
                description: 'Sistema de monitoreo y observabilidad',
                private: true,
            },
            {
                name: 'panas-documentation',
                description: 'Documentación técnica centralizada',
                private: false,
            },
            {
                name: 'panas-testing',
                description: 'Suite de pruebas centralizada',
                private: true,
            },
        ];

        for (const repo of infraRepos) {
            await this.createRepositoryIfNotExists(repo.name, repo.description, repo.private);
        }
    }

    /**
     * Configurar webhooks para sincronización
     */
    async setupWebhooks() {
        console.log(chalk.blue('\n🔗 Configurando webhooks...'));

        const webhookUrl = process.env.WEBHOOK_URL || 'https://api.panacea-icono.com/webhooks/github';
        const webhookSecret = process.env.WEBHOOK_SECRET || 'your-webhook-secret';

        try {
            const { data: repos } = await this.octokit.rest.repos.listForOrg({
                org: this.organization,
                type: 'all',
                per_page: 100,
            });

            for (const repo of repos) {
                try {
                    // Verificar si ya existe el webhook
                    const { data: hooks } = await this.octokit.rest.repos.listWebhooks({
                        owner: this.organization,
                        repo: repo.name,
                    });

                    const existingHook = hooks.find(hook => hook.config.url === webhookUrl);

                    if (!existingHook) {
                        await this.octokit.rest.repos.createWebhook({
                            owner: this.organization,
                            repo: repo.name,
                            config: {
                                url: webhookUrl,
                                content_type: 'json',
                                secret: webhookSecret,
                            },
                            events: [
                                'push',
                                'pull_request',
                                'issues',
                                'release',
                                'repository',
                            ],
                            active: true,
                        });

                        console.log(chalk.green(`✅ Webhook configurado para ${repo.name}`));
                    } else {
                        console.log(chalk.yellow(`⚠️  Webhook ya existe para ${repo.name}`));
                    }
                } catch (error) {
                    console.log(chalk.red(`❌ Error configurando webhook para ${repo.name}: ${error.message}`));
                }
            }
        } catch (error) {
            console.log(chalk.red(`❌ Error obteniendo repositorios para webhooks: ${error.message}`));
        }
    }

    /**
     * Configurar equipos de la organización
     */
    async setupTeams() {
        console.log(chalk.blue('\n👥 Configurando equipos...'));

        const teams = [
            {
                name: 'panas-core',
                description: 'Equipo principal de desarrollo de PANAS',
                privacy: 'closed',
                maintainers: [],
            },
            {
                name: 'panas-blockchain',
                description: 'Equipo especializado en blockchain y Algorand',
                privacy: 'closed',
                maintainers: [],
            },
            {
                name: 'panas-security',
                description: 'Equipo de seguridad y compliance',
                privacy: 'closed',
                maintainers: [],
            },
            {
                name: 'panas-devops',
                description: 'Equipo de DevOps e infraestructura',
                privacy: 'closed',
                maintainers: [],
            },
        ];

        for (const team of teams) {
            try {
                await this.octokit.rest.teams.create({
                    org: this.organization,
                    name: team.name,
                    description: team.description,
                    privacy: team.privacy,
                });

                console.log(chalk.green(`✅ Equipo ${team.name} creado`));
            } catch (error) {
                if (error.status === 422) {
                    console.log(chalk.yellow(`⚠️  Equipo ${team.name} ya existe`));
                } else {
                    console.log(chalk.red(`❌ Error creando equipo ${team.name}: ${error.message}`));
                }
            }
        }
    }

    /**
     * Generar reporte de configuración
     */
    async generateSetupReport() {
        console.log(chalk.blue('\n📊 Generando reporte de configuración...'));

        const report = {
            timestamp: new Date().toISOString(),
            organization: this.organization,
            repositories: await this.getExistingRepositories(),
            teams: [],
            webhooks: [],
        };

        // Obtener equipos
        try {
            const { data: teams } = await this.octokit.rest.teams.list({
                org: this.organization,
            });
            report.teams = teams;
        } catch (error) {
            console.log(chalk.yellow(`⚠️  No se pudieron obtener los equipos: ${error.message}`));
        }

        // Guardar reporte
        const reportPath = path.join(__dirname, '..', 'reports', 'setup-report.json');
        await fs.ensureDir(path.dirname(reportPath));
        await fs.writeJson(reportPath, report, { spaces: 2 });

        console.log(chalk.green(`✅ Reporte guardado en: ${reportPath}`));
        return report;
    }

    /**
     * Ejecutar configuración completa
     */
    async run() {
        try {
            console.log(chalk.blue.bold('\n🏗️  CONFIGURACIÓN DE ORGANIZACIÓN PANACEA ICONO S.A.'));
            console.log(chalk.gray('================================================\n'));

            // Verificar configuración
            const questions = [
                {
                    type: 'confirm',
                    name: 'proceed',
                    message: `¿Proceder con la configuración de la organización ${this.organization}?`,
                    default: true,
                },
            ];

            const answers = await inquirer.prompt(questions);
            if (!answers.proceed) {
                console.log(chalk.yellow('Configuración cancelada por el usuario'));
                return;
            }

            // Ejecutar pasos de configuración
            await this.initializeGitHubClient();
            await this.verifyOrganizationAccess();
            await this.setupPanasEcosystem();
            await this.setupInfrastructureRepos();
            await this.setupTeams();
            await this.setupWebhooks();

            const report = await this.generateSetupReport();

            console.log(chalk.green.bold('\n✅ CONFIGURACIÓN COMPLETADA EXITOSAMENTE'));
            console.log(chalk.gray('================================================'));
            console.log(chalk.white(`📊 Repositorios configurados: ${report.repositories.length}`));
            console.log(chalk.white(`👥 Equipos configurados: ${report.teams.length}`));
            console.log(chalk.white(`🔗 Webhooks configurados: ${report.webhooks.length}`));
            console.log(chalk.gray('\n📄 Reporte detallado guardado en reports/setup-report.json'));

        } catch (error) {
            console.error(chalk.red.bold('\n❌ ERROR EN LA CONFIGURACIÓN'));
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    }
}

// Ejecutar script si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
    const setup = new OrganizationSetup();
    setup.run();
}

export default OrganizationSetup;
