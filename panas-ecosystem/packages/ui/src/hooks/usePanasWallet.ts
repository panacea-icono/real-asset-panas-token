import { useState, useEffect, useCallback } from 'react';
import { Wallet, WalletStatus, Transaction, TokenBalance } from '@panas/types';

interface UsePanasWalletReturn {
  wallet: Wallet | null;
  status: WalletStatus;
  balance: TokenBalance | null;
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  sendTransaction: (to: string, amount: number, token: string) => Promise<string>;
  refreshBalance: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
}

export const usePanasWallet = (): UsePanasWalletReturn => {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [status, setStatus] = useState<WalletStatus>('disconnected');
  const [balance, setBalance] = useState<TokenBalance | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Conectar wallet
  const connect = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Verificar si hay wallet conectado
      if (typeof window !== 'undefined' && window.panas) {
        const accounts = await window.panas.request({ method: 'eth_requestAccounts' });
        const walletData: Wallet = {
          address: accounts[0],
          chainId: await window.panas.request({ method: 'eth_chainId' }),
          isConnected: true,
          provider: 'panas',
        };
        
        setWallet(walletData);
        setStatus('connected');
        
        // Cargar balance y transacciones
        await refreshBalance();
        await refreshTransactions();
      } else {
        throw new Error('Panas wallet no está disponible');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al conectar wallet');
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Desconectar wallet
  const disconnect = useCallback(() => {
    setWallet(null);
    setStatus('disconnected');
    setBalance(null);
    setTransactions([]);
    setError(null);
  }, []);

  // Enviar transacción
  const sendTransaction = useCallback(async (
    to: string,
    amount: number,
    token: string
  ): Promise<string> => {
    if (!wallet || status !== 'connected') {
      throw new Error('Wallet no conectado');
    }

    try {
      setIsLoading(true);
      setError(null);

      const txHash = await window.panas.request({
        method: 'eth_sendTransaction',
        params: [{
          from: wallet.address,
          to,
          value: `0x${(amount * Math.pow(10, 18)).toString(16)}`,
          gas: '0x5208',
        }],
      });

      // Actualizar balance y transacciones
      await refreshBalance();
      await refreshTransactions();

      return txHash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al enviar transacción';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [wallet, status]);

  // Refrescar balance
  const refreshBalance = useCallback(async () => {
    if (!wallet || status !== 'connected') return;

    try {
      const response = await fetch(`/api/wallet/balance/${wallet.address}`);
      if (!response.ok) throw new Error('Error al obtener balance');
      
      const balanceData: TokenBalance = await response.json();
      setBalance(balanceData);
    } catch (err) {
      console.error('Error al refrescar balance:', err);
    }
  }, [wallet, status]);

  // Refrescar transacciones
  const refreshTransactions = useCallback(async () => {
    if (!wallet || status !== 'connected') return;

    try {
      const response = await fetch(`/api/wallet/transactions/${wallet.address}`);
      if (!response.ok) throw new Error('Error al obtener transacciones');
      
      const transactionsData: Transaction[] = await response.json();
      setTransactions(transactionsData);
    } catch (err) {
      console.error('Error al refrescar transacciones:', err);
    }
  }, [wallet, status]);

  // Verificar estado del wallet al montar
  useEffect(() => {
    const checkWalletStatus = async () => {
      if (typeof window !== 'undefined' && window.panas) {
        try {
          const accounts = await window.panas.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const walletData: Wallet = {
              address: accounts[0],
              chainId: await window.panas.request({ method: 'eth_chainId' }),
              isConnected: true,
              provider: 'panas',
            };
            setWallet(walletData);
            setStatus('connected');
            await refreshBalance();
            await refreshTransactions();
          }
        } catch (err) {
          console.error('Error al verificar estado del wallet:', err);
        }
      }
    };

    checkWalletStatus();
  }, [refreshBalance, refreshTransactions]);

  return {
    wallet,
    status,
    balance,
    transactions,
    isLoading,
    error,
    connect,
    disconnect,
    sendTransaction,
    refreshBalance,
    refreshTransactions,
  };
};
