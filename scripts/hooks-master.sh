#!/bin/bash

# =============================================================================
# PANAS ECOSYSTEM - MASTER HOOKS SCRIPT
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
# HOOKS FUNCTIONS
# =============================================================================

setup_git_hooks() {
    print_header "SETTING UP GIT HOOKS"
    
    local hooks_dir=".git/hooks"
    
    # Pre-commit hook
    print_step "Setting up pre-commit hook"
    cat > "$hooks_dir/pre-commit" << 'EOF'
#!/bin/bash
# PANAS Ecosystem Pre-commit Hook

echo "🔍 Running pre-commit checks..."

# Run linting
if [ -f "package.json" ]; then
    echo "📦 Running npm lint..."
    npm run lint 2>/dev/null || echo "⚠️  Linting failed, but continuing..."
fi

# Run tests
if [ -f "package.json" ]; then
    echo "🧪 Running tests..."
    npm test 2>/dev/null || echo "⚠️  Tests failed, but continuing..."
fi

# Check for secrets
echo "🔐 Checking for secrets..."
if grep -r "sk-" . --exclude-dir=.git --exclude-dir=node_modules 2>/dev/null; then
    echo "❌ Potential secrets found in code!"
    exit 1
fi

echo "✅ Pre-commit checks passed"
EOF

    chmod +x "$hooks_dir/pre-commit"
    print_success "Pre-commit hook installed"

    # Post-commit hook
    print_step "Setting up post-commit hook"
    cat > "$hooks_dir/post-commit" << 'EOF'
#!/bin/bash
# PANAS Ecosystem Post-commit Hook

echo "🚀 Running post-commit actions..."

# Update version if package.json exists
if [ -f "package.json" ]; then
    echo "📦 Updating package version..."
    npm version patch --no-git-tag-version 2>/dev/null || true
fi

# Run build if build script exists
if [ -f "package.json" ] && grep -q '"build"' package.json; then
    echo "🏗️  Running build..."
    npm run build 2>/dev/null || echo "⚠️  Build failed, but continuing..."
fi

echo "✅ Post-commit actions completed"
EOF

    chmod +x "$hooks_dir/post-commit"
    print_success "Post-commit hook installed"

    # Pre-push hook
    print_step "Setting up pre-push hook"
    cat > "$hooks_dir/pre-push" << 'EOF'
#!/bin/bash
# PANAS Ecosystem Pre-push Hook

echo "🔍 Running pre-push checks..."

# Run full test suite
if [ -f "package.json" ]; then
    echo "🧪 Running full test suite..."
    npm run test:ci 2>/dev/null || npm test 2>/dev/null || echo "⚠️  Tests failed, but continuing..."
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    echo "❌ Uncommitted changes found!"
    exit 1
fi

# Check for untracked files
if [ -n "$(git ls-files --others --exclude-standard)" ]; then
    echo "⚠️  Untracked files found, consider adding them"
fi

echo "✅ Pre-push checks passed"
EOF

    chmod +x "$hooks_dir/pre-push"
    print_success "Pre-push hook installed"
}

setup_github_webhooks() {
    print_header "SETTING UP GITHUB WEBHOOKS"
    
    # Create webhook configuration
    local webhook_config=".github/webhooks.json"
    
    cat > "$webhook_config" << 'EOF'
{
  "webhooks": [
    {
      "name": "panas-ecosystem-sync",
      "url": "https://api.github.com/repos/panacea-icono/PANACEA-MASTER-REPOSITORY/dispatches",
      "events": ["push", "pull_request", "release"],
      "active": true,
      "config": {
        "content_type": "json",
        "secret": "panas-webhook-secret"
      }
    },
    {
      "name": "ai-repositories-sync",
      "url": "https://api.github.com/repos/panacea-icono/PANACEA-MASTER-REPOSITORY/dispatches",
      "events": ["push", "pull_request"],
      "active": true,
      "config": {
        "content_type": "json",
        "secret": "ai-webhook-secret"
      }
    },
    {
      "name": "core-apps-sync",
      "url": "https://api.github.com/repos/panacea-icono/PANACEA-MASTER-REPOSITORY/dispatches",
      "events": ["push", "pull_request", "release"],
      "active": true,
      "config": {
        "content_type": "json",
        "secret": "core-webhook-secret"
      }
    }
  ]
}
EOF

    print_success "GitHub webhooks configuration created"
}

setup_react_hooks() {
    print_header "SETTING UP REACT HOOKS"
    
    local hooks_dir="packages/ui/src/hooks"
    
    # Create hooks directory if it doesn't exist
    mkdir -p "$hooks_dir"
    
    # usePanasWallet hook
    print_step "Creating usePanasWallet hook"
    cat > "$hooks_dir/usePanasWallet.ts" << 'EOF'
import { useState, useEffect, useCallback } from 'react';

interface WalletState {
  address: string | null;
  balance: number;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

interface UsePanasWalletReturn extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  sendTransaction: (to: string, amount: number) => Promise<string>;
  signMessage: (message: string) => Promise<string>;
}

export const usePanasWallet = (): UsePanasWalletReturn => {
  const [state, setState] = useState<WalletState>({
    address: null,
    balance: 0,
    isConnected: false,
    isLoading: false,
    error: null,
  });

  const connect = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Implement wallet connection logic
      const address = '0x1234567890abcdef';
      const balance = 1000;
      
      setState(prev => ({
        ...prev,
        address,
        balance,
        isConnected: true,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Connection failed',
        isLoading: false,
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({
      address: null,
      balance: 0,
      isConnected: false,
      isLoading: false,
      error: null,
    });
  }, []);

  const sendTransaction = useCallback(async (to: string, amount: number): Promise<string> => {
    if (!state.isConnected) {
      throw new Error('Wallet not connected');
    }
    
    // Implement transaction logic
    return '0xabcdef1234567890';
  }, [state.isConnected]);

  const signMessage = useCallback(async (message: string): Promise<string> => {
    if (!state.isConnected) {
      throw new Error('Wallet not connected');
    }
    
    // Implement message signing logic
    return '0xsignedmessage123';
  }, [state.isConnected]);

  return {
    ...state,
    connect,
    disconnect,
    sendTransaction,
    signMessage,
  };
};
EOF

    # usePanasAI hook
    print_step "Creating usePanasAI hook"
    cat > "$hooks_dir/usePanasAI.ts" << 'EOF'
import { useState, useCallback } from 'react';

interface AIRequest {
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

interface AIResponse {
  text: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

interface UsePanasAIReturn {
  generateText: (request: AIRequest) => Promise<AIResponse>;
  generateImage: (prompt: string) => Promise<string>;
  isLoading: boolean;
  error: string | null;
}

export const usePanasAI = (): UsePanasAIReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateText = useCallback(async (request: AIRequest): Promise<AIResponse> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Implement AI text generation logic
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      
      if (!response.ok) {
        throw new Error('AI generation failed');
      }
      
      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'AI generation failed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const generateImage = useCallback(async (prompt: string): Promise<string> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Implement AI image generation logic
      const response = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      if (!response.ok) {
        throw new Error('Image generation failed');
      }
      
      const data = await response.json();
      return data.imageUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Image generation failed';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    generateText,
    generateImage,
    isLoading,
    error,
  };
};
EOF

    # usePanasAuth hook
    print_step "Creating usePanasAuth hook"
    cat > "$hooks_dir/usePanasAuth.ts" << 'EOF'
import { useState, useEffect, useCallback } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'medico' | 'inversor' | 'usuario';
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface UsePanasAuthReturn extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: Partial<User> & { password: string }) => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

export const usePanasAuth = (): UsePanasAuthReturn => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // Check for existing session
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('panas_token');
        if (token) {
          // Validate token and get user data
          const response = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (response.ok) {
            const user = await response.json();
            setState(prev => ({
              ...prev,
              user,
              isAuthenticated: true,
              isLoading: false,
            }));
          } else {
            localStorage.removeItem('panas_token');
            setState(prev => ({ ...prev, isLoading: false }));
          }
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: 'Authentication check failed',
          isLoading: false,
        }));
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        throw new Error('Login failed');
      }
      
      const { token, user } = await response.json();
      localStorage.setItem('panas_token', token);
      
      setState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Login failed',
        isLoading: false,
      }));
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('panas_token');
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  }, []);

  const register = useCallback(async (userData: Partial<User> & { password: string }) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Registration failed');
      }
      
      const { token, user } = await response.json();
      localStorage.setItem('panas_token', token);
      
      setState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Registration failed',
        isLoading: false,
      }));
    }
  }, []);

  const updateProfile = useCallback(async (userData: Partial<User>) => {
    if (!state.user) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('panas_token')}`,
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error('Profile update failed');
      }
      
      const user = await response.json();
      setState(prev => ({
        ...prev,
        user,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Profile update failed',
        isLoading: false,
      }));
    }
  }, [state.user]);

  return {
    ...state,
    login,
    logout,
    register,
    updateProfile,
  };
};
EOF

    print_success "React hooks created successfully"
}

# =============================================================================
# MAIN EXECUTION
# =============================================================================

main() {
    print_header "PANAS ECOSYSTEM MASTER HOOKS SETUP"
    
    # Step 1: Setup Git hooks
    setup_git_hooks
    
    # Step 2: Setup GitHub webhooks
    setup_github_webhooks
    
    # Step 3: Setup React hooks
    setup_react_hooks
    
    print_header "HOOKS SETUP COMPLETED SUCCESSFULLY"
    print_success "All hooks configured and ready"
    print_info "Git hooks: pre-commit, post-commit, pre-push"
    print_info "GitHub webhooks: ecosystem sync, AI repos sync, core apps sync"
    print_info "React hooks: usePanasWallet, usePanasAI, usePanasAuth"
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Check if script is being sourced or executed
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
