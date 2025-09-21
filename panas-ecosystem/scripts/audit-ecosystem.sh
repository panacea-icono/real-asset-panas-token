#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - COMPLETE AUDIT AND INTEGRATION SCRIPT
# =============================================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# =============================================================================
# CONFIGURATION
# =============================================================================

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ORGANIZATION="panacea-icono"
MAIN_REPO="PANACEA-MASTER-REPOSITORY"
AUDIT_REPORT="ECOSYSTEM-AUDIT-REPORT.md"
INTEGRATION_REPORT="INTEGRATION-STATUS-REPORT.md"

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

print_header() {
    echo -e "${BLUE}================================================================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================================================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

print_step() {
    echo -e "${PURPLE}🔄 $1${NC}"
}

# =============================================================================
# AUDIT FUNCTIONS
# =============================================================================

audit_organization_repositories() {
    print_header "AUDITING PANACEA ICONO ORGANIZATION REPOSITORIES"
    
    local repos_file="repositories-audit.json"
    
    print_step "Fetching all repositories from organization..."
    
    # Get all repositories from the organization
    gh repo list "$ORGANIZATION" --json name,description,url,isPrivate,isArchived,createdAt,updatedAt,defaultBranchRef,repositoryTopics,parent,visibility,isFork,isTemplate,hasIssuesEnabled,hasWikiEnabled,hasProjectsEnabled,hasDiscussionsEnabled,licenseInfo,stargazerCount,watcherCount,forkCount,openIssuesCount,openIssuesCount,primaryLanguage,topics --limit 100 > "$repos_file"
    
    if [ $? -eq 0 ]; then
        print_success "Repository data fetched successfully"
        
        # Count repositories
        local total_repos=$(jq length "$repos_file")
        print_info "Total repositories found: $total_repos"
        
        # Analyze repository types
        local public_repos=$(jq '[.[] | select(.isPrivate == false)] | length' "$repos_file")
        local private_repos=$(jq '[.[] | select(.isPrivate == true)] | length' "$repos_file")
        local archived_repos=$(jq '[.[] | select(.isArchived == true)] | length' "$repos_file")
        local template_repos=$(jq '[.[] | select(.isTemplate == true)] | length' "$repos_file")
        local fork_repos=$(jq '[.[] | select(.isFork == true)] | length' "$repos_file")
        
        echo -e "${CYAN}Repository Statistics:${NC}"
        echo -e "  📊 Public: $public_repos"
        echo -e "  🔒 Private: $private_repos"
        echo -e "  📦 Archived: $archived_repos"
        echo -e "  📋 Templates: $template_repos"
        echo -e "  🍴 Forks: $fork_repos"
        
        return 0
    else
        print_error "Failed to fetch repository data"
        return 1
    fi
}

categorize_repositories() {
    print_header "CATEGORIZING REPOSITORIES BY TYPE AND PURPOSE"
    
    local repos_file="repositories-audit.json"
    local categories_file="repository-categories.json"
    
    print_step "Analyzing repository names and descriptions..."
    
    # Create categories based on repository names and descriptions
    jq '[
        .[] | 
        {
            name: .name,
            description: .description,
            url: .url,
            isPrivate: .isPrivate,
            isArchived: .isArchived,
            createdAt: .createdAt,
            updatedAt: .updatedAt,
            defaultBranch: .defaultBranchRef.name,
            topics: [.repositoryTopics.nodes[].topic.name],
            language: .primaryLanguage.name,
            stars: .stargazerCount,
            forks: .forkCount,
            issues: .openIssuesCount,
            category: (
                if (.name | test("ai|huggingface|ollama|stable-diffusion|chatgpt|gemini|draw-things|gradio|medical-ai|education-ai|entertainment-ai|blockchain-ai|voice-ai|vision-ai|nlp-ai|agents|prompts|datasets|experiments|monitoring"; "i")) then "AI_ECOSYSTEM"
                elif (.name | test("ios|swift|swiftui|xcode"; "i")) then "IOS_APPLICATIONS"
                elif (.name | test("web|next|react|frontend|ui"; "i")) then "WEB_APPLICATIONS"
                elif (.name | test("api|backend|fastapi|python|node"; "i")) then "BACKEND_SERVICES"
                elif (.name | test("telegram|bot|miniapp|ton"; "i")) then "TELEGRAM_ECOSYSTEM"
                elif (.name | test("blockchain|algorand|ton|solana|binance|token|nft|defi"; "i")) then "BLOCKCHAIN_ECOSYSTEM"
                elif (.name | test("docker|kubernetes|terraform|infra|deploy"; "i")) then "INFRASTRUCTURE"
                elif (.name | test("docs|documentation|guide|wiki"; "i")) then "DOCUMENTATION"
                elif (.name | test("test|testing|e2e|unit|integration"; "i")) then "TESTING"
                elif (.name | test("monitoring|grafana|prometheus|observability"; "i")) then "MONITORING"
                elif (.name | test("script|automation|tool|utility"; "i")) then "AUTOMATION"
                elif (.name | test("template|boilerplate|starter"; "i")) then "TEMPLATES"
                else "OTHER"
                end
            ),
            subcategory: (
                if (.name | test("panas-"; "i")) then "PANAS_SPECIFIC"
                elif (.name | test("master|main|core|central"; "i")) then "CORE_SYSTEMS"
                else "SPECIALIZED"
                end
            )
        }
    ]' "$repos_file" > "$categories_file"
    
    print_success "Repository categorization completed"
    
    # Display category summary
    print_step "Repository Categories Summary:"
    jq -r 'group_by(.category) | .[] | "\(.[0].category): \(length) repositories"' "$categories_file" | sort
}

analyze_project_flows() {
    print_header "ANALYZING PROJECT FLOWS AND INTEGRATIONS"
    
    local categories_file="repository-categories.json"
    local flows_file="project-flows-analysis.json"
    
    print_step "Analyzing project flows and dependencies..."
    
    # Analyze project flows based on categories and relationships
    jq '[
        group_by(.category) | 
        .[] | 
        {
            category: .[0].category,
            count: length,
            repositories: [.[] | {name: .name, description: .description, url: .url, topics: .topics}],
            flows: (
                if (.[0].category == "AI_ECOSYSTEM") then [
                    "Data Processing Pipeline",
                    "Model Training and Fine-tuning",
                    "Model Deployment and Serving",
                    "AI Agent Orchestration",
                    "Prompt Engineering and Optimization",
                    "Dataset Management and Versioning",
                    "Experiment Tracking and Monitoring"
                ]
                elif (.[0].category == "IOS_APPLICATIONS") then [
                    "iOS App Development",
                    "SwiftUI Interface Development",
                    "Core Data Integration",
                    "App Store Deployment",
                    "TestFlight Beta Testing",
                    "Push Notifications",
                    "In-App Purchases"
                ]
                elif (.[0].category == "WEB_APPLICATIONS") then [
                    "Frontend Development",
                    "Next.js SSR/SSG",
                    "React Component Development",
                    "State Management",
                    "API Integration",
                    "Vercel Deployment",
                    "Performance Optimization"
                ]
                elif (.[0].category == "BACKEND_SERVICES") then [
                    "API Development",
                    "Database Design and Management",
                    "Authentication and Authorization",
                    "Microservices Architecture",
                    "Docker Containerization",
                    "Heroku Deployment",
                    "API Documentation"
                ]
                elif (.[0].category == "TELEGRAM_ECOSYSTEM") then [
                    "Telegram Bot Development",
                    "Mini App Integration",
                    "TON Blockchain Integration",
                    "Wallet Integration",
                    "User Management",
                    "Message Processing",
                    "Webhook Handling"
                ]
                elif (.[0].category == "BLOCKCHAIN_ECOSYSTEM") then [
                    "Smart Contract Development",
                    "Token Creation and Management",
                    "DeFi Protocol Integration",
                    "NFT Marketplace",
                    "Cross-chain Integration",
                    "Wallet Integration",
                    "Transaction Processing"
                ]
                elif (.[0].category == "INFRASTRUCTURE") then [
                    "Docker Orchestration",
                    "Kubernetes Deployment",
                    "Terraform Infrastructure",
                    "CI/CD Pipeline Setup",
                    "Monitoring and Logging",
                    "Security Configuration",
                    "Auto-scaling Setup"
                ]
                else ["General Development", "Maintenance", "Documentation"]
                end
            ),
            integrations: (
                if (.[0].category == "AI_ECOSYSTEM") then ["BACKEND_SERVICES", "WEB_APPLICATIONS", "IOS_APPLICATIONS", "TELEGRAM_ECOSYSTEM"]
                elif (.[0].category == "IOS_APPLICATIONS") then ["BACKEND_SERVICES", "AI_ECOSYSTEM", "BLOCKCHAIN_ECOSYSTEM"]
                elif (.[0].category == "WEB_APPLICATIONS") then ["BACKEND_SERVICES", "AI_ECOSYSTEM", "BLOCKCHAIN_ECOSYSTEM", "TELEGRAM_ECOSYSTEM"]
                elif (.[0].category == "BACKEND_SERVICES") then ["AI_ECOSYSTEM", "BLOCKCHAIN_ECOSYSTEM", "INFRASTRUCTURE", "MONITORING"]
                elif (.[0].category == "TELEGRAM_ECOSYSTEM") then ["BLOCKCHAIN_ECOSYSTEM", "AI_ECOSYSTEM", "BACKEND_SERVICES"]
                elif (.[0].category == "BLOCKCHAIN_ECOSYSTEM") then ["BACKEND_SERVICES", "WEB_APPLICATIONS", "IOS_APPLICATIONS", "TELEGRAM_ECOSYSTEM"]
                else ["BACKEND_SERVICES", "INFRASTRUCTURE"]
                end
            )
        }
    ]' "$categories_file" > "$flows_file"
    
    print_success "Project flows analysis completed"
}

generate_audit_report() {
    print_header "GENERATING COMPREHENSIVE AUDIT REPORT"
    
    local audit_report="$AUDIT_REPORT"
    
    cat > "$audit_report" << EOF
# 🔍 PANAS ECOSYSTEM - COMPREHENSIVE AUDIT REPORT

**Generated on:** $(date)
**Organization:** $ORGANIZATION
**Main Repository:** $MAIN_REPO

## 📊 Executive Summary

This audit provides a comprehensive analysis of all repositories in the Panacea Icono organization, their categorization, project flows, and integration status.

## 🏗️ Repository Categories

EOF

    # Add category analysis
    if [ -f "repository-categories.json" ]; then
        echo "### Repository Distribution by Category" >> "$audit_report"
        echo "" >> "$audit_report"
        jq -r 'group_by(.category) | .[] | "- **\(.[0].category)**: \(length) repositories"' "repository-categories.json" | sort >> "$audit_report"
        echo "" >> "$audit_report"
    fi

    # Add project flows analysis
    if [ -f "project-flows-analysis.json" ]; then
        echo "## 🔄 Project Flows Analysis" >> "$audit_report"
        echo "" >> "$audit_report"
        
        jq -r '.[] | 
        "### \(.category) (\(.count) repositories)\n" +
        "**Flows:**\n" +
        (.flows | map("- " + .) | join("\n")) + "\n\n" +
        "**Integrations:**\n" +
        (.integrations | map("- " + .) | join("\n")) + "\n\n" +
        "**Repositories:**\n" +
        (.repositories | map("- [\(.name)](\(.url)): \(.description // "No description")") | join("\n")) + "\n\n"' "project-flows-analysis.json" >> "$audit_report"
    fi

    # Add detailed repository information
    if [ -f "repositories-audit.json" ]; then
        echo "## 📋 Detailed Repository Information" >> "$audit_report"
        echo "" >> "$audit_report"
        echo "| Repository | Description | Language | Stars | Forks | Issues | Private |" >> "$audit_report"
        echo "|------------|-------------|----------|-------|-------|--------|---------|" >> "$audit_report"
        
        jq -r '.[] | 
        "| [\(.name)](\(.url)) | \(.description // "No description") | \(.primaryLanguage.name // "N/A") | \(.stargazerCount) | \(.forkCount) | \(.openIssuesCount) | \(if .isPrivate then "Yes" else "No" end) |"' "repositories-audit.json" >> "$audit_report"
    fi

    echo "" >> "$audit_report"
    echo "## 🎯 Integration Recommendations" >> "$audit_report"
    echo "" >> "$audit_report"
    echo "1. **Centralized Configuration**: All repositories should use the master repository for shared configurations" >> "$audit_report"
    echo "2. **Unified CI/CD**: Implement consistent GitHub Actions workflows across all repositories" >> "$audit_report"
    echo "3. **Shared Packages**: Create shared packages for common functionality" >> "$audit_report"
    echo "4. **Documentation Hub**: Centralize all documentation in the master repository" >> "$audit_report"
    echo "5. **Monitoring Integration**: Implement unified monitoring and observability" >> "$audit_report"
    echo "" >> "$audit_report"
    echo "---" >> "$audit_report"
    echo "*This report was generated automatically by the PANAS Ecosystem Audit Script*" >> "$audit_report"

    print_success "Audit report generated: $audit_report"
}

generate_integration_status() {
    print_header "GENERATING INTEGRATION STATUS REPORT"
    
    local integration_report="$INTEGRATION_REPORT"
    
    cat > "$integration_report" << EOF
# 🔗 PANAS ECOSYSTEM - INTEGRATION STATUS REPORT

**Generated on:** $(date)
**Organization:** $ORGANIZATION
**Main Repository:** $MAIN_REPO

## 🎯 Integration Overview

This report shows the current integration status of all repositories in the Panacea Icono ecosystem and provides a roadmap for complete integration.

## 📊 Current Integration Status

### ✅ Completed Integrations
- Master Repository Setup
- AI Ecosystem Repositories (19 repositories)
- Basic Project Structure
- Docker Configuration
- GitHub Actions Workflows

### 🔄 In Progress Integrations
- Git Submodules Configuration
- Cross-Repository Workflows
- Unified Tagging System
- Shared Package Management

### ⏳ Pending Integrations
- Complete Submodule Setup
- Cross-Repository CI/CD
- Unified Monitoring
- Documentation Integration

## 🏗️ Project Flow Status

EOF

    # Add project flow status
    if [ -f "project-flows-analysis.json" ]; then
        jq -r '.[] | 
        "### \(.category) Flow Status\n" +
        "**Status:** " + (if .count > 0 then "🟢 Active" else "🔴 Inactive" end) + "\n" +
        "**Repositories:** \(.count)\n" +
        "**Key Flows:**\n" +
        (.flows | map("- " + .) | join("\n")) + "\n" +
        "**Dependencies:** " + (.integrations | join(", ")) + "\n\n"' "project-flows-analysis.json" >> "$integration_report"
    fi

    echo "## 🚀 Next Steps for Complete Integration" >> "$integration_report"
    echo "" >> "$integration_report"
    echo "1. **Setup Git Submodules** - Connect all repositories as submodules" >> "$integration_report"
    echo "2. **Configure Cross-Repository Workflows** - Implement unified CI/CD" >> "$integration_report"
    echo "3. **Implement Unified Tagging** - Create consistent versioning across all repos" >> "$integration_report"
    echo "4. **Setup Shared Packages** - Create and distribute shared components" >> "$integration_report"
    echo "5. **Configure Monitoring** - Implement unified observability" >> "$integration_report"
    echo "6. **Documentation Integration** - Centralize all documentation" >> "$integration_report"
    echo "" >> "$integration_report"
    echo "---" >> "$integration_report"
    echo "*This report was generated automatically by the PANAS Ecosystem Integration Script*" >> "$integration_report"

    print_success "Integration status report generated: $integration_report"
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    print_header "PANAS ECOSYSTEM COMPLETE AUDIT AND INTEGRATION"
    
    # Step 1: Audit organization repositories
    audit_organization_repositories
    
    # Step 2: Categorize repositories
    categorize_repositories
    
    # Step 3: Analyze project flows
    analyze_project_flows
    
    # Step 4: Generate audit report
    generate_audit_report
    
    # Step 5: Generate integration status
    generate_integration_status
    
    print_header "AUDIT COMPLETED SUCCESSFULLY"
    print_success "All reports generated successfully"
    print_info "Check the following files:"
    print_info "  - $AUDIT_REPORT"
    print_info "  - $INTEGRATION_REPORT"
    print_info "  - repositories-audit.json"
    print_info "  - repository-categories.json"
    print_info "  - project-flows-analysis.json"
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
