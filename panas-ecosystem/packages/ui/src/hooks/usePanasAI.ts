import { useState, useCallback } from 'react';
import { AIRequest, AIResponse, AIModel, AICreativeRequest } from '@panas/types';

interface UsePanasAIReturn {
  isLoading: boolean;
  error: string | null;
  response: AIResponse | null;
  generateText: (prompt: string, model?: AIModel) => Promise<AIResponse>;
  generateImage: (prompt: string, style?: string) => Promise<string>;
  generateMedicalAdvice: (symptoms: string[], history?: string) => Promise<AIResponse>;
  generateEducationalContent: (topic: string, level: string) => Promise<AIResponse>;
  clearError: () => void;
}

export const usePanasAI = (): UsePanasAIReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AIResponse | null>(null);

  // Generar texto con IA
  const generateText = useCallback(async (
    prompt: string,
    model: AIModel = 'gpt-4'
  ): Promise<AIResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      const request: AIRequest = {
        prompt,
        model,
        maxTokens: 1000,
        temperature: 0.7,
        stream: false,
      };

      const response = await fetch('/api/ai/generate-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data: AIResponse = await response.json();
      setResponse(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al generar texto';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generar imagen con IA
  const generateImage = useCallback(async (
    prompt: string,
    style: string = 'realistic'
  ): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);

      const request: AICreativeRequest = {
        prompt,
        style,
        size: '1024x1024',
        quality: 'high',
        model: 'stable-diffusion-xl',
      };

      const response = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.imageUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al generar imagen';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generar consejo médico
  const generateMedicalAdvice = useCallback(async (
    symptoms: string[],
    history?: string
  ): Promise<AIResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      const prompt = `Como médico especialista, analiza los siguientes síntomas: ${symptoms.join(', ')}. 
      ${history ? `Historial médico: ${history}` : ''}
      
      Proporciona:
      1. Posibles diagnósticos
      2. Recomendaciones inmediatas
      3. Cuándo buscar atención médica
      4. Precauciones a tomar
      
      IMPORTANTE: Esta es solo una orientación general. Siempre consulta con un médico profesional.`;

      const request: AIRequest = {
        prompt,
        model: 'gpt-4-medical',
        maxTokens: 1500,
        temperature: 0.3,
        stream: false,
      };

      const response = await fetch('/api/ai/medical-advice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data: AIResponse = await response.json();
      setResponse(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al generar consejo médico';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generar contenido educativo
  const generateEducationalContent = useCallback(async (
    topic: string,
    level: string
  ): Promise<AIResponse> => {
    try {
      setIsLoading(true);
      setError(null);

      const prompt = `Crea contenido educativo sobre "${topic}" para nivel ${level}.
      
      Incluye:
      1. Explicación clara y concisa
      2. Ejemplos prácticos
      3. Conceptos clave
      4. Ejercicios o preguntas de reflexión
      5. Recursos adicionales
      
      Adapta el lenguaje y complejidad al nivel ${level}.`;

      const request: AIRequest = {
        prompt,
        model: 'gpt-4-education',
        maxTokens: 2000,
        temperature: 0.5,
        stream: false,
      };

      const response = await fetch('/api/ai/educational-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data: AIResponse = await response.json();
      setResponse(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al generar contenido educativo';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Limpiar error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    response,
    generateText,
    generateImage,
    generateMedicalAdvice,
    generateEducationalContent,
    clearError,
  };
};
