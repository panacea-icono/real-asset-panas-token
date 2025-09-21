#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - AI REPOSITORIES SETUP SCRIPT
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
# AI REPOSITORY FUNCTIONS
# =============================================================================

create_ai_repository() {
    local repo_name=$1
    local description=$2
    local is_private=${3:-true}
    local topics=${4:-""}
    
    print_step "Creating AI repository: $repo_name"
    
    # Check if repository already exists
    if gh repo view "$ORGANIZATION/$repo_name" &>/dev/null; then
        print_warning "Repository $repo_name already exists"
        return 0
    fi
    
    # Create repository
    if gh repo create "$ORGANIZATION/$repo_name" --description "$description" --private=$is_private --clone=false; then
        print_success "AI Repository $repo_name created successfully"
        
        # Add topics if provided
        if [ -n "$topics" ]; then
            print_step "Adding topics to $repo_name"
            IFS=',' read -ra TOPIC_ARRAY <<< "$topics"
            for topic in "${TOPIC_ARRAY[@]}"; do
                topic=$(echo "$topic" | xargs) # trim whitespace
                gh repo edit "$ORGANIZATION/$repo_name" --add-topic "$topic" 2>/dev/null || true
            done
            print_success "Topics added to $repo_name"
        fi
    else
        print_error "Failed to create AI repository $repo_name"
        return 1
    fi
}

setup_ai_repository_structure() {
    local repo_name=$1
    local repo_path=$2
    
    print_step "Setting up structure for $repo_name"
    
    # Create basic structure
    mkdir -p "$repo_path"
    
    # Create README.md
    cat > "$repo_path/README.md" << EOF
# $repo_name

## Description
AI component for the PANAS Ecosystem

## Features
- [ ] AI Model Integration
- [ ] API Endpoints
- [ ] Documentation
- [ ] Tests
- [ ] Docker Support

## Quick Start
\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test
\`\`\`

## Contributing
Please read our [Contributing Guide](../../CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License
This project is licensed under the MIT License - see the [LICENSE](../../LICENSE) file for details.
EOF

    # Create package.json
    cat > "$repo_path/package.json" << EOF
{
  "name": "$repo_name",
  "version": "1.0.0",
  "description": "AI component for PANAS Ecosystem",
  "main": "index.js",
  "scripts": {
    "dev": "node index.js",
    "test": "jest",
    "build": "webpack --mode production",
    "start": "node dist/index.js"
  },
  "keywords": ["ai", "panas", "ecosystem", "panacea"],
  "author": "Panacea Icono S.A.",
  "license": "MIT",
  "dependencies": {
    "axios": "^1.6.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "webpack": "^5.89.0"
  }
}
EOF

    # Create .env.example
    cat > "$repo_path/.env.example" << EOF
# AI Configuration
AI_API_KEY=your_ai_api_key_here
AI_MODEL_NAME=your_model_name_here
AI_ENDPOINT=https://api.example.com/v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/panas_ai

# Redis
REDIS_URL=redis://localhost:6379

# Monitoring
SENTRY_DSN=your_sentry_dsn_here
LOG_LEVEL=info
EOF

    # Create Dockerfile
    cat > "$repo_path/Dockerfile" << EOF
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
EOF

    # Create .dockerignore
    cat > "$repo_path/.dockerignore" << EOF
node_modules
npm-debug.log
.env
.git
.gitignore
README.md
Dockerfile
.dockerignore
EOF

    print_success "Structure created for $repo_name"
}

# =============================================================================
# MAIN AI REPOSITORIES SETUP
# =============================================================================

setup_all_ai_repositories() {
    print_header "SETTING UP ALL AI REPOSITORIES"
    
    # Define AI repositories with their configurations
    # Format: "repo_path:repo_name:description:topics"
    local ai_repos=(
        "ai/huggingface:panas-huggingface-models:Hugging Face Models Integration for PANAS Ecosystem:huggingface,transformers,ai,panas"
        "ai/ollama:panas-ollama-models:Ollama Local AI Models for PANAS Ecosystem:ollama,local-ai,llm,panas"
        "ai/stable-diffusion:panas-stable-diffusion:Stable Diffusion Image Generation for PANAS Ecosystem:stable-diffusion,image-generation,ai,panas"
        "ai/chatgpt:panas-chatgpt-integration:ChatGPT Integration for PANAS Ecosystem:chatgpt,openai,ai,panas"
        "ai/gemini:panas-gemini-integration:Google Gemini Integration for PANAS Ecosystem:gemini,google,ai,panas"
        "ai/draw-things:panas-draw-things:Draw Things AI Art Generation for PANAS Ecosystem:draw-things,ai-art,generation,panas"
        "ai/gradio:panas-gradio-apps:Gradio AI Applications for PANAS Ecosystem:gradio,ai-apps,interfaces,panas"
        "ai/medical-ai:panas-medical-ai:Medical AI Models and Applications for PANAS Ecosystem:medical-ai,healthcare,diagnosis,panas"
        "ai/education-ai:panas-education-ai:Educational AI Tools for PANAS Ecosystem:education-ai,learning,teaching,panas"
        "ai/entertainment-ai:panas-entertainment-ai:Entertainment AI for PANAS Ecosystem:entertainment-ai,games,fun,panas"
        "ai/blockchain-ai:panas-blockchain-ai:Blockchain AI Integration for PANAS Ecosystem:blockchain-ai,defi,smart-contracts,panas"
        "ai/voice-ai:panas-voice-ai:Voice AI and Speech Processing for PANAS Ecosystem:voice-ai,speech,tts,stt,panas"
        "ai/vision-ai:panas-vision-ai:Computer Vision AI for PANAS Ecosystem:vision-ai,computer-vision,image-processing,panas"
        "ai/nlp-ai:panas-nlp-ai:Natural Language Processing AI for PANAS Ecosystem:nlp-ai,language-processing,text-analysis,panas"
        "ai/agents:panas-ai-agents:AI Agents and Automation for PANAS Ecosystem:ai-agents,automation,workflows,panas"
        "ai/prompts:panas-ai-prompts:AI Prompts and Templates for PANAS Ecosystem:ai-prompts,templates,prompt-engineering,panas"
        "ai/datasets:panas-ai-datasets:AI Datasets and Training Data for PANAS Ecosystem:ai-datasets,training-data,machine-learning,panas"
        "ai/experiments:panas-ai-experiments:AI Experiments and Research for PANAS Ecosystem:ai-experiments,research,testing,panas"
        "ai/monitoring:panas-ai-monitoring:AI Model Monitoring and Observability for PANAS Ecosystem:ai-monitoring,observability,metrics,panas"
    )
    
    # Create each AI repository
    for repo_config in "${ai_repos[@]}"; do
        IFS=':' read -r repo_path repo_name description topics <<< "$repo_config"
        
        # Create remote repository
        create_ai_repository "$repo_name" "$description" true "$topics"
        
        # Setup local structure
        setup_ai_repository_structure "$repo_name" "$repo_path"
    done
    
    print_success "All AI repositories created successfully"
}

setup_ai_submodules() {
    print_header "SETTING UP AI SUBMODULES"
    
    # Copy AI submodules configuration
    if [ -f ".gitmodules-ai" ]; then
        cp .gitmodules-ai .gitmodules
        print_success "AI submodules configuration copied"
    else
        print_error "AI submodules configuration not found"
        return 1
    fi
    
    # Initialize AI submodules
    if git submodule update --init --recursive; then
        print_success "AI submodules initialized successfully"
    else
        print_error "Failed to initialize AI submodules"
        return 1
    fi
}

sync_ai_repositories() {
    print_header "SYNCING AI REPOSITORIES"
    
    # Get list of AI submodules
    local ai_submodules=($(git config --file .gitmodules --get-regexp path | grep "ai/" | cut -d' ' -f2))
    
    # Sync each AI submodule
    for submodule_path in "${ai_submodules[@]}"; do
        if [ -d "$submodule_path" ]; then
            print_step "Syncing $submodule_path"
            
            cd "$submodule_path"
            
            # Add all changes
            git add .
            
            # Commit changes
            if git diff --staged --quiet; then
                print_info "No changes to commit in $submodule_path"
            else
                git commit -m "feat: initialize AI repository structure"
                print_success "Changes committed in $submodule_path"
            fi
            
            # Push changes
            if git push origin main; then
                print_success "Changes pushed to remote repository"
            else
                print_error "Failed to push changes for $submodule_path"
            fi
            
            cd "$PROJECT_ROOT"
        else
            print_warning "AI submodule $submodule_path not found, skipping"
        fi
    done
    
    print_success "All AI repositories synced successfully"
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    case "${1:-setup}" in
        "setup")
            setup_all_ai_repositories
            setup_ai_submodules
            ;;
        "repos")
            setup_all_ai_repositories
            ;;
        "submodules")
            setup_ai_submodules
            ;;
        "sync")
            sync_ai_repositories
            ;;
        "help"|"-h"|"--help")
            echo "Usage: $0 [command]"
            echo ""
            echo "Commands:"
            echo "  setup      - Create all AI repositories and setup submodules (default)"
            echo "  repos      - Create only AI repositories"
            echo "  submodules - Setup only AI submodules"
            echo "  sync       - Sync all AI repositories"
            echo "  help       - Show this help message"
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
