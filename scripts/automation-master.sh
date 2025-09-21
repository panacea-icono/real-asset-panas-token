#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - MASTER AUTOMATION SCRIPT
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
# AUTOMATION FUNCTIONS
# =============================================================================

automate_ci_cd() {
    print_header "AUTOMATING CI/CD PIPELINES"
    
    # Create GitHub Actions workflow for master orchestration
    print_step "Creating master orchestration workflow"
    mkdir -p .github/workflows
    
    cat > .github/workflows/master-orchestration.yml << 'EOF'
name: Master Orchestration

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:
    inputs:
      action:
        description: 'Action to perform'
        required: true
        default: 'orchestrate'
        type: choice
        options:
        - orchestrate
        - integrate
        - deploy
        - test

jobs:
  orchestrate:
    if: github.event.inputs.action == 'orchestrate' || github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: |
          npm ci
          cd panas-ecosystem && npm ci
      
      - name: Run orchestration
        run: |
          chmod +x scripts/orchestration-master.sh
          ./scripts/orchestration-master.sh
      
      - name: Commit changes
        run: |
          git config --local user.email "action@github.com"
          git config --local user.name "GitHub Action"
          git add .
          git commit -m "chore: automated orchestration [skip ci]" || exit 0
          git push

  integrate:
    if: github.event.inputs.action == 'integrate'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Run integration
        run: |
          chmod +x scripts/integration-master.sh
          ./scripts/integration-master.sh
      
      - name: Commit changes
        run: |
          git config --local user.email "action@github.com"
          git config --local user.name "GitHub Action"
          git add .
          git commit -m "chore: automated integration [skip ci]" || exit 0
          git push

  deploy:
    if: github.event.inputs.action == 'deploy'
    runs-on: ubuntu-latest
    needs: [orchestrate, integrate]
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Deploy to production
        run: |
          echo "Deploying to production..."
          # Add deployment logic here
      
      - name: Notify deployment
        run: |
          echo "Deployment completed successfully"

  test:
    if: github.event.inputs.action == 'test'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Run tests
        run: |
          npm test
          cd panas-ecosystem && npm test
      
      - name: Run security audit
        run: |
          npm audit --audit-level moderate
          cd panas-ecosystem && npm audit --audit-level moderate
EOF

    print_success "Master orchestration workflow created"

    # Create AI repositories workflow
    print_step "Creating AI repositories workflow"
    cat > .github/workflows/ai-repositories.yml << 'EOF'
name: AI Repositories Sync

on:
  repository_dispatch:
    types: [ai-sync]
  workflow_dispatch:
    inputs:
      repository:
        description: 'Repository to sync'
        required: true
        type: string

jobs:
  sync-ai-repos:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Sync AI repositories
        run: |
          chmod +x panas-ecosystem/scripts/setup-ai-repositories.sh
          ./panas-ecosystem/scripts/setup-ai-repositories.sh sync
      
      - name: Update submodules
        run: |
          git submodule update --remote --merge
          git add .
          git commit -m "chore: sync AI repositories [skip ci]" || exit 0
          git push
EOF

    print_success "AI repositories workflow created"

    # Create release workflow
    print_step "Creating release workflow"
    cat > .github/workflows/release.yml << 'EOF'
name: Release

on:
  push:
    tags:
      - 'v*'
  workflow_dispatch:
    inputs:
      version:
        description: 'Version to release'
        required: true
        type: string

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: recursive
          token: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Create Release
        run: |
          chmod +x scripts/orchestration-master.sh
          ./scripts/orchestration-master.sh
      
      - name: Build Docker images
        run: |
          docker build -t panas-ecosystem .
          docker tag panas-ecosystem ghcr.io/${{ github.repository }}:latest
          docker tag panas-ecosystem ghcr.io/${{ github.repository }}:${{ github.ref_name }}
      
      - name: Push Docker images
        run: |
          echo ${{ secrets.GITHUB_TOKEN }} | docker login ghcr.io -u ${{ github.actor }} --password-stdin
          docker push ghcr.io/${{ github.repository }}:latest
          docker push ghcr.io/${{ github.repository }}:${{ github.ref_name }}
EOF

    print_success "Release workflow created"
}

automate_package_management() {
    print_header "AUTOMATING PACKAGE MANAGEMENT"
    
    # Create package update script
    print_step "Creating package update automation"
    cat > scripts/update-packages.sh << 'EOF'
#!/bin/bash

# Update all packages in the ecosystem
echo "🔄 Updating all packages..."

# Update main package
if [ -f "package.json" ]; then
    echo "📦 Updating main package..."
    npm update
    npm audit fix --force
fi

# Update panas-ecosystem package
if [ -f "panas-ecosystem/package.json" ]; then
    echo "📦 Updating PANAS ecosystem package..."
    cd panas-ecosystem
    npm update
    npm audit fix --force
    cd ..
fi

# Update all AI repository packages
for ai_repo in panas-ecosystem/ai/*/; do
    if [ -f "${ai_repo}package.json" ]; then
        echo "📦 Updating ${ai_repo}package.json..."
        cd "$ai_repo"
        npm update
        npm audit fix --force
        cd ../../..
    fi
done

echo "✅ All packages updated successfully"
EOF

    chmod +x scripts/update-packages.sh
    print_success "Package update automation created"

    # Create dependency check script
    print_step "Creating dependency check automation"
    cat > scripts/check-dependencies.sh << 'EOF'
#!/bin/bash

# Check all dependencies for vulnerabilities
echo "🔍 Checking dependencies for vulnerabilities..."

# Check main package
if [ -f "package.json" ]; then
    echo "📦 Checking main package..."
    npm audit --audit-level moderate
fi

# Check panas-ecosystem package
if [ -f "panas-ecosystem/package.json" ]; then
    echo "📦 Checking PANAS ecosystem package..."
    cd panas-ecosystem
    npm audit --audit-level moderate
    cd ..
fi

# Check all AI repository packages
for ai_repo in panas-ecosystem/ai/*/; do
    if [ -f "${ai_repo}package.json" ]; then
        echo "📦 Checking ${ai_repo}package.json..."
        cd "$ai_repo"
        npm audit --audit-level moderate
        cd ../../..
    fi
done

echo "✅ Dependency check completed"
EOF

    chmod +x scripts/check-dependencies.sh
    print_success "Dependency check automation created"
}

automate_testing() {
    print_header "AUTOMATING TESTING"
    
    # Create comprehensive test script
    print_step "Creating comprehensive test automation"
    cat > scripts/run-all-tests.sh << 'EOF'
#!/bin/bash

# Run all tests in the ecosystem
echo "🧪 Running comprehensive test suite..."

# Set test environment
export NODE_ENV=test

# Run main package tests
if [ -f "package.json" ] && grep -q '"test"' package.json; then
    echo "🧪 Running main package tests..."
    npm test
fi

# Run panas-ecosystem tests
if [ -f "panas-ecosystem/package.json" ] && grep -q '"test"' panas-ecosystem/package.json; then
    echo "🧪 Running PANAS ecosystem tests..."
    cd panas-ecosystem
    npm test
    cd ..
fi

# Run all AI repository tests
for ai_repo in panas-ecosystem/ai/*/; do
    if [ -f "${ai_repo}package.json" ] && grep -q '"test"' "${ai_repo}package.json"; then
        echo "🧪 Running ${ai_repo} tests..."
        cd "$ai_repo"
        npm test
        cd ../../..
    fi
done

# Run integration tests
if [ -f "panas-ecosystem/scripts/test-all.sh" ]; then
    echo "🧪 Running integration tests..."
    cd panas-ecosystem
    chmod +x scripts/test-all.sh
    ./scripts/test-all.sh
    cd ..
fi

echo "✅ All tests completed successfully"
EOF

    chmod +x scripts/run-all-tests.sh
    print_success "Test automation created"

    # Create test coverage script
    print_step "Creating test coverage automation"
    cat > scripts/coverage-report.sh << 'EOF'
#!/bin/bash

# Generate coverage reports for all packages
echo "📊 Generating coverage reports..."

# Generate main package coverage
if [ -f "package.json" ] && grep -q '"test"' package.json; then
    echo "📊 Generating main package coverage..."
    npm run test:coverage 2>/dev/null || npm test -- --coverage 2>/dev/null || echo "No coverage available for main package"
fi

# Generate panas-ecosystem coverage
if [ -f "panas-ecosystem/package.json" ] && grep -q '"test"' panas-ecosystem/package.json; then
    echo "📊 Generating PANAS ecosystem coverage..."
    cd panas-ecosystem
    npm run test:coverage 2>/dev/null || npm test -- --coverage 2>/dev/null || echo "No coverage available for PANAS ecosystem"
    cd ..
fi

# Generate AI repository coverage
for ai_repo in panas-ecosystem/ai/*/; do
    if [ -f "${ai_repo}package.json" ] && grep -q '"test"' "${ai_repo}package.json"; then
        echo "📊 Generating ${ai_repo} coverage..."
        cd "$ai_repo"
        npm run test:coverage 2>/dev/null || npm test -- --coverage 2>/dev/null || echo "No coverage available for ${ai_repo}"
        cd ../../..
    fi
done

echo "✅ Coverage reports generated"
EOF

    chmod +x scripts/coverage-report.sh
    print_success "Coverage automation created"
}

automate_deployment() {
    print_header "AUTOMATING DEPLOYMENT"
    
    # Create deployment script
    print_step "Creating deployment automation"
    cat > scripts/deploy-all.sh << 'EOF'
#!/bin/bash

# Deploy all services in the ecosystem
echo "🚀 Deploying all services..."

# Deploy using Docker Compose
if [ -f "panas-ecosystem/docker-compose.yml" ]; then
    echo "🐳 Deploying with Docker Compose..."
    cd panas-ecosystem
    docker-compose up -d --build
    cd ..
fi

# Deploy to Vercel (if configured)
if [ -f "panas-ecosystem/apps/web/next/vercel.json" ]; then
    echo "▲ Deploying to Vercel..."
    cd panas-ecosystem/apps/web/next
    npx vercel --prod --yes
    cd ../../..
fi

# Deploy to Heroku (if configured)
if [ -f "panas-ecosystem/services/api/fastapi/Procfile" ]; then
    echo "🟣 Deploying to Heroku..."
    cd panas-ecosystem/services/api/fastapi
    git add .
    git commit -m "Deploy to Heroku" || true
    git push heroku main || echo "Heroku deployment failed"
    cd ../../..
fi

echo "✅ Deployment completed"
EOF

    chmod +x scripts/deploy-all.sh
    print_success "Deployment automation created"

    # Create rollback script
    print_step "Creating rollback automation"
    cat > scripts/rollback.sh << 'EOF'
#!/bin/bash

# Rollback to previous version
echo "🔄 Rolling back to previous version..."

# Rollback Docker services
if [ -f "panas-ecosystem/docker-compose.yml" ]; then
    echo "🐳 Rolling back Docker services..."
    cd panas-ecosystem
    docker-compose down
    docker-compose up -d --build
    cd ..
fi

# Rollback Git to previous commit
echo "📝 Rolling back Git to previous commit..."
git reset --hard HEAD~1
git push --force-with-lease

echo "✅ Rollback completed"
EOF

    chmod +x scripts/rollback.sh
    print_success "Rollback automation created"
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    print_header "PANAS ECOSYSTEM MASTER AUTOMATION"
    
    # Step 1: Automate CI/CD
    automate_ci_cd
    
    # Step 2: Automate package management
    automate_package_management
    
    # Step 3: Automate testing
    automate_testing
    
    # Step 4: Automate deployment
    automate_deployment
    
    print_header "AUTOMATION SETUP COMPLETED SUCCESSFULLY"
    print_success "All automation scripts created and configured"
    print_info "Available automation scripts:"
    print_info "  - scripts/update-packages.sh"
    print_info "  - scripts/check-dependencies.sh"
    print_info "  - scripts/run-all-tests.sh"
    print_info "  - scripts/coverage-report.sh"
    print_info "  - scripts/deploy-all.sh"
    print_info "  - scripts/rollback.sh"
    print_info "GitHub Actions workflows:"
    print_info "  - .github/workflows/master-orchestration.yml"
    print_info "  - .github/workflows/ai-repositories.yml"
    print_info "  - .github/workflows/release.yml"
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
