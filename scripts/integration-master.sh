#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - MASTER INTEGRATION SCRIPT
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
# INTEGRATION FUNCTIONS
# =============================================================================

integrate_ai_ecosystem() {
    print_header "INTEGRATING AI ECOSYSTEM"
    
    local ai_repos=(
        "panas-huggingface-models"
        "panas-ollama-models"
        "panas-stable-diffusion"
        "panas-chatgpt-integration"
        "panas-gemini-integration"
        "panas-draw-things"
        "panas-gradio-apps"
        "panas-medical-ai"
        "panas-education-ai"
        "panas-entertainment-ai"
        "panas-blockchain-ai"
        "panas-voice-ai"
        "panas-vision-ai"
        "panas-nlp-ai"
        "panas-ai-agents"
        "panas-ai-prompts"
        "panas-ai-datasets"
        "panas-ai-experiments"
        "panas-ai-monitoring"
    )
    
    for repo in "${ai_repos[@]}"; do
        print_step "Integrating $repo"
        
        # Check if repository exists
        if gh repo view "$ORGANIZATION/$repo" &>/dev/null; then
            print_success "Repository $repo is accessible"
            
            # Add as submodule if not already added
            local submodule_path="ai/${repo#panas-}"
            if [ ! -d "$submodule_path/.git" ]; then
                print_step "Adding $repo as submodule"
                git submodule add "https://github.com/$ORGANIZATION/$repo.git" "$submodule_path"
            else
                print_info "Submodule $repo already exists"
            fi
        else
            print_warning "Repository $repo not found"
        fi
    done
}

integrate_core_applications() {
    print_header "INTEGRATING CORE APPLICATIONS"
    
    local core_repos=(
        "panas-ios-app:apps/ios"
        "panas-web-app:apps/web"
        "panas-telegram-miniapp:apps/telegram-miniapp"
        "panas-api-backend:services/api"
    )
    
    for repo_config in "${core_repos[@]}"; do
        IFS=':' read -r repo_name submodule_path <<< "$repo_config"
        
        print_step "Integrating $repo_name"
        
        # Check if repository exists
        if gh repo view "$ORGANIZATION/$repo_name" &>/dev/null; then
            print_success "Repository $repo_name is accessible"
            
            # Add as submodule if not already added
            if [ ! -d "$submodule_path/.git" ]; then
                print_step "Adding $repo_name as submodule"
                git submodule add "https://github.com/$ORGANIZATION/$repo_name.git" "$submodule_path"
            else
                print_info "Submodule $repo_name already exists"
            fi
        else
            print_warning "Repository $repo_name not found"
        fi
    done
}

integrate_packages() {
    print_header "INTEGRATING SHARED PACKAGES"
    
    local package_repos=(
        "panas-ui-package:packages/ui"
        "panas-types-package:packages/types"
        "panas-sdk-package:packages/sdk"
    )
    
    for repo_config in "${package_repos[@]}"; do
        IFS=':' read -r repo_name submodule_path <<< "$repo_config"
        
        print_step "Integrating $repo_name"
        
        # Check if repository exists
        if gh repo view "$ORGANIZATION/$repo_name" &>/dev/null; then
            print_success "Repository $repo_name is accessible"
            
            # Add as submodule if not already added
            if [ ! -d "$submodule_path/.git" ]; then
                print_step "Adding $repo_name as submodule"
                git submodule add "https://github.com/$ORGANIZATION/$repo_name.git" "$submodule_path"
            else
                print_info "Submodule $repo_name already exists"
            fi
        else
            print_warning "Repository $repo_name not found"
        fi
    done
}

integrate_infrastructure() {
    print_header "INTEGRATING INFRASTRUCTURE"
    
    local infra_repos=(
        "panas-docker-infrastructure:infra/docker"
        "panas-kubernetes-manifests:infra/kubernetes"
        "panas-terraform-infrastructure:infra/terraform"
    )
    
    for repo_config in "${infra_repos[@]}"; do
        IFS=':' read -r repo_name submodule_path <<< "$repo_config"
        
        print_step "Integrating $repo_name"
        
        # Check if repository exists
        if gh repo view "$ORGANIZATION/$repo_name" &>/dev/null; then
            print_success "Repository $repo_name is accessible"
            
            # Add as submodule if not already added
            if [ ! -d "$submodule_path/.git" ]; then
                print_step "Adding $repo_name as submodule"
                git submodule add "https://github.com/$ORGANIZATION/$repo_name.git" "$submodule_path"
            else
                print_info "Submodule $repo_name already exists"
            fi
        else
            print_warning "Repository $repo_name not found"
        fi
    done
}

sync_submodules() {
    print_header "SYNCING ALL SUBMODULES"
    
    print_step "Initializing submodules"
    git submodule init
    
    print_step "Updating submodules"
    git submodule update --recursive --remote
    
    print_step "Adding submodule changes"
    git add .gitmodules
    git add -A
    
    print_step "Committing submodule changes"
    git commit -m "feat: integrate all repositories as submodules

- Integrated AI ecosystem repositories
- Integrated core applications
- Integrated shared packages
- Integrated infrastructure components
- All repositories now connected as submodules"
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    print_header "PANAS ECOSYSTEM MASTER INTEGRATION"
    
    # Step 1: Integrate AI ecosystem
    integrate_ai_ecosystem
    
    # Step 2: Integrate core applications
    integrate_core_applications
    
    # Step 3: Integrate packages
    integrate_packages
    
    # Step 4: Integrate infrastructure
    integrate_infrastructure
    
    # Step 5: Sync all submodules
    sync_submodules
    
    print_header "INTEGRATION COMPLETED SUCCESSFULLY"
    print_success "All repositories integrated as submodules"
    print_success "All components synchronized"
    print_info "Run 'git submodule status' to see all integrated repositories"
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
