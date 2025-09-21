import React, { useState, useEffect } from 'react';
import { WebApp } from '@twa-dev/types';
import { usePanasWallet } from '@panas/ui';
import { usePanasAI } from '@panas/ui';
import { usePanasAuth } from '@panas/ui';
import { usePanasCallbacks } from '@panas/ui';

// =============================================================================
// TELEGRAM WEB APP
// =============================================================================

declare global {
    interface Window {
        Telegram: {
            WebApp: WebApp;
        };
    }
}

const App: React.FC = () => {
    const [webApp, setWebApp] = useState<WebApp | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [currentView, setCurrentView] = useState<'home' | 'wallet' | 'ai' | 'health' | 'profile'>('home');

    const { wallet, status, connect, disconnect, balance, transactions } = usePanasWallet();
    const { generateText, generateImage, isLoading: aiLoading } = usePanasAI();
    const { user, login, isAuthenticated } = usePanasAuth();
    const { registerCallback, triggerCallback } = usePanasCallbacks();

    // =============================================================================
    // INITIALIZATION
    // =============================================================================

    useEffect(() => {
        const initTelegramWebApp = () => {
            if (window.Telegram?.WebApp) {
                const tg = window.Telegram.WebApp;
                setWebApp(tg);

                // Configurar la app
                tg.ready();
                tg.expand();
                tg.enableClosingConfirmation();

                // Configurar tema
                tg.setHeaderColor('#00D4AA');
                tg.setBackgroundColor('#FFFFFF');

                // Configurar botones
                tg.MainButton.setText('Conectar Wallet');
                tg.MainButton.show();
                tg.MainButton.onClick(() => {
                    handleConnectWallet();
                });

                // Configurar botón de regreso
                tg.BackButton.onClick(() => {
                    handleBackButton();
                });

                setIsReady(true);
            }
        };

        // Esperar a que Telegram WebApp esté disponible
        if (window.Telegram?.WebApp) {
            initTelegramWebApp();
        } else {
            // Fallback para desarrollo
            setTimeout(() => {
                initTelegramWebApp();
            }, 1000);
        }
    }, []);

    // =============================================================================
    // CALLBACKS
    // =============================================================================

    useEffect(() => {
        // Registrar callbacks
        registerCallback('wallet_connect', (data) => {
            webApp?.showAlert(`Wallet conectada: ${data.address}`);
            updateMainButton();
        });

        registerCallback('wallet_disconnect', () => {
            webApp?.showAlert('Wallet desconectada');
            updateMainButton();
        });

        registerCallback('ai_text_generated', (data) => {
            webApp?.showAlert('Texto generado exitosamente');
        });

        registerCallback('ai_image_generated', (data) => {
            webApp?.showAlert('Imagen generada exitosamente');
        });

        registerCallback('payment_success', (data) => {
            webApp?.showAlert(`Pago exitoso: $${data.amount} ${data.currency}`);
        });

        registerCallback('payment_failed', (data) => {
            webApp?.showAlert(`Error en el pago: ${data.error}`);
        });
    }, [webApp, registerCallback]);

    // =============================================================================
    // HANDLERS
    // =============================================================================

    const handleConnectWallet = async () => {
        try {
            await connect();
            webApp?.showAlert('Wallet conectada exitosamente');
            updateMainButton();
        } catch (error) {
            webApp?.showAlert('Error al conectar wallet');
        }
    };

    const handleDisconnectWallet = async () => {
        try {
            disconnect();
            webApp?.showAlert('Wallet desconectada');
            updateMainButton();
        } catch (error) {
            webApp?.showAlert('Error al desconectar wallet');
        }
    };

    const handleBackButton = () => {
        if (currentView !== 'home') {
            setCurrentView('home');
            webApp?.BackButton.hide();
        }
    };

    const updateMainButton = () => {
        if (!webApp) return;

        if (status === 'connected') {
            webApp.MainButton.setText('Desconectar Wallet');
            webApp.MainButton.color = '#FF4444';
        } else {
            webApp.MainButton.setText('Conectar Wallet');
            webApp.MainButton.color = '#00D4AA';
        }
    };

    // =============================================================================
    // RENDER
    // =============================================================================

    if (!isReady) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 bg-panas-blue rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white text-2xl">P</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">PANAS.app</h2>
                    <p className="text-gray-600">Cargando...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50">
            {currentView === 'home' && (
                <HomeView
                    wallet={wallet}
                    status={status}
                    balance={balance}
                    onConnectWallet={handleConnectWallet}
                    onDisconnectWallet={handleDisconnectWallet}
                    onNavigate={(view) => {
                        setCurrentView(view);
                        webApp?.BackButton.show();
                    }}
                />
            )}

            {currentView === 'wallet' && (
                <WalletView
                    wallet={wallet}
                    balance={balance}
                    transactions={transactions}
                    onBack={() => setCurrentView('home')}
                />
            )}

            {currentView === 'ai' && (
                <AIView
                    onGenerateText={generateText}
                    onGenerateImage={generateImage}
                    isLoading={aiLoading}
                    onBack={() => setCurrentView('home')}
                />
            )}

            {currentView === 'health' && (
                <HealthView
                    onBack={() => setCurrentView('home')}
                />
            )}

            {currentView === 'profile' && (
                <ProfileView
                    user={user}
                    isAuthenticated={isAuthenticated}
                    onLogin={login}
                    onBack={() => setCurrentView('home')}
                />
            )}
        </div>
    );
};

// =============================================================================
// HOME VIEW
// =============================================================================

interface HomeViewProps {
    wallet: any;
    status: string;
    balance: any;
    onConnectWallet: () => void;
    onDisconnectWallet: () => void;
    onNavigate: (view: string) => void;
}

const HomeView: React.FC<HomeViewProps> = ({
    wallet,
    status,
    balance,
    onConnectWallet,
    onDisconnectWallet,
    onNavigate
}) => {
    return (
        <div className="p-4">
            {/* Header */}
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-panas-blue rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white text-2xl">P</span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">PANAS.app</h1>
                <p className="text-gray-600">Blockchain + IA + Estilo de vida</p>
            </div>

            {/* Wallet Status */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Wallet</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${status === 'connected'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        {status === 'connected' ? 'Conectada' : 'Desconectada'}
                    </span>
                </div>

                {status === 'connected' && wallet ? (
                    <div>
                        <p className="text-sm text-gray-600 mb-2">
                            {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                        </p>
                        {balance && (
                            <p className="text-lg font-bold text-panas-blue">
                                ${balance.total_usd?.toFixed(2) || '0.00'}
                            </p>
                        )}
                        <button
                            onClick={onDisconnectWallet}
                            className="mt-2 text-sm text-red-600 hover:text-red-800"
                        >
                            Desconectar
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={onConnectWallet}
                        className="w-full bg-panas-blue text-white py-2 px-4 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors"
                    >
                        Conectar Wallet
                    </button>
                )}
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <FeatureCard
                    icon="💰"
                    title="Wallet"
                    description="Gestiona tus tokens"
                    onClick={() => onNavigate('wallet')}
                />

                <FeatureCard
                    icon="🤖"
                    title="IA"
                    description="Genera contenido"
                    onClick={() => onNavigate('ai')}
                />

                <FeatureCard
                    icon="🏥"
                    title="Salud"
                    description="Telemedicina"
                    onClick={() => onNavigate('health')}
                />

                <FeatureCard
                    icon="👤"
                    title="Perfil"
                    description="Mi cuenta"
                    onClick={() => onNavigate('profile')}
                />
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
                <button className="w-full bg-white text-gray-900 py-3 px-4 rounded-lg font-semibold shadow-sm hover:bg-gray-50 transition-colors">
                    Enviar Tokens
                </button>

                <button className="w-full bg-white text-gray-900 py-3 px-4 rounded-lg font-semibold shadow-sm hover:bg-gray-50 transition-colors">
                    Recibir Tokens
                </button>

                <button className="w-full bg-white text-gray-900 py-3 px-4 rounded-lg font-semibold shadow-sm hover:bg-gray-50 transition-colors">
                    Ver Transacciones
                </button>
            </div>
        </div>
    );
};

// =============================================================================
// FEATURE CARD
// =============================================================================

interface FeatureCardProps {
    icon: string;
    title: string;
    description: string;
    onClick: () => void;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
    icon,
    title,
    description,
    onClick
}) => {
    return (
        <button
            onClick={onClick}
            className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow text-left"
        >
            <div className="text-2xl mb-2">{icon}</div>
            <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
        </button>
    );
};

// =============================================================================
// WALLET VIEW
// =============================================================================

interface WalletViewProps {
    wallet: any;
    balance: any;
    transactions: any[];
    onBack: () => void;
}

const WalletView: React.FC<WalletViewProps> = ({
    wallet,
    balance,
    transactions,
    onBack
}) => {
    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex items-center mb-6">
                <button
                    onClick={onBack}
                    className="mr-4 text-gray-600 hover:text-gray-800"
                >
                    ← Atrás
                </button>
                <h1 className="text-xl font-bold text-gray-900">Wallet</h1>
            </div>

            {/* Balance */}
            {balance && (
                <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Balance Total</h3>
                    <div className="text-3xl font-bold text-panas-blue mb-2">
                        ${balance.total_usd?.toFixed(2) || '0.00'}
                    </div>
                    <p className="text-sm text-gray-600">
                        {wallet?.address?.slice(0, 6)}...{wallet?.address?.slice(-4)}
                    </p>
                </div>
            )}

            {/* Tokens */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tokens</h3>
                <div className="space-y-3">
                    <TokenItem
                        symbol="PANAS"
                        name="Panas Token"
                        balance={balance?.algorand?.panas || 0}
                        value={balance?.algorand?.panas * 1.0 || 0}
                    />
                    <TokenItem
                        symbol="VASER"
                        name="Vaser Token"
                        balance={balance?.algorand?.vaser || 0}
                        value={balance?.algorand?.vaser * 0.5 || 0}
                    />
                    <TokenItem
                        symbol="ALGO"
                        name="Algorand"
                        balance={balance?.algorand?.algo || 0}
                        value={balance?.algorand?.algo * 0.1 || 0}
                    />
                </div>
            </div>

            {/* Transactions */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Transacciones Recientes</h3>
                {transactions.length > 0 ? (
                    <div className="space-y-3">
                        {transactions.map((tx, index) => (
                            <TransactionItem key={index} transaction={tx} />
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">No hay transacciones</p>
                )}
            </div>
        </div>
    );
};

// =============================================================================
// TOKEN ITEM
// =============================================================================

interface TokenItemProps {
    symbol: string;
    name: string;
    balance: number;
    value: number;
}

const TokenItem: React.FC<TokenItemProps> = ({ symbol, name, balance, value }) => {
    return (
        <div className="flex items-center justify-between">
            <div>
                <div className="font-semibold text-gray-900">{symbol}</div>
                <div className="text-sm text-gray-600">{name}</div>
            </div>
            <div className="text-right">
                <div className="font-semibold text-gray-900">{balance.toFixed(2)}</div>
                <div className="text-sm text-gray-600">${value.toFixed(2)}</div>
            </div>
        </div>
    );
};

// =============================================================================
// TRANSACTION ITEM
// =============================================================================

interface TransactionItemProps {
    transaction: any;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
    return (
        <div className="flex items-center justify-between py-2">
            <div>
                <div className="font-semibold text-gray-900">
                    {transaction.amount} {transaction.token}
                </div>
                <div className="text-sm text-gray-600">
                    {transaction.status === 'confirmed' ? 'Confirmado' : 'Pendiente'}
                </div>
            </div>
            <div className="text-right">
                <div className="text-sm text-gray-600">
                    {new Date(transaction.created_at).toLocaleDateString()}
                </div>
            </div>
        </div>
    );
};

// =============================================================================
// AI VIEW
// =============================================================================

interface AIViewProps {
    onGenerateText: (prompt: string) => Promise<any>;
    onGenerateImage: (prompt: string) => Promise<any>;
    isLoading: boolean;
    onBack: () => void;
}

const AIView: React.FC<AIViewProps> = ({
    onGenerateText,
    onGenerateImage,
    isLoading,
    onBack
}) => {
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');

    const handleGenerateText = async () => {
        if (!prompt.trim()) return;

        try {
            const result = await onGenerateText(prompt);
            setResponse(result.response);
        } catch (error) {
            console.error('Error generating text:', error);
        }
    };

    const handleGenerateImage = async () => {
        if (!prompt.trim()) return;

        try {
            const result = await onGenerateImage(prompt);
            setResponse('Imagen generada exitosamente');
        } catch (error) {
            console.error('Error generating image:', error);
        }
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex items-center mb-6">
                <button
                    onClick={onBack}
                    className="mr-4 text-gray-600 hover:text-gray-800"
                >
                    ← Atrás
                </button>
                <h1 className="text-xl font-bold text-gray-900">IA Creativa</h1>
            </div>

            {/* Input */}
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Generar Contenido</h3>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe lo que quieres generar..."
                    className="w-full p-3 border border-gray-300 rounded-lg mb-4 resize-none"
                    rows={3}
                />

                <div className="flex space-x-3">
                    <button
                        onClick={handleGenerateText}
                        disabled={isLoading || !prompt.trim()}
                        className="flex-1 bg-panas-blue text-white py-2 px-4 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors disabled:opacity-50"
                    >
                        {isLoading ? 'Generando...' : 'Generar Texto'}
                    </button>

                    <button
                        onClick={handleGenerateImage}
                        disabled={isLoading || !prompt.trim()}
                        className="flex-1 bg-panas-green text-white py-2 px-4 rounded-lg font-semibold hover:bg-panas-green-600 transition-colors disabled:opacity-50"
                    >
                        {isLoading ? 'Generando...' : 'Generar Imagen'}
                    </button>
                </div>
            </div>

            {/* Response */}
            {response && (
                <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Resultado</h3>
                    <p className="text-gray-700">{response}</p>
                </div>
            )}
        </div>
    );
};

// =============================================================================
// HEALTH VIEW
// =============================================================================

interface HealthViewProps {
    onBack: () => void;
}

const HealthView: React.FC<HealthViewProps> = ({ onBack }) => {
    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex items-center mb-6">
                <button
                    onClick={onBack}
                    className="mr-4 text-gray-600 hover:text-gray-800"
                >
                    ← Atrás
                </button>
                <h1 className="text-xl font-bold text-gray-900">Salud</h1>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Telemedicina</h3>
                <p className="text-gray-600 mb-4">
                    Consulta con médicos especialistas desde la comodidad de tu hogar.
                </p>

                <div className="space-y-3">
                    <button className="w-full bg-panas-red text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-red-600 transition-colors">
                        Consulta Médica
                    </button>

                    <button className="w-full bg-white text-panas-red py-3 px-4 rounded-lg font-semibold border-2 border-panas-red hover:bg-panas-red hover:text-white transition-colors">
                        Emergencias
                    </button>

                    <button className="w-full bg-white text-gray-900 py-3 px-4 rounded-lg font-semibold border-2 border-gray-300 hover:bg-gray-50 transition-colors">
                        Historial Médico
                    </button>
                </div>
            </div>
        </div>
    );
};

// =============================================================================
// PROFILE VIEW
// =============================================================================

interface ProfileViewProps {
    user: any;
    isAuthenticated: boolean;
    onLogin: (credentials: any) => Promise<void>;
    onBack: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({
    user,
    isAuthenticated,
    onLogin,
    onBack
}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await onLogin({ email, password });
        } catch (error) {
            console.error('Login error:', error);
        }
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex items-center mb-6">
                <button
                    onClick={onBack}
                    className="mr-4 text-gray-600 hover:text-gray-800"
                >
                    ← Atrás
                </button>
                <h1 className="text-xl font-bold text-gray-900">Perfil</h1>
            </div>

            {isAuthenticated && user ? (
                <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Mi Cuenta</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-gray-600">Nombre</label>
                            <p className="font-semibold text-gray-900">{user.full_name}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-600">Email</label>
                            <p className="font-semibold text-gray-900">{user.email}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-600">Rol</label>
                            <p className="font-semibold text-gray-900 capitalize">{user.role}</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Iniciar Sesión</h3>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">Contraseña</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-panas-blue text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors"
                        >
                            Iniciar Sesión
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default App;
