module.exports = {
    // Test environment
    testEnvironment: 'jsdom',

    // Setup files
    setupFilesAfterEnv: ['<rootDir>/src/setupTests.tsx'],

    // Module name mapping
    moduleNameMapping: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@panas/(.*)$': '<rootDir>/src/$1',
    },

    // Transform files
    transform: {
        '^.+\\.(ts|tsx)$': 'ts-jest',
        '^.+\\.(js|jsx)$': 'babel-jest',
    },

    // Module file extensions
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],

    // Test match patterns
    testMatch: [
        '<rootDir>/src/**/__tests__/**/*.(ts|tsx|js|jsx)',
        '<rootDir>/src/**/*.(test|spec).(ts|tsx|js|jsx)',
    ],

    // Coverage configuration
    collectCoverage: true,
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    collectCoverageFrom: [
        'src/**/*.{ts,tsx}',
        '!src/**/*.d.ts',
        '!src/**/*.stories.{ts,tsx}',
        '!src/**/__tests__/**',
        '!src/**/setupTests.ts',
    ],

    // Coverage thresholds
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80,
        },
    },

    // Test timeout
    testTimeout: 10000,

    // Clear mocks between tests
    clearMocks: true,

    // Restore mocks after each test
    restoreMocks: true,

    // Verbose output
    verbose: true,

    // Global setup
    // globalSetup: '<rootDir>/src/globalSetup.ts',

    // Global teardown
    // globalTeardown: '<rootDir>/src/globalTeardown.ts',

    // Test results processor
    testResultsProcessor: 'jest-sonar-reporter',

    // Transform ignore patterns
    transformIgnorePatterns: [
        'node_modules/(?!(.*\\.mjs$|@panas/.*))',
    ],

    // Module paths
    modulePaths: ['<rootDir>/src'],

    // Test environment options
    testEnvironmentOptions: {
        url: 'http://localhost:3000',
    },

    // Watch plugins
    watchPlugins: [
        'jest-watch-typeahead/filename',
        'jest-watch-typeahead/testname',
    ],

    // Error handling
    errorOnDeprecated: true,

    // Force exit
    forceExit: true,

    // Detect open handles
    detectOpenHandles: true,

    // Detect leaks
    detectLeaks: true,

    // Log heap usage
    logHeapUsage: true,
};
