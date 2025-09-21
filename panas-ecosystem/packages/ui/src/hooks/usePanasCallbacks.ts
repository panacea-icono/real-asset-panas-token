import { useCallback, useEffect, useRef } from 'react';
import { CallbackType, CallbackData, CallbackHandler } from '@panas/types';

interface UsePanasCallbacksReturn {
  registerCallback: (type: CallbackType, handler: CallbackHandler) => void;
  unregisterCallback: (type: CallbackType) => void;
  triggerCallback: (type: CallbackType, data: CallbackData) => void;
  clearAllCallbacks: () => void;
}

export const usePanasCallbacks = (): UsePanasCallbacksReturn => {
  const callbacksRef = useRef<Map<CallbackType, CallbackHandler>>(new Map());

  // Registrar callback
  const registerCallback = useCallback((type: CallbackType, handler: CallbackHandler) => {
    callbacksRef.current.set(type, handler);
  }, []);

  // Desregistrar callback
  const unregisterCallback = useCallback((type: CallbackType) => {
    callbacksRef.current.delete(type);
  }, []);

  // Ejecutar callback
  const triggerCallback = useCallback((type: CallbackType, data: CallbackData) => {
    const handler = callbacksRef.current.get(type);
    if (handler) {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error executing callback ${type}:`, error);
      }
    }
  }, []);

  // Limpiar todos los callbacks
  const clearAllCallbacks = useCallback(() => {
    callbacksRef.current.clear();
  }, []);

  // Limpiar callbacks al desmontar
  useEffect(() => {
    return () => {
      clearAllCallbacks();
    };
  }, [clearAllCallbacks]);

  return {
    registerCallback,
    unregisterCallback,
    triggerCallback,
    clearAllCallbacks,
  };
};

// =============================================================================
// CALLBACKS ESPECÍFICOS
// =============================================================================

export const usePanasWalletCallbacks = () => {
  const { registerCallback, unregisterCallback, triggerCallback } = usePanasCallbacks();

  // Callback para conexión de wallet
  const onWalletConnect = useCallback((handler: (data: { address: string; chainId: string }) => void) => {
    registerCallback('wallet_connect', handler);
  }, [registerCallback]);

  // Callback para desconexión de wallet
  const onWalletDisconnect = useCallback((handler: () => void) => {
    registerCallback('wallet_disconnect', handler);
  }, [registerCallback]);

  // Callback para cambio de red
  const onNetworkChange = useCallback((handler: (data: { chainId: string; networkName: string }) => void) => {
    registerCallback('network_change', handler);
  }, [registerCallback]);

  // Callback para transacción completada
  const onTransactionComplete = useCallback((handler: (data: { hash: string; status: string }) => void) => {
    registerCallback('transaction_complete', handler);
  }, [registerCallback]);

  // Callback para error de transacción
  const onTransactionError = useCallback((handler: (data: { error: string; code?: string }) => void) => {
    registerCallback('transaction_error', handler);
  }, [registerCallback]);

  return {
    onWalletConnect,
    onWalletDisconnect,
    onNetworkChange,
    onTransactionComplete,
    onTransactionError,
    triggerCallback,
  };
};

export const usePanasAICallbacks = () => {
  const { registerCallback, unregisterCallback, triggerCallback } = usePanasCallbacks();

  // Callback para generación de texto completada
  const onTextGenerated = useCallback((handler: (data: { text: string; model: string; tokens: number }) => void) => {
    registerCallback('ai_text_generated', handler);
  }, [registerCallback]);

  // Callback para generación de imagen completada
  const onImageGenerated = useCallback((handler: (data: { imageUrl: string; prompt: string; model: string }) => void) => {
    registerCallback('ai_image_generated', handler);
  }, [registerCallback]);

  // Callback para error de IA
  const onAIError = useCallback((handler: (data: { error: string; type: string }) => void) => {
    registerCallback('ai_error', handler);
  }, [registerCallback]);

  // Callback para progreso de generación
  const onAIProgress = useCallback((handler: (data: { progress: number; status: string }) => void) => {
    registerCallback('ai_progress', handler);
  }, [registerCallback]);

  return {
    onTextGenerated,
    onImageGenerated,
    onAIError,
    onAIProgress,
    triggerCallback,
  };
};

export const usePanasAuthCallbacks = () => {
  const { registerCallback, unregisterCallback, triggerCallback } = usePanasCallbacks();

  // Callback para login exitoso
  const onLoginSuccess = useCallback((handler: (data: { user: any; token: string }) => void) => {
    registerCallback('auth_login_success', handler);
  }, [registerCallback]);

  // Callback para logout
  const onLogout = useCallback((handler: () => void) => {
    registerCallback('auth_logout', handler);
  }, [registerCallback]);

  // Callback para error de autenticación
  const onAuthError = useCallback((handler: (data: { error: string; code?: string }) => void) => {
    registerCallback('auth_error', handler);
  }, [registerCallback]);

  // Callback para token expirado
  const onTokenExpired = useCallback((handler: () => void) => {
    registerCallback('auth_token_expired', handler);
  }, [registerCallback]);

  return {
    onLoginSuccess,
    onLogout,
    onAuthError,
    onTokenExpired,
    triggerCallback,
  };
};

export const usePanasPaymentCallbacks = () => {
  const { registerCallback, unregisterCallback, triggerCallback } = usePanasCallbacks();

  // Callback para pago exitoso
  const onPaymentSuccess = useCallback((handler: (data: { amount: number; currency: string; transactionId: string }) => void) => {
    registerCallback('payment_success', handler);
  }, [registerCallback]);

  // Callback para pago fallido
  const onPaymentFailed = useCallback((handler: (data: { error: string; code?: string }) => void) => {
    registerCallback('payment_failed', handler);
  }, [registerCallback]);

  // Callback para pago pendiente
  const onPaymentPending = useCallback((handler: (data: { transactionId: string; status: string }) => void) => {
    registerCallback('payment_pending', handler);
  }, [registerCallback]);

  // Callback para pago cancelado
  const onPaymentCancelled = useCallback((handler: (data: { transactionId: string }) => void) => {
    registerCallback('payment_cancelled', handler);
  }, [registerCallback]);

  return {
    onPaymentSuccess,
    onPaymentFailed,
    onPaymentPending,
    onPaymentCancelled,
    triggerCallback,
  };
};

export const usePanasNotificationCallbacks = () => {
  const { registerCallback, unregisterCallback, triggerCallback } = usePanasCallbacks();

  // Callback para notificación recibida
  const onNotificationReceived = useCallback((handler: (data: { title: string; message: string; type: string }) => void) => {
    registerCallback('notification_received', handler);
  }, [registerCallback]);

  // Callback para notificación leída
  const onNotificationRead = useCallback((handler: (data: { notificationId: string }) => void) => {
    registerCallback('notification_read', handler);
  }, [registerCallback]);

  // Callback para notificación eliminada
  const onNotificationDeleted = useCallback((handler: (data: { notificationId: string }) => void) => {
    registerCallback('notification_deleted', handler);
  }, [registerCallback]);

  return {
    onNotificationReceived,
    onNotificationRead,
    onNotificationDeleted,
    triggerCallback,
  };
};

// =============================================================================
// CALLBACK MANAGER GLOBAL
// =============================================================================

class PanasCallbackManager {
  private static instance: PanasCallbackManager;
  private callbacks: Map<CallbackType, CallbackHandler[]> = new Map();

  static getInstance(): PanasCallbackManager {
    if (!PanasCallbackManager.instance) {
      PanasCallbackManager.instance = new PanasCallbackManager();
    }
    return PanasCallbackManager.instance;
  }

  // Registrar callback
  register(type: CallbackType, handler: CallbackHandler): void {
    if (!this.callbacks.has(type)) {
      this.callbacks.set(type, []);
    }
    this.callbacks.get(type)!.push(handler);
  }

  // Desregistrar callback
  unregister(type: CallbackType, handler: CallbackHandler): void {
    const handlers = this.callbacks.get(type);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  // Ejecutar callbacks
  trigger(type: CallbackType, data: CallbackData): void {
    const handlers = this.callbacks.get(type);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error executing callback ${type}:`, error);
        }
      });
    }
  }

  // Limpiar callbacks
  clear(type?: CallbackType): void {
    if (type) {
      this.callbacks.delete(type);
    } else {
      this.callbacks.clear();
    }
  }

  // Obtener callbacks registrados
  getCallbacks(type: CallbackType): CallbackHandler[] {
    return this.callbacks.get(type) || [];
  }
}

export const panasCallbackManager = PanasCallbackManager.getInstance();
