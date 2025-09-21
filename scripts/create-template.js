#!/usr/bin/env node

/**
 * 🏗️ Script de Creación de Templates
 * 
 * Este script crea nuevos repositorios basados en los Golden Templates
 * del Master Repository de Panacea Icono S.A.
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
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config();

class TemplateCreator {
    constructor() {
        this.octokit = null;
        this.organization = process.env.GITHUB_ORG_NAME || 'panacea-icono';
        this.masterRepo = process.env.MASTER_REPO_NAME || 'PANACEA-MASTER-REPOSITORY';
        this.templatesPath = path.join(__dirname, '..', 'templates');
        this.creationSpinner = null;
    }

    /**
     * Inicializar cliente de GitHub
     */
    async initializeGitHubClient() {
        this.creationSpinner = ora('Inicializando cliente de GitHub...').start();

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

            this.creationSpinner.succeed('Cliente de GitHub inicializado');
        } catch (error) {
            this.creationSpinner.fail(`Error al inicializar GitHub: ${error.message}`);
            throw error;
        }
    }

    /**
     * Obtener templates disponibles
     */
    async getAvailableTemplates() {
        const templates = await fs.readdir(this.templatesPath);
        return templates.filter(template => {
            const templatePath = path.join(this.templatesPath, template);
            return fs.statSync(templatePath).isDirectory();
        });
    }

    /**
     * Mostrar información del template
     */
    async showTemplateInfo(templateName) {
        const templatePath = path.join(this.templatesPath, templateName);
        const readmePath = path.join(templatePath, 'README.md');

        if (await fs.pathExists(readmePath)) {
            const readme = await fs.readFile(readmePath, 'utf8');
            const lines = readme.split('\n');

            console.log(chalk.blue(`\n📋 Información del Template: ${templateName}`));
            console.log(chalk.gray('='.repeat(50)));

            // Mostrar descripción
            const descriptionLine = lines.find(line => line.startsWith('## 🎯 **Descripción del Template**'));
            if (descriptionLine) {
                const descIndex = lines.indexOf(descriptionLine);
                if (descIndex + 1 < lines.length) {
                    console.log(chalk.white(lines[descIndex + 1]));
                }
            }

            // Mostrar características principales
            const featuresLine = lines.find(line => line.includes('**Características Principales**'));
            if (featuresLine) {
                const featuresIndex = lines.indexOf(featuresLine);
                console.log(chalk.blue('\n🚀 Características:'));
                for (let i = featuresIndex + 1; i < lines.length && i < featuresIndex + 10; i++) {
                    if (lines[i].startsWith('- ')) {
                        console.log(chalk.gray(`  ${lines[i]}`));
                    } else if (lines[i].startsWith('##')) {
                        break;
                    }
                }
            }
        }
    }

    /**
     * Personalizar template para el nuevo repositorio
     */
    async personalizeTemplate(templatePath, repoName, repoDescription, isPrivate) {
        const personalizedPath = path.join(__dirname, '..', 'temp', repoName);

        // Copiar template
        await fs.copy(templatePath, personalizedPath);

        // Personalizar archivos
        const filesToPersonalize = [
            'package.json',
            'README.md',
            'next.config.js',
            'tailwind.config.js',
            'tsconfig.json',
            '.env.example',
        ];

        for (const file of filesToPersonalize) {
            const filePath = path.join(personalizedPath, file);

            if (await fs.pathExists(filePath)) {
                let content = await fs.readFile(filePath, 'utf8');

                // Reemplazar variables
                content = content
                    .replace(/\{\{REPO_NAME\}\}/g, repoName)
                    .replace(/\{\{REPO_DESCRIPTION\}\}/g, repoDescription)
                    .replace(/\{\{ORGANIZATION\}\}/g, this.organization)
                    .replace(/\{\{MASTER_REPO\}\}/g, this.masterRepo)
                    .replace(/\{\{IS_PRIVATE\}\}/g, isPrivate ? 'true' : 'false')
                    .replace(/\{\{CURRENT_DATE\}\}/g, new Date().toISOString().split('T')[0])
                    .replace(/\{\{CURRENT_YEAR\}\}/g, new Date().getFullYear().toString());

                await fs.writeFile(filePath, content);
            }
        }

        return personalizedPath;
    }

    /**
     * Crear repositorio en GitHub
     */
    async createGitHubRepository(repoName, repoDescription, isPrivate) {
        try {
            const { data: repo } = await this.octokit.rest.repos.createInOrg({
                org: this.organization,
                name: repoName,
                description: repoDescription,
                private: isPrivate,
                auto_init: false,
                has_issues: true,
                has_projects: true,
                has_wiki: true,
                has_downloads: true,
                allow_squash_merge: true,
                allow_merge_commit: true,
                allow_rebase_merge: true,
                delete_branch_on_merge: true,
            });

            return repo;
        } catch (error) {
            if (error.status === 422) {
                throw new Error(`El repositorio ${repoName} ya existe`);
            }
            throw error;
        }
    }

    /**
     * Subir código al repositorio
     */
    async uploadCodeToRepository(repoName, personalizedPath) {
        try {
            // Inicializar git en el directorio personalizado
            execSync('git init', { cwd: personalizedPath });
            execSync('git add .', { cwd: personalizedPath });
            execSync('git commit -m "🎉 Initial commit from template"', { cwd: personalizedPath });

            // Agregar remote y push
            const repoUrl = `https://github.com/${this.organization}/${repoName}.git`;
            execSync(`git remote add origin ${repoUrl}`, { cwd: personalizedPath });
            execSync('git branch -M main', { cwd: personalizedPath });
            execSync('git push -u origin main', { cwd: personalizedPath });

            return true;
        } catch (error) {
            throw new Error(`Error subiendo código: ${error.message}`);
        }
    }

    /**
     * Configurar repositorio recién creado
     */
    async configureNewRepository(repoName) {
        try {
            // Configurar branch protection
            await this.octokit.rest.repos.updateBranchProtection({
                owner: this.organization,
                repo: repoName,
                branch: 'main',
                required_status_checks: {
                    strict: true,
                    contexts: ['ci', 'security-scan'],
                },
                enforce_admins: true,
                required_pull_request_reviews: {
                    required_approving_review_count: 1,
                    dismiss_stale_reviews: true,
                },
                restrictions: null,
                allow_force_pushes: false,
                allow_deletions: false,
            });

            // Crear labels básicos
            const labels = [
                { name: 'bug', color: 'd73a4a', description: 'Algo no funciona' },
                { name: 'enhancement', color: 'a2eeef', description: 'Nueva funcionalidad' },
                { name: 'documentation', color: '0075ca', description: 'Mejoras en documentación' },
                { name: 'good first issue', color: '7057ff', description: 'Buen primer issue' },
                { name: 'help wanted', color: '008672', description: 'Se necesita ayuda' },
            ];

            for (const label of labels) {
                try {
                    await this.octokit.rest.issues.createLabel({
                        owner: this.organization,
                        repo: repoName,
                        name: label.name,
                        color: label.color,
                        description: label.description,
                    });
                } catch (error) {
                    // Label ya existe, continuar
                }
            }

            return true;
        } catch (error) {
            console.log(chalk.yellow(`⚠️  Error configurando repositorio: ${error.message}`));
            return false;
        }
    }

    /**
     * Limpiar archivos temporales
     */
    async cleanup(personalizedPath) {
        try {
            await fs.remove(personalizedPath);
        } catch (error) {
            console.log(chalk.yellow(`⚠️  Error limpiando archivos temporales: ${error.message}`));
        }
    }

    /**
     * Crear repositorio desde template
     */
    async createRepositoryFromTemplate() {
        try {
            console.log(chalk.blue.bold('\n🏗️  CREACIÓN DE REPOSITORIO DESDE TEMPLATE'));
            console.log(chalk.gray('==============================================\n'));

            // Obtener templates disponibles
            const templates = await this.getAvailableTemplates();

            if (templates.length === 0) {
                console.log(chalk.red('❌ No se encontraron templates disponibles'));
                return;
            }

            // Mostrar templates disponibles
            console.log(chalk.blue('📋 Templates disponibles:'));
            templates.forEach((template, index) => {
                console.log(chalk.white(`  ${index + 1}. ${template}`));
            });

            // Seleccionar template
            const templateQuestions = [
                {
                    type: 'list',
                    name: 'template',
                    message: 'Selecciona un template:',
                    choices: templates,
                },
                {
                    type: 'input',
                    name: 'repoName',
                    message: 'Nombre del nuevo repositorio:',
                    validate: (input) => {
                        if (!input.trim()) return 'El nombre del repositorio es requerido';
                        if (!/^[a-zA-Z0-9-_]+$/.test(input)) return 'El nombre debe contener solo letras, números, guiones y guiones bajos';
                        return true;
                    },
                },
                {
                    type: 'input',
                    name: 'repoDescription',
                    message: 'Descripción del repositorio:',
                    default: 'Repositorio creado desde template de Panacea Icono S.A.',
                },
                {
                    type: 'confirm',
                    name: 'isPrivate',
                    message: '¿Repositorio privado?',
                    default: false,
                },
                {
                    type: 'confirm',
                    name: 'proceed',
                    message: '¿Proceder con la creación?',
                    default: true,
                },
            ];

            const answers = await inquirer.prompt(templateQuestions);

            if (!answers.proceed) {
                console.log(chalk.yellow('Creación cancelada'));
                return;
            }

            // Mostrar información del template
            await this.showTemplateInfo(answers.template);

            // Confirmar creación
            const confirmQuestion = [
                {
                    type: 'confirm',
                    name: 'confirm',
                    message: `¿Crear repositorio "${answers.repoName}" desde template "${answers.template}"?`,
                    default: true,
                },
            ];

            const confirmAnswer = await inquirer.prompt(confirmQuestion);
            if (!confirmAnswer.confirm) {
                console.log(chalk.yellow('Creación cancelada'));
                return;
            }

            // Inicializar GitHub client
            await this.initializeGitHubClient();

            // Crear repositorio en GitHub
            this.creationSpinner = ora('Creando repositorio en GitHub...').start();
            const repo = await this.createGitHubRepository(
                answers.repoName,
                answers.repoDescription,
                answers.isPrivate
            );
            this.creationSpinner.succeed(`Repositorio ${answers.repoName} creado en GitHub`);

            // Personalizar template
            this.creationSpinner = ora('Personalizando template...').start();
            const templatePath = path.join(this.templatesPath, answers.template);
            const personalizedPath = await this.personalizeTemplate(
                templatePath,
                answers.repoName,
                answers.repoDescription,
                answers.isPrivate
            );
            this.creationSpinner.succeed('Template personalizado');

            // Subir código
            this.creationSpinner = ora('Subiendo código al repositorio...').start();
            await this.uploadCodeToRepository(answers.repoName, personalizedPath);
            this.creationSpinner.succeed('Código subido al repositorio');

            // Configurar repositorio
            this.creationSpinner = ora('Configurando repositorio...').start();
            await this.configureNewRepository(answers.repoName);
            this.creationSpinner.succeed('Repositorio configurado');

            // Limpiar archivos temporales
            await this.cleanup(personalizedPath);

            console.log(chalk.green.bold('\n✅ REPOSITORIO CREADO EXITOSAMENTE'));
            console.log(chalk.gray('===================================='));
            console.log(chalk.white(`📁 Repositorio: ${answers.repoName}`));
            console.log(chalk.white(`🔗 URL: ${repo.html_url}`));
            console.log(chalk.white(`🏗️  Template: ${answers.template}`));
            console.log(chalk.white(`🔒 Privado: ${answers.isPrivate ? 'Sí' : 'No'}`));

        } catch (error) {
            console.error(chalk.red.bold('\n❌ ERROR EN LA CREACIÓN'));
            console.error(chalk.red(error.message));
            process.exit(1);
        }
    }

    /**
     * Ejecutar script
     */
    async run() {
        await this.createRepositoryFromTemplate();
    }
}

// Ejecutar script si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
    const creator = new TemplateCreator();
    creator.run();
}

export default TemplateCreator;
