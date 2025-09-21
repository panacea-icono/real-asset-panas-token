import '@testing-library/jest-dom';
import { configure, render } from '@testing-library/react';
import { TextEncoder, TextDecoder } from 'util';
import React from 'react';

// =============================================================================
// GLOBAL SETUP
// =============================================================================

// Configure testing library
configure({ testIdAttribute: 'data-testid' });

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
    constructor() { }
    disconnect() { }
    observe() { }
    unobserve() { }
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
    constructor() { }
    disconnect() { }
    observe() { }
    unobserve() { }
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(), // deprecated
        removeListener: jest.fn(), // deprecated
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});

// Mock localStorage
const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

// Mock sessionStorage
const sessionStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock as any;

// Mock fetch
global.fetch = jest.fn();

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
    console.error = (...args: any[]) => {
        if (
            typeof args[0] === 'string' &&
            args[0].includes('Warning: ReactDOM.render is deprecated')
        ) {
            return;
        }
        originalConsoleError.call(console, ...args);
    };

    console.warn = (...args: any[]) => {
        if (
            typeof args[0] === 'string' &&
            args[0].includes('Warning: ReactDOM.render is deprecated')
        ) {
            return;
        }
        originalConsoleWarn.call(console, ...args);
    };
});

afterAll(() => {
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
});

// =============================================================================
// CUSTOM MATCHERS
// =============================================================================

// Add custom matchers for testing
expect.extend({
    toBeInTheDocument: require('@testing-library/jest-dom/matchers').toBeInTheDocument,
    toHaveClass: require('@testing-library/jest-dom/matchers').toHaveClass,
    toHaveTextContent: require('@testing-library/jest-dom/matchers').toHaveTextContent,
    toBeVisible: require('@testing-library/jest-dom/matchers').toBeVisible,
    toBeDisabled: require('@testing-library/jest-dom/matchers').toBeDisabled,
    toBeEnabled: require('@testing-library/jest-dom/matchers').toBeEnabled,
    toHaveValue: require('@testing-library/jest-dom/matchers').toHaveValue,
    toHaveAttribute: require('@testing-library/jest-dom/matchers').toHaveAttribute,
    toHaveStyle: require('@testing-library/jest-dom/matchers').toHaveStyle,
});

// =============================================================================
// MOCK IMPLEMENTATIONS
// =============================================================================

// Mock API responses
const mockApiResponses = {
    wallet: {
        connect: {
            success: {
                address: '0x1234567890abcdef',
                chainId: '1',
                isConnected: true,
                provider: 'panas'
            },
            error: new Error('Connection failed')
        },
        balance: {
            success: {
                address: '0x1234567890abcdef',
                algorand: { algo: 100.0, panas: 50.0, vaser: 25.0 },
                ton: { ton: 10.0, kuchiuyas: 5.0 },
                solana: { sol: 5.0, usdc: 100.0 },
                total_usd: 1000.0
            },
            error: new Error('Failed to fetch balance')
        },
        transactions: {
            success: [
                {
                    hash: '0xabc123',
                    from_address: '0x1234567890abcdef',
                    to_address: '0xfedcba0987654321',
                    amount: 10.0,
                    token: 'panas',
                    blockchain: 'algorand',
                    status: 'confirmed',
                    created_at: '2025-01-01T00:00:00Z'
                }
            ],
            error: new Error('Failed to fetch transactions')
        }
    },
    ai: {
        generateText: {
            success: {
                response: 'Generated text response',
                model: 'gpt-4',
                tokens_used: 150,
                created_at: '2025-01-01T00:00:00Z'
            },
            error: new Error('Text generation failed')
        },
        generateImage: {
            success: {
                image_url: 'https://example.com/generated-image.jpg',
                model: 'stable-diffusion',
                created_at: '2025-01-01T00:00:00Z'
            },
            error: new Error('Image generation failed')
        }
    },
    auth: {
        login: {
            success: {
                access_token: 'mock_access_token',
                token_type: 'bearer',
                user: {
                    id: '1',
                    email: 'test@panas.app',
                    username: 'testuser',
                    full_name: 'Test User',
                    role: 'usuario',
                    is_active: true,
                    email_verified: true
                }
            },
            error: new Error('Login failed')
        },
        register: {
            success: {
                access_token: 'mock_access_token',
                token_type: 'bearer',
                user: {
                    id: '2',
                    email: 'newuser@panas.app',
                    username: 'newuser',
                    full_name: 'New User',
                    role: 'usuario',
                    is_active: true,
                    email_verified: false
                }
            },
            error: new Error('Registration failed')
        }
    }
};

// Export mock responses for use in tests
export { mockApiResponses };

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// Helper function to mock API responses
export const mockApiResponse = (endpoint: string, success: boolean = true) => {
    const [category, action] = endpoint.split('.');
    const response = mockApiResponses[category]?.[action];

    if (!response) {
        throw new Error(`Mock response not found for ${endpoint}`);
    }

    return success ? response.success : response.error;
};

// Helper function to create mock user
export const createMockUser = (overrides: any = {}) => ({
    id: '1',
    email: 'test@panas.app',
    username: 'testuser',
    full_name: 'Test User',
    role: 'usuario',
    is_active: true,
    email_verified: true,
    ...overrides
});

// Helper function to create mock wallet
export const createMockWallet = (overrides: any = {}) => ({
    address: '0x1234567890abcdef',
    chainId: '1',
    isConnected: true,
    provider: 'panas',
    ...overrides
});

// Helper function to create mock balance
export const createMockBalance = (overrides: any = {}) => ({
    address: '0x1234567890abcdef',
    algorand: { algo: 100.0, panas: 50.0, vaser: 25.0 },
    ton: { ton: 10.0, kuchiuyas: 5.0 },
    solana: { sol: 5.0, usdc: 100.0 },
    total_usd: 1000.0,
    ...overrides
});

// Helper function to create mock transaction
export const createMockTransaction = (overrides: any = {}) => ({
    hash: '0xabc123',
    from_address: '0x1234567890abcdef',
    to_address: '0xfedcba0987654321',
    amount: 10.0,
    token: 'panas',
    blockchain: 'algorand',
    status: 'confirmed',
    created_at: '2025-01-01T00:00:00Z',
    ...overrides
});

// =============================================================================
// TEST UTILITIES
// =============================================================================

// Custom render function with providers
export const renderWithProviders = (ui: React.ReactElement, options: any = {}) => {
    const { store, ...renderOptions } = options;

    const Wrapper = ({ children }: { children: React.ReactNode }) => {
        return (
            <div>
            { children }
            </div>
        );
    };

    return {
        ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    };
};

// Mock function for API calls
export const mockApiCall = (endpoint: string, success: boolean = true) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (success) {
                resolve(mockApiResponse(endpoint, true));
            } else {
                reject(mockApiResponse(endpoint, false));
            }
        }, 100); // Simulate network delay
    });
};

// =============================================================================
// CLEANUP
// =============================================================================

// Clean up after each test
afterEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
    sessionStorageMock.clear();
});

// =============================================================================
// GLOBAL TYPES
// =============================================================================

declare global {
    namespace jest {
        interface Matchers<R> {
            toBeInTheDocument(): R;
            toHaveClass(className: string): R;
            toHaveTextContent(text: string | RegExp): R;
            toBeVisible(): R;
            toBeDisabled(): R;
            toBeEnabled(): R;
            toHaveValue(value: string | string[]): R;
            toHaveAttribute(attr: string, value?: string): R;
            toHaveStyle(css: string | Record<string, any>): R;
        }
    }
}
