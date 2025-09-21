import { renderHook, act } from '@testing-library/react';
import { usePanasAI } from '../hooks/usePanasAI';

// Mock de la API
const mockApi = {
    generateText: jest.fn(),
    generateImage: jest.fn(),
    generateMedicalAdvice: jest.fn(),
    generateEducationalContent: jest.fn(),
    getModels: jest.fn(),
    getHistory: jest.fn(),
};

describe('usePanasAI', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize with default state', () => {
        const { result } = renderHook(() => usePanasAI());

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.lastResponse).toBeNull();
        expect(result.current.error).toBeNull();
        expect(result.current.availableModels).toEqual([]);
        expect(result.current.history).toEqual([]);
    });

    it('should generate text successfully', async () => {
        const mockResponse = {
            response: 'Generated text response',
            model: 'gpt-4',
            tokens_used: 150,
            created_at: '2025-01-01T00:00:00Z'
        };

        mockApi.generateText.mockResolvedValue(mockResponse);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateText('Test prompt', 'gpt-4');
        });

        expect(result.current.lastResponse).toEqual(mockResponse);
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.error).toBeNull();
        expect(mockApi.generateText).toHaveBeenCalledWith('Test prompt', 'gpt-4');
    });

    it('should handle text generation error', async () => {
        const mockError = new Error('Text generation failed');
        mockApi.generateText.mockRejectedValue(mockError);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateText('Test prompt', 'gpt-4');
        });

        expect(result.current.error).toBe('Text generation failed');
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.lastResponse).toBeNull();
    });

    it('should generate image successfully', async () => {
        const mockResponse = {
            image_url: 'https://example.com/generated-image.jpg',
            model: 'stable-diffusion',
            created_at: '2025-01-01T00:00:00Z'
        };

        mockApi.generateImage.mockResolvedValue(mockResponse);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateImage('Test image prompt', 'realistic');
        });

        expect(result.current.lastResponse).toEqual(mockResponse);
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.error).toBeNull();
        expect(mockApi.generateImage).toHaveBeenCalledWith('Test image prompt', 'realistic');
    });

    it('should handle image generation error', async () => {
        const mockError = new Error('Image generation failed');
        mockApi.generateImage.mockRejectedValue(mockError);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateImage('Test image prompt', 'realistic');
        });

        expect(result.current.error).toBe('Image generation failed');
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.lastResponse).toBeNull();
    });

    it('should generate medical advice successfully', async () => {
        const mockResponse = {
            response: 'Medical advice based on symptoms',
            model: 'gpt-4-medical',
            confidence: 0.85,
            disclaimer: 'This is not a substitute for professional medical advice',
            created_at: '2025-01-01T00:00:00Z'
        };

        mockApi.generateMedicalAdvice.mockResolvedValue(mockResponse);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateMedicalAdvice(['fever', 'cough'], 'Patient has been feeling unwell');
        });

        expect(result.current.lastResponse).toEqual(mockResponse);
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.error).toBeNull();
        expect(mockApi.generateMedicalAdvice).toHaveBeenCalledWith(['fever', 'cough'], 'Patient has been feeling unwell');
    });

    it('should generate educational content successfully', async () => {
        const mockResponse = {
            response: 'Educational content about blockchain',
            model: 'gpt-4-education',
            topic: 'blockchain',
            level: 'intermediate',
            created_at: '2025-01-01T00:00:00Z'
        };

        mockApi.generateEducationalContent.mockResolvedValue(mockResponse);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateEducationalContent('blockchain', 'intermediate');
        });

        expect(result.current.lastResponse).toEqual(mockResponse);
        expect(result.current.isGenerating).toBe(false);
        expect(result.current.error).toBeNull();
        expect(mockApi.generateEducationalContent).toHaveBeenCalledWith('blockchain', 'intermediate');
    });

    it('should load available models', async () => {
        const mockModels = [
            { id: 'gpt-4', name: 'GPT-4', type: 'text', available: true },
            { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', type: 'text', available: true },
            { id: 'stable-diffusion', name: 'Stable Diffusion', type: 'image', available: true },
            { id: 'dall-e-3', name: 'DALL-E 3', type: 'image', available: true }
        ];

        mockApi.getModels.mockResolvedValue(mockModels);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.loadModels();
        });

        expect(result.current.availableModels).toEqual(mockModels);
        expect(mockApi.getModels).toHaveBeenCalled();
    });

    it('should load history', async () => {
        const mockHistory = [
            {
                id: '1',
                type: 'text',
                prompt: 'Test prompt',
                response: 'Test response',
                model: 'gpt-4',
                created_at: '2025-01-01T00:00:00Z'
            },
            {
                id: '2',
                type: 'image',
                prompt: 'Test image prompt',
                response: 'https://example.com/image.jpg',
                model: 'stable-diffusion',
                created_at: '2025-01-01T01:00:00Z'
            }
        ];

        mockApi.getHistory.mockResolvedValue(mockHistory);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.loadHistory();
        });

        expect(result.current.history).toEqual(mockHistory);
        expect(mockApi.getHistory).toHaveBeenCalled();
    });

    it('should set loading state during generation', async () => {
        // Mock a delayed response
        mockApi.generateText.mockImplementation(() =>
            new Promise(resolve => setTimeout(() => resolve({ response: 'Test' }), 100))
        );

        const { result } = renderHook(() => usePanasAI());

        expect(result.current.isGenerating).toBe(false);

        act(() => {
            result.current.generateText('Test prompt', 'gpt-4');
        });

        expect(result.current.isGenerating).toBe(true);

        await act(async () => {
            await new Promise(resolve => setTimeout(resolve, 150));
        });

        expect(result.current.isGenerating).toBe(false);
    });

    it('should clear error when clearError is called', () => {
        const { result } = renderHook(() => usePanasAI());

        act(() => {
            result.current.setError('Test error');
        });

        expect(result.current.error).toBe('Test error');

        act(() => {
            result.current.clearError();
        });

        expect(result.current.error).toBeNull();
    });

    it('should add to history after successful generation', async () => {
        const mockResponse = {
            response: 'Generated text response',
            model: 'gpt-4',
            tokens_used: 150,
            created_at: '2025-01-01T00:00:00Z'
        };

        mockApi.generateText.mockResolvedValue(mockResponse);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateText('Test prompt', 'gpt-4');
        });

        expect(result.current.history).toHaveLength(1);
        expect(result.current.history[0]).toMatchObject({
            type: 'text',
            prompt: 'Test prompt',
            response: 'Generated text response',
            model: 'gpt-4'
        });
    });

    it('should not add to history after failed generation', async () => {
        const mockError = new Error('Generation failed');
        mockApi.generateText.mockRejectedValue(mockError);

        const { result } = renderHook(() => usePanasAI());

        await act(async () => {
            await result.current.generateText('Test prompt', 'gpt-4');
        });

        expect(result.current.history).toHaveLength(0);
    });
});
