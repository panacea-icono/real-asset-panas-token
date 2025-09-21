import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { usePanasWallet } from '@panas/ui';
import { usePanasAI } from '@panas/ui';
import { usePanasAuth } from '@panas/ui';

export default function Home() {
    const { wallet, status, connect, disconnect } = usePanasWallet();
    const { generateText, generateImage, isLoading: aiLoading } = usePanasAI();
    const { user, login, register, isAuthenticated } = usePanasAuth();

    const [showLogin, setShowLogin] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiResponse, setAiResponse] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login({ email, password });
            setShowLogin(false);
        } catch (error) {
            console.error('Login error:', error);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await register({ email, password, username: email.split('@')[0], full_name: email.split('@')[0] });
            setShowLogin(false);
        } catch (error) {
            console.error('Register error:', error);
        }
    };

    const handleAIGenerate = async () => {
        try {
            const response = await generateText(aiPrompt);
            setAiResponse(response.response);
        } catch (error) {
            console.error('AI generation error:', error);
        }
    };

    return (
        <>
            <Head>
                <title>PANAS.app - Blockchain + IA + Estilo de vida</title>
                <meta name="description" content="PANAS.app - El ecosistema completo de Panacea Icono S.A. que combina blockchain, inteligencia artificial y estilo de vida." />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <main className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50">
                {/* Header */}
                <header className="bg-white shadow-sm">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center py-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-10 h-10 bg-panas-blue rounded-lg flex items-center justify-center">
                                        <span className="text-white font-bold text-xl">P</span>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <h1 className="text-2xl font-bold text-gray-900">PANAS.app</h1>
                                    <p className="text-sm text-gray-500">Desde Bolivia para el mundo</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4">
                                {!isAuthenticated ? (
                                    <button
                                        onClick={() => setShowLogin(true)}
                                        className="bg-panas-blue text-white px-6 py-2 rounded-lg hover:bg-panas-blue-600 transition-colors"
                                    >
                                        Iniciar Sesión
                                    </button>
                                ) : (
                                    <div className="flex items-center space-x-4">
                                        <span className="text-gray-700">Hola, {user?.username}</span>
                                        <button
                                            onClick={disconnect}
                                            className="text-gray-500 hover:text-gray-700"
                                        >
                                            Cerrar Sesión
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h2 className="text-5xl font-bold text-gray-900 mb-6">
                            El futuro de la{' '}
                            <span className="text-panas-blue">tecnología médica</span>
                        </h2>
                        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                            PANAS.app integra blockchain, inteligencia artificial y telemedicina
                            en un ecosistema unificado. Desde Bolivia para el mundo.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => connect()}
                                disabled={status === 'connecting'}
                                className="bg-panas-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-panas-blue-600 transition-colors disabled:opacity-50"
                            >
                                {status === 'connecting' ? 'Conectando...' : 'Conectar Wallet'}
                            </button>

                            <Link
                                href="/dashboard"
                                className="bg-white text-panas-blue px-8 py-4 rounded-lg text-lg font-semibold border-2 border-panas-blue hover:bg-panas-blue hover:text-white transition-colors"
                            >
                                Explorar Ecosistema
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">
                                Ecosistema PANACEA
                            </h3>
                            <p className="text-lg text-gray-600">
                                Tecnología avanzada al servicio de la humanidad
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <FeatureCard
                                icon="💰"
                                title="Panas Token"
                                description="Token nativo multi-chain para pagos y real estate"
                                color="blue"
                            />

                            <FeatureCard
                                icon="🏥"
                                title="Vaser Token"
                                description="Salud y educación médica tokenizada"
                                color="green"
                            />

                            <FeatureCard
                                icon="🎨"
                                title="Kuchiuyas NFT"
                                description="Arte y cultura boliviana tokenizada"
                                color="purple"
                            />

                            <FeatureCard
                                icon="🤖"
                                title="IA Creativa"
                                description="Generación de contenido con IA avanzada"
                                color="orange"
                            />
                        </div>
                    </div>
                </section>

                {/* AI Demo Section */}
                <section className="py-20 bg-gray-50">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">
                                Prueba nuestra IA
                            </h3>
                            <p className="text-lg text-gray-600">
                                Genera contenido creativo con inteligencia artificial
                            </p>
                        </div>

                        <div className="bg-white rounded-lg shadow-lg p-8">
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Escribe tu prompt:
                                </label>
                                <textarea
                                    value={aiPrompt}
                                    onChange={(e) => setAiPrompt(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-blue focus:border-transparent"
                                    rows={3}
                                    placeholder="Ej: Crea una imagen de un médico usando tecnología blockchain..."
                                />
                            </div>

                            <button
                                onClick={handleAIGenerate}
                                disabled={aiLoading || !aiPrompt.trim()}
                                className="w-full bg-panas-blue text-white py-3 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors disabled:opacity-50"
                            >
                                {aiLoading ? 'Generando...' : 'Generar con IA'}
                            </button>

                            {aiResponse && (
                                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                                    <h4 className="font-semibold text-gray-900 mb-2">Respuesta:</h4>
                                    <p className="text-gray-700">{aiResponse}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 bg-panas-blue">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h3 className="text-3xl font-bold text-white mb-4">
                            Únete a la revolución PANACEA
                        </h3>
                        <p className="text-xl text-panas-blue-100 mb-8">
                            Sé parte del futuro de la tecnología médica, blockchain e IA
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button className="bg-white text-panas-blue px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors">
                                Descargar App
                            </button>

                            <button className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-panas-blue transition-colors">
                                Ver Demo
                            </button>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 text-white py-12">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <div>
                                <h4 className="text-lg font-semibold mb-4">PANAS.app</h4>
                                <p className="text-gray-400">
                                    El ecosistema completo de Panacea Icono S.A.
                                </p>
                            </div>

                            <div>
                                <h4 className="text-lg font-semibold mb-4">Productos</h4>
                                <ul className="space-y-2 text-gray-400">
                                    <li><Link href="/wallet">Wallet</Link></li>
                                    <li><Link href="/ai">IA Creativa</Link></li>
                                    <li><Link href="/health">Salud</Link></li>
                                    <li><Link href="/education">Educación</Link></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="text-lg font-semibold mb-4">Empresa</h4>
                                <ul className="space-y-2 text-gray-400">
                                    <li><Link href="/about">Acerca de</Link></li>
                                    <li><Link href="/team">Equipo</Link></li>
                                    <li><Link href="/careers">Carreras</Link></li>
                                    <li><Link href="/contact">Contacto</Link></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="text-lg font-semibold mb-4">Soporte</h4>
                                <ul className="space-y-2 text-gray-400">
                                    <li><Link href="/help">Ayuda</Link></li>
                                    <li><Link href="/docs">Documentación</Link></li>
                                    <li><Link href="/status">Estado</Link></li>
                                    <li><Link href="/security">Seguridad</Link></li>
                                </ul>
                            </div>
                        </div>

                        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
                            <p>&copy; 2025 Panacea Icono S.A. Todos los derechos reservados.</p>
                            <p className="mt-2">Desde Bolivia para el mundo 🇧🇴</p>
                        </div>
                    </div>
                </footer>

                {/* Login Modal */}
                {showLogin && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">
                                Iniciar Sesión
                            </h3>

                            <form onSubmit={handleLogin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-blue focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Contraseña
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-blue focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div className="flex space-x-4">
                                    <button
                                        type="submit"
                                        className="flex-1 bg-panas-blue text-white py-3 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors"
                                    >
                                        Iniciar Sesión
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowLogin(false)}
                                        className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </>
    );
}

// =============================================================================
// FEATURE CARD COMPONENT
// =============================================================================

interface FeatureCardProps {
    icon: string;
    title: string;
    description: string;
    color: 'blue' | 'green' | 'purple' | 'orange';
}

function FeatureCard({ icon, title, description, color }: FeatureCardProps) {
    const colorClasses = {
        blue: 'bg-blue-100 text-blue-600',
        green: 'bg-green-100 text-green-600',
        purple: 'bg-purple-100 text-purple-600',
        orange: 'bg-orange-100 text-orange-600',
    };

    return (
        <div className="text-center">
            <div className={`w-16 h-16 ${colorClasses[color]} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <span className="text-2xl">{icon}</span>
            </div>
            <h4 className="text-xl font-semibold text-gray-900 mb-2">{title}</h4>
            <p className="text-gray-600">{description}</p>
        </div>
    );
}
