#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - SUBMODULE SETUP SCRIPT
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
# SUBMODULE FUNCTIONS
# =============================================================================

create_remote_repository() {
    local repo_name=$1
    local description=$2
    local is_private=${3:-true}
    
    print_step "Creating remote repository: $repo_name"
    
    # Check if repository already exists
    if gh repo view "$ORGANIZATION/$repo_name" &>/dev/null; then
        print_warning "Repository $repo_name already exists"
        return 0
    fi
    
    # Create repository
    if gh repo create "$ORGANIZATION/$repo_name" \
        --description "$description" \
        --private=$is_private \
        --clone=false; then
        print_success "Repository $repo_name created successfully"
    else
        print_error "Failed to create repository $repo_name"
        return 1
    fi
}

initialize_submodule() {
    local submodule_path=$1
    local repo_name=$2
    local description=$3
    
    print_step "Initializing submodule: $submodule_path"
    
    # Create remote repository
    create_remote_repository "$repo_name" "$description"
    
    # Initialize submodule
    if git submodule add "https://github.com/$ORGANIZATION/$repo_name.git" "$submodule_path"; then
        print_success "Submodule $submodule_path initialized"
    else
        print_warning "Submodule $submodule_path may already exist"
    fi
}

update_submodule() {
    local submodule_path=$1
    
    print_step "Updating submodule: $submodule_path"
    
    if git submodule update --init --recursive "$submodule_path"; then
        print_success "Submodule $submodule_path updated"
    else
        print_error "Failed to update submodule $submodule_path"
        return 1
    fi
}

sync_submodule() {
    local submodule_path=$1
    
    print_step "Syncing submodule: $submodule_path"
    
    cd "$submodule_path"
    
    # Add all changes
    git add .
    
    # Commit changes
    if git diff --staged --quiet; then
        print_info "No changes to commit in $submodule_path"
    else
        git commit -m "feat: update submodule content from master repository"
        print_success "Changes committed in $submodule_path"
    fi
    
    # Push changes
    if git push origin main; then
        print_success "Changes pushed to remote repository"
    else
        print_error "Failed to push changes for $submodule_path"
        return 1
    fi
    
    cd "$PROJECT_ROOT"
}

# =============================================================================
# MAIN FUNCTIONS
# =============================================================================

setup_all_submodules() {
    print_header "SETTING UP ALL SUBMODULES"
    
    # Define submodules with their configurations
    # Format: "submodule_path:repo_name:description"
    local submodules=(
        "apps/ios:panas-ios-app:iOS SwiftUI Application for PANAS Ecosystem"
        "apps/web:panas-web-app:Next.js Web Application for PANAS Ecosystem"
        "apps/telegram-miniapp:panas-telegram-miniapp:Telegram Mini App for PANAS Ecosystem"
        "services/api:panas-api-backend:FastAPI Backend Service for PANAS Ecosystem"
        "packages/ui:panas-ui-package:React UI Components and Hooks Package"
        "packages/types:panas-types-package:TypeScript Type Definitions Package"
        "packages/sdk:panas-sdk-package:JavaScript/TypeScript SDK Package"
        "services/workers:panas-workers:Background Workers and Services"
        "infra/docker:panas-docker-infrastructure:Docker Infrastructure and Configurations"
        "infra/kubernetes:panas-kubernetes-manifests:Kubernetes Manifests and Configurations"
        "infra/terraform:panas-terraform-infrastructure:Terraform Infrastructure as Code"
        "docs/api:panas-api-documentation:API Documentation and Specifications"
        "docs/user-guides:panas-user-documentation:User Guides and Documentation"
        "scripts/automation:panas-automation-scripts:Automation Scripts and Tools"
        "tests/e2e:panas-e2e-tests:End-to-End Testing Suite"
        "monitoring/grafana:panas-grafana-dashboards:Grafana Dashboards and Monitoring"
        "monitoring/prometheus:panas-prometheus-config:Prometheus Configuration and Rules"
    )
    
    # Initialize each submodule
    for submodule_config in "${submodules[@]}"; do
        IFS=':' read -r submodule_path repo_name description <<< "$submodule_config"
        initialize_submodule "$submodule_path" "$repo_name" "$description"
    done
    
    print_success "All submodules initialized successfully"
}

update_all_submodules() {
    print_header "UPDATING ALL SUBMODULES"
    
    # Update all submodules
    if git submodule update --init --recursive; then
        print_success "All submodules updated successfully"
    else
        print_error "Failed to update some submodules"
        return 1
    fi
}

sync_all_submodules() {
    print_header "SYNCING ALL SUBMODULES"
    
    # Get list of submodules
    local submodules=($(git config --file .gitmodules --get-regexp path | cut -d' ' -f2))
    
    # Sync each submodule
    for submodule_path in "${submodules[@]}"; do
        if [ -d "$submodule_path" ]; then
            sync_submodule "$submodule_path"
        else
            print_warning "Submodule $submodule_path not found, skipping"
        fi
    done
    
    print_success "All submodules synced successfully"
}

clean_submodules() {
    print_header "CLEANING SUBMODULES"
    
    # Remove all submodules
    git submodule deinit --all -f
    git rm --cached $(git config --file .gitmodules --get-regexp path | cut -d' ' -f2)
    rm -rf .git/modules
    rm -f .gitmodules
    
    print_success "All submodules cleaned"
}

show_submodule_status() {
    print_header "SUBMODULE STATUS"
    
    echo -e "${CYAN}Submodule Status:${NC}"
    git submodule status
    
    echo -e "\n${CYAN}Submodule URLs:${NC}"
    git config --file .gitmodules --get-regexp url | while read key url; do
        echo "  $url"
    done
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    case "${1:-setup}" in
        "setup")
            setup_all_submodules
            ;;
        "update")
            update_all_submodules
            ;;
        "sync")
            sync_all_submodules
            ;;
        "clean")
            clean_submodules
            ;;
        "status")
            show_submodule_status
            ;;
        "help"|"-h"|"--help")
            echo "Usage: $0 [command]"
            echo ""
            echo "Commands:"
            echo "  setup   - Initialize all submodules (default)"
            echo "  update  - Update all submodules"
            echo "  sync    - Sync all submodules with remote repositories"
            echo "  clean   - Remove all submodules"
            echo "  status  - Show submodule status"
            echo "  help    - Show this help message"
            ;;
        *)
            print_error "Unknown command: $1"
            echo "Use '$0 help' for usage information"
            exit 1
            ;;
    esac
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
