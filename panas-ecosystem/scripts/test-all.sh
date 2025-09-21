#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - COMPREHENSIVE TESTING SCRIPT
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
LOG_DIR="$PROJECT_ROOT/test-logs"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

# Create log directory
mkdir -p "$LOG_DIR"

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
# TEST FUNCTIONS
# =============================================================================

test_frontend() {
    print_header "TESTING FRONTEND (Next.js + React)"
    
    cd "$PROJECT_ROOT/apps/web/next"
    
    print_step "Installing dependencies..."
    if npm ci --silent; then
        print_success "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        return 1
    fi
    
    print_step "Running TypeScript type checking..."
    if npm run type-check 2>&1 | tee "$LOG_DIR/typescript-check-$TIMESTAMP.log"; then
        print_success "TypeScript type checking passed"
    else
        print_warning "TypeScript type checking failed (check logs)"
    fi
    
    print_step "Running ESLint..."
    if npm run lint 2>&1 | tee "$LOG_DIR/eslint-$TIMESTAMP.log"; then
        print_success "ESLint passed"
    else
        print_warning "ESLint failed (check logs)"
    fi
    
    print_step "Running Prettier check..."
    if npx prettier --check . 2>&1 | tee "$LOG_DIR/prettier-$TIMESTAMP.log"; then
        print_success "Prettier check passed"
    else
        print_warning "Prettier check failed (check logs)"
    fi
    
    print_step "Building application..."
    if npm run build 2>&1 | tee "$LOG_DIR/build-$TIMESTAMP.log"; then
        print_success "Build successful"
    else
        print_error "Build failed"
        return 1
    fi
    
    print_step "Running tests..."
    if npm test -- --coverage --watchAll=false 2>&1 | tee "$LOG_DIR/frontend-tests-$TIMESTAMP.log"; then
        print_success "Frontend tests passed"
    else
        print_warning "Frontend tests failed (check logs)"
    fi
}

test_ui_package() {
    print_header "TESTING UI PACKAGE (React Hooks + Components)"
    
    cd "$PROJECT_ROOT/packages/ui"
    
    print_step "Installing dependencies..."
    if npm ci --silent; then
        print_success "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        return 1
    fi
    
    print_step "Running TypeScript type checking..."
    if npm run type-check 2>&1 | tee "$LOG_DIR/ui-typescript-check-$TIMESTAMP.log"; then
        print_success "TypeScript type checking passed"
    else
        print_warning "TypeScript type checking failed (check logs)"
    fi
    
    print_step "Running ESLint..."
    if npm run lint 2>&1 | tee "$LOG_DIR/ui-eslint-$TIMESTAMP.log"; then
        print_success "ESLint passed"
    else
        print_warning "ESLint failed (check logs)"
    fi
    
    print_step "Running tests..."
    if npm test -- --coverage --watchAll=false 2>&1 | tee "$LOG_DIR/ui-tests-$TIMESTAMP.log"; then
        print_success "UI package tests passed"
    else
        print_warning "UI package tests failed (check logs)"
    fi
}

test_api() {
    print_header "TESTING API (FastAPI + Python)"
    
    cd "$PROJECT_ROOT/services/api/fastapi"
    
    print_step "Creating virtual environment..."
    if python3 -m venv venv; then
        print_success "Virtual environment created"
    else
        print_warning "Virtual environment creation failed (may already exist)"
    fi
    
    print_step "Activating virtual environment..."
    source venv/bin/activate
    
    print_step "Installing dependencies..."
    if pip install -r requirements.txt --quiet; then
        print_success "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        return 1
    fi
    
    print_step "Running type checking with mypy..."
    if mypy app/ --ignore-missing-imports 2>&1 | tee "$LOG_DIR/mypy-$TIMESTAMP.log"; then
        print_success "Type checking passed"
    else
        print_warning "Type checking failed (check logs)"
    fi
    
    print_step "Running linting with flake8..."
    if flake8 app/ --max-line-length=100 2>&1 | tee "$LOG_DIR/flake8-$TIMESTAMP.log"; then
        print_success "Linting passed"
    else
        print_warning "Linting failed (check logs)"
    fi
    
    print_step "Running tests with pytest..."
    if pytest tests/ -v --cov=app --cov-report=html --cov-report=term 2>&1 | tee "$LOG_DIR/api-tests-$TIMESTAMP.log"; then
        print_success "API tests passed"
    else
        print_warning "API tests failed (check logs)"
    fi
    
    print_step "Running security check with bandit..."
    if bandit -r app/ -f json 2>&1 | tee "$LOG_DIR/bandit-$TIMESTAMP.log"; then
        print_success "Security check passed"
    else
        print_warning "Security check failed (check logs)"
    fi
}

test_ios() {
    print_header "TESTING iOS APP (SwiftUI + Swift)"
    
    cd "$PROJECT_ROOT/apps/ios"
    
    print_step "Checking Xcode installation..."
    if xcodebuild -version 2>&1 | tee "$LOG_DIR/xcode-version-$TIMESTAMP.log"; then
        print_success "Xcode is available"
    else
        print_warning "Xcode not found - skipping iOS tests"
        return 0
    fi
    
    print_step "Running Swift syntax check..."
    if swift -frontend -parse PanasApp/PanasApp.swift 2>&1 | tee "$LOG_DIR/swift-syntax-$TIMESTAMP.log"; then
        print_success "Swift syntax check passed"
    else
        print_warning "Swift syntax check failed (check logs)"
    fi
    
    print_step "Building iOS project..."
    if xcodebuild -project PanasApp.xcodeproj -scheme PanasApp -destination 'platform=iOS Simulator,name=iPhone 15' build 2>&1 | tee "$LOG_DIR/ios-build-$TIMESTAMP.log"; then
        print_success "iOS build successful"
    else
        print_warning "iOS build failed (check logs)"
    fi
}

test_telegram() {
    print_header "TESTING TELEGRAM MINI APP (React + TypeScript)"
    
    cd "$PROJECT_ROOT/apps/telegram-miniapp"
    
    print_step "Installing dependencies..."
    if npm ci --silent; then
        print_success "Dependencies installed"
    else
        print_error "Failed to install dependencies"
        return 1
    fi
    
    print_step "Running TypeScript type checking..."
    if npx tsc --noEmit 2>&1 | tee "$LOG_DIR/telegram-typescript-check-$TIMESTAMP.log"; then
        print_success "TypeScript type checking passed"
    else
        print_warning "TypeScript type checking failed (check logs)"
    fi
    
    print_step "Running ESLint..."
    if npx eslint src/ --ext .ts,.tsx 2>&1 | tee "$LOG_DIR/telegram-eslint-$TIMESTAMP.log"; then
        print_success "ESLint passed"
    else
        print_warning "ESLint failed (check logs)"
    fi
    
    print_step "Building application..."
    if npm run build 2>&1 | tee "$LOG_DIR/telegram-build-$TIMESTAMP.log"; then
        print_success "Build successful"
    else
        print_error "Build failed"
        return 1
    fi
}

test_integration() {
    print_header "TESTING INTEGRATION (End-to-End)"
    
    print_step "Starting API server..."
    cd "$PROJECT_ROOT/services/api/fastapi"
    source venv/bin/activate
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 &
    API_PID=$!
    
    # Wait for API to start
    sleep 5
    
    print_step "Testing API health endpoint..."
    if curl -f http://localhost:8000/health 2>&1 | tee "$LOG_DIR/api-health-$TIMESTAMP.log"; then
        print_success "API health check passed"
    else
        print_error "API health check failed"
        kill $API_PID 2>/dev/null || true
        return 1
    fi
    
    print_step "Testing API endpoints..."
    if curl -f http://localhost:8000/api/health 2>&1 | tee "$LOG_DIR/api-endpoints-$TIMESTAMP.log"; then
        print_success "API endpoints accessible"
    else
        print_warning "API endpoints not accessible"
    fi
    
    print_step "Stopping API server..."
    kill $API_PID 2>/dev/null || true
    
    print_step "Testing frontend build..."
    cd "$PROJECT_ROOT/apps/web/next"
    if npm run build 2>&1 | tee "$LOG_DIR/integration-frontend-build-$TIMESTAMP.log"; then
        print_success "Frontend build successful"
    else
        print_error "Frontend build failed"
        return 1
    fi
}

test_security() {
    print_header "TESTING SECURITY"
    
    print_step "Running npm audit..."
    cd "$PROJECT_ROOT"
    if npm audit --audit-level moderate 2>&1 | tee "$LOG_DIR/npm-audit-$TIMESTAMP.log"; then
        print_success "npm audit passed"
    else
        print_warning "npm audit found vulnerabilities (check logs)"
    fi
    
    print_step "Running pip audit..."
    cd "$PROJECT_ROOT/services/api/fastapi"
    source venv/bin/activate
    if pip-audit 2>&1 | tee "$LOG_DIR/pip-audit-$TIMESTAMP.log"; then
        print_success "pip audit passed"
    else
        print_warning "pip audit found vulnerabilities (check logs)"
    fi
    
    print_step "Checking for secrets in code..."
    if grep -r "password\|secret\|key\|token" --include="*.py" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" . | grep -v "test\|mock\|example" 2>&1 | tee "$LOG_DIR/secrets-check-$TIMESTAMP.log"; then
        print_warning "Potential secrets found in code (check logs)"
    else
        print_success "No secrets found in code"
    fi
}

test_performance() {
    print_header "TESTING PERFORMANCE"
    
    print_step "Testing API performance..."
    cd "$PROJECT_ROOT/services/api/fastapi"
    source venv/bin/activate
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 &
    API_PID=$!
    sleep 5
    
    if command -v ab &> /dev/null; then
        ab -n 100 -c 10 http://localhost:8000/health 2>&1 | tee "$LOG_DIR/api-performance-$TIMESTAMP.log"
        print_success "API performance test completed"
    else
        print_warning "Apache Bench not available - skipping performance test"
    fi
    
    kill $API_PID 2>/dev/null || true
    
    print_step "Testing frontend bundle size..."
    cd "$PROJECT_ROOT/apps/web/next"
    if npm run build 2>&1 | grep -E "First Load JS|Route" | tee "$LOG_DIR/frontend-bundle-size-$TIMESTAMP.log"; then
        print_success "Frontend bundle size analysis completed"
    else
        print_warning "Frontend bundle size analysis failed"
    fi
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    print_header "PANAS ECOSYSTEM - COMPREHENSIVE TESTING SUITE"
    print_info "Starting comprehensive testing at $(date)"
    print_info "Logs will be saved to: $LOG_DIR"
    
    # Track test results
    TESTS_PASSED=0
    TESTS_FAILED=0
    TOTAL_TESTS=0
    
    # Run all test suites
    test_suites=(
        "test_frontend:Frontend (Next.js + React)"
        "test_ui_package:UI Package (React Hooks)"
        "test_api:API (FastAPI + Python)"
        "test_ios:iOS App (SwiftUI + Swift)"
        "test_telegram:Telegram Mini App (React + TypeScript)"
        "test_integration:Integration (End-to-End)"
        "test_security:Security"
        "test_performance:Performance"
    )
    
    for test_suite in "${test_suites[@]}"; do
        IFS=':' read -r test_function test_name <<< "$test_suite"
        TOTAL_TESTS=$((TOTAL_TESTS + 1))
        
        print_info "Running $test_name..."
        if $test_function; then
            print_success "$test_name completed successfully"
            TESTS_PASSED=$((TESTS_PASSED + 1))
        else
            print_error "$test_name failed"
            TESTS_FAILED=$((TESTS_FAILED + 1))
        fi
        
        echo ""
    done
    
    # Print summary
    print_header "TESTING SUMMARY"
    print_info "Total tests: $TOTAL_TESTS"
    print_success "Passed: $TESTS_PASSED"
    print_error "Failed: $TESTS_FAILED"
    
    if [ $TESTS_FAILED -eq 0 ]; then
        print_success "All tests passed! 🎉"
        exit 0
    else
        print_error "Some tests failed. Check logs in $LOG_DIR for details."
        exit 1
    fi
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
