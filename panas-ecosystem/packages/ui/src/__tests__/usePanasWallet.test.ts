import { renderHook, act } from '@testing-library/react';
import { usePanasWallet } from '../hooks/usePanasWallet';

// Mock de la API
const mockApi = {
    connectWallet: jest.fn(),
    disconnectWallet: jest.fn(),
    getBalance: jest.fn(),
    getTransactions: jest.fn(),
    sendTransaction: jest.fn(),
};

// Mock de localStorage
const mockLocalStorage = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
    value: mockLocalStorage,
});

describe('usePanasWallet', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize with disconnected state', () => {
        const { result } = renderHook(() => usePanasWallet());

        expect(result.current.status).toBe('disconnected');
        expect(result.current.wallet).toBeNull();
        expect(result.current.balance).toBeNull();
        expect(result.current.transactions).toEqual([]);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('should connect wallet successfully', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        mockApi.connectWallet.mockResolvedValue(mockWallet);

        const { result } = renderHook(() => usePanasWallet());

        await act(async () => {
            await result.current.connect();
        });

        expect(result.current.status).toBe('connected');
        expect(result.current.wallet).toEqual(mockWallet);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it('should handle wallet connection error', async () => {
        const mockError = new Error('Connection failed');
        mockApi.connectWallet.mockRejectedValue(mockError);

        const { result } = renderHook(() => usePanasWallet());

        await act(async () => {
            await result.current.connect();
        });

        expect(result.current.status).toBe('disconnected');
        expect(result.current.wallet).toBeNull();
        expect(result.current.error).toBe('Connection failed');
        expect(result.current.isLoading).toBe(false);
    });

    it('should disconnect wallet successfully', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        mockApi.connectWallet.mockResolvedValue(mockWallet);
        mockApi.disconnectWallet.mockResolvedValue(undefined);

        const { result } = renderHook(() => usePanasWallet());

        // Connect first
        await act(async () => {
            await result.current.connect();
        });

        expect(result.current.status).toBe('connected');

        // Then disconnect
        await act(async () => {
            await result.current.disconnect();
        });

        expect(result.current.status).toBe('disconnected');
        expect(result.current.wallet).toBeNull();
        expect(result.current.balance).toBeNull();
        expect(result.current.transactions).toEqual([]);
    });

    it('should load balance after connection', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        const mockBalance = {
            address: '0x1234567890abcdef',
            algorand: { algo: 100.0, panas: 50.0, vaser: 25.0 },
            ton: { ton: 10.0, kuchiuyas: 5.0 },
            solana: { sol: 5.0, usdc: 100.0 },
            total_usd: 1000.0
        };

        mockApi.connectWallet.mockResolvedValue(mockWallet);
        mockApi.getBalance.mockResolvedValue(mockBalance);

        const { result } = renderHook(() => usePanasWallet());

        await act(async () => {
            await result.current.connect();
        });

        expect(result.current.balance).toEqual(mockBalance);
        expect(mockApi.getBalance).toHaveBeenCalledWith(mockWallet.address);
    });

    it('should load transactions after connection', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        const mockTransactions = [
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
        ];

        mockApi.connectWallet.mockResolvedValue(mockWallet);
        mockApi.getTransactions.mockResolvedValue(mockTransactions);

        const { result } = renderHook(() => usePanasWallet());

        await act(async () => {
            await result.current.connect();
        });

        expect(result.current.transactions).toEqual(mockTransactions);
        expect(mockApi.getTransactions).toHaveBeenCalledWith(mockWallet.address);
    });

    it('should send transaction successfully', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        const mockTransaction = {
            hash: '0xdef456',
            from_address: '0x1234567890abcdef',
            to_address: '0xfedcba0987654321',
            amount: 5.0,
            token: 'panas',
            blockchain: 'algorand',
            status: 'pending'
        };

        mockApi.connectWallet.mockResolvedValue(mockWallet);
        mockApi.sendTransaction.mockResolvedValue(mockTransaction);

        const { result } = renderHook(() => usePanasWallet());

        // Connect first
        await act(async () => {
            await result.current.connect();
        });

        // Send transaction
        await act(async () => {
            await result.current.sendTransaction({
                to: '0xfedcba0987654321',
                amount: 5.0,
                token: 'panas',
                blockchain: 'algorand'
            });
        });

        expect(mockApi.sendTransaction).toHaveBeenCalledWith({
            to: '0xfedcba0987654321',
            amount: 5.0,
            token: 'panas',
            blockchain: 'algorand'
        });
    });

    it('should handle send transaction error', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        const mockError = new Error('Transaction failed');
        mockApi.connectWallet.mockResolvedValue(mockWallet);
        mockApi.sendTransaction.mockRejectedValue(mockError);

        const { result } = renderHook(() => usePanasWallet());

        // Connect first
        await act(async () => {
            await result.current.connect();
        });

        // Send transaction
        await act(async () => {
            await result.current.sendTransaction({
                to: '0xfedcba0987654321',
                amount: 5.0,
                token: 'panas',
                blockchain: 'algorand'
            });
        });

        expect(result.current.error).toBe('Transaction failed');
    });

    it('should clear error when clearError is called', () => {
        const { result } = renderHook(() => usePanasWallet());

        act(() => {
            result.current.setError('Test error');
        });

        expect(result.current.error).toBe('Test error');

        act(() => {
            result.current.clearError();
        });

        expect(result.current.error).toBeNull();
    });

    it('should set loading state during operations', async () => {
        const mockWallet = {
            address: '0x1234567890abcdef',
            chainId: '1',
            isConnected: true,
            provider: 'panas'
        };

        // Mock a delayed response
        mockApi.connectWallet.mockImplementation(() =>
            new Promise(resolve => setTimeout(() => resolve(mockWallet), 100))
        );

        const { result } = renderHook(() => usePanasWallet());

        expect(result.current.isLoading).toBe(false);

        act(() => {
            result.current.connect();
        });

        expect(result.current.isLoading).toBe(true);

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150));
        });

        expect(result.current.isLoading).toBe(false);
    });
});
