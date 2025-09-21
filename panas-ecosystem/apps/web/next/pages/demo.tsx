import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Gallery from '../components/Gallery';

export default function DemoPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [activeDemo, setActiveDemo] = useState<string | null>(null);
    const [demoData, setDemoData] = useState<any>(null);

    useEffect(() => {
        // Simular carga de datos del demo
        const timer = setTimeout(() => {
            setIsLoading(false);
            setDemoData({
                stats: {
                    totalUsers: 1250,
                    totalTransactions: 15680,
                    totalValue: 1250000,
                    activeWallets: 890
                },
                features: [
                    {
                        id: 'wallet',
                        title: 'Wallet Multi-Blockchain',
                        description: 'Gestiona tus tokens en Algorand, TON y Solana',
                        status: 'active',
                        users: 890
                    },
                    {
                        id: 'ai',
                        title: 'IA Creativa',
                        description: 'Genera contenido con GPT-4 y Stable Diffusion',
                        status: 'active',
                        users: 650
                    },
                    {
                        id: 'health',
                        title: 'Telemedicina',
                        description: 'Consultas médicas con IA asistida',
                        status: 'beta',
                        users: 320
                    },
                    {
                        id: 'education',
                        title: 'Educación Tokenizada',
                        description: 'Contenido educativo con certificaciones NFT',
                        status: 'development',
                        users: 180
                    }
                ]
            });
        }, 2000);

        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 bg-panas-blue rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                        <span className="text-white text-2xl">P</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Cargando Demo...</h2>
                    <p className="text-gray-600">Preparando la experiencia interactiva</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Demo Interactivo - PANAS.app | Ecosistema Panacea Icono</title>
                <meta name="description" content="Prueba el ecosistema PANACEA en tiempo real. Explora las funcionalidades de blockchain, IA y telemedicina en una experiencia interactiva completa." />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <main className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50">
                {/* Header */}
                <header className="bg-white shadow-sm">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center py-6">
                            <Link href="/" className="flex items-center">
                                <div className="w-10 h-10 bg-panas-blue rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">P</span>
                                </div>
                                <div className="ml-4">
                                    <h1 className="text-2xl font-bold text-gray-900">PANAS.app</h1>
                                    <p className="text-sm text-gray-500">Demo Interactivo</p>
                                </div>
                            </Link>

                            <nav className="flex items-center space-x-6">
                                <Link href="/" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Inicio
                                </Link>
                                <Link href="/gallery" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Galería
                                </Link>
                                <Link href="/demo" className="text-panas-blue font-semibold">
                                    Demo
                                </Link>
                                <Link href="/docs" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Documentación
                                </Link>
                            </nav>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-5xl font-bold text-gray-900 mb-6">
                                Demo Interactivo del{' '}
                                <span className="text-panas-blue">Ecosistema PANACEA</span>
                            </h2>
                            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                                Explora las funcionalidades en tiempo real. Prueba la wallet, genera contenido con IA,
                                y experimenta con la telemedicina en una experiencia completamente funcional.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <button
                                    onClick={() => setActiveDemo('wallet')}
                                    className="bg-panas-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-panas-blue-600 transition-colors"
                                >
                                    Probar Wallet
                                </button>

                                <button
                                    onClick={() => setActiveDemo('ai')}
                                    className="bg-panas-green text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-panas-green-600 transition-colors"
                                >
                                    Generar con IA
                                </button>

                                <button
                                    onClick={() => setActiveDemo('health')}
                                    className="bg-panas-red text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-panas-red-600 transition-colors"
                                >
                                    Consulta Médica
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">
                                Estadísticas en Tiempo Real
                            </h3>
                            <p className="text-lg text-gray-600">
                                Datos actuales del ecosistema PANACEA
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-blue mb-2">
                                    {demoData?.stats.totalUsers.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Usuarios Activos</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-green mb-2">
                                    {demoData?.stats.totalTransactions.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Transacciones</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-orange mb-2">
                                    ${demoData?.stats.totalValue.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Valor Total</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-purple mb-2">
                                    {demoData?.stats.activeWallets.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Wallets Activas</div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Features Demo Section */}
                <section className="py-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">
                                Funcionalidades Disponibles
                            </h3>
                            <p className="text-lg text-gray-600">
                                Prueba cada característica del ecosistema
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {demoData?.features.map((feature: any, index: number) => (
                                <motion.div
                                    key={feature.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: index * 0.1 }}
                                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                                    onClick={() => setActiveDemo(feature.id)}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="text-lg font-semibold text-gray-900">
                                            {feature.title}
                                        </h4>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${feature.status === 'active' ? 'bg-green-100 text-green-800' :
                                                feature.status === 'beta' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {feature.status}
                                        </span>
                                    </div>

                                    <p className="text-gray-600 mb-4">
                                        {feature.description}
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">
                                            {feature.users} usuarios
                                        </span>
                                        <button className="text-panas-blue hover:text-panas-blue-600 font-semibold">
                                            Probar →
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Interactive Demo Modal */}
                <AnimatePresence>
                    {activeDemo && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                            onClick={() => setActiveDemo(null)}
                        >
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {activeDemo === 'wallet' && <WalletDemo onClose={() => setActiveDemo(null)} />}
                                {activeDemo === 'ai' && <AIDemo onClose={() => setActiveDemo(null)} />}
                                {activeDemo === 'health' && <HealthDemo onClose={() => setActiveDemo(null)} />}
                                {activeDemo === 'education' && <EducationDemo onClose={() => setActiveDemo(null)} />}
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Gallery Section */}
                <section className="py-20 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">
                                Galería Visual
                            </h3>
                            <p className="text-lg text-gray-600">
                                Explora las interfaces y funcionalidades del ecosistema
                            </p>
                        </div>

                        <Gallery />
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 bg-panas-blue">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <h3 className="text-3xl font-bold text-white mb-4">
                                ¿Listo para ser parte del futuro?
                            </h3>
                            <p className="text-xl text-panas-blue-100 mb-8">
                                Únete al ecosistema PANACEA y experimenta la revolución tecnológica
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href="/#get-started"
                                    className="bg-white text-panas-blue px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors"
                                >
                                    Comenzar Ahora
                                </Link>

                                <Link
                                    href="/contact"
                                    className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-panas-blue transition-colors"
                                >
                                    Contactar Equipo
                                </Link>
                            </div>
                        </motion.div>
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
                                    <li><Link href="/#wallet">Wallet</Link></li>
                                    <li><Link href="/#ai">IA Creativa</Link></li>
                                    <li><Link href="/#health">Salud</Link></li>
                                    <li><Link href="/#education">Educación</Link></li>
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
            </main>
        </>
    );
}

// =============================================================================
// DEMO COMPONENTS
// =============================================================================

interface DemoProps {
    onClose: () => void;
}

const WalletDemo: React.FC<DemoProps> = ({ onClose }) => {
    const [balance, setBalance] = useState({
        panas: 100.0,
        vaser: 50.0,
        algo: 25.0,
        total_usd: 1000.0
    });

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Demo Wallet</h2>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Balance de Tokens</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-panas-blue">{balance.panas}</div>
                            <div className="text-sm text-gray-600">PANAS</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-panas-green">{balance.vaser}</div>
                            <div className="text-sm text-gray-600">VASER</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-panas-orange">{balance.algo}</div>
                            <div className="text-sm text-gray-600">ALGO</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-panas-purple">${balance.total_usd}</div>
                            <div className="text-sm text-gray-600">Total USD</div>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <button className="w-full bg-panas-blue text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors">
                        Enviar Tokens
                    </button>
                    <button className="w-full bg-panas-green text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-green-600 transition-colors">
                        Recibir Tokens
                    </button>
                    <button className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors">
                        Ver Transacciones
                    </button>
                </div>
            </div>
        </div>
    );
};

const AIDemo: React.FC<DemoProps> = ({ onClose }) => {
    const [prompt, setPrompt] = useState('');
    const [response, setResponse] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = async () => {
        setIsGenerating(true);
        // Simular generación
        setTimeout(() => {
            setResponse(`Respuesta generada para: "${prompt}"\n\nEste es un ejemplo de cómo la IA de PANAS.app puede generar contenido creativo y útil.`);
            setIsGenerating(false);
        }, 2000);
    };

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Demo IA Creativa</h2>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Escribe tu prompt:
                    </label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-blue focus:border-transparent"
                        rows={3}
                        placeholder="Ej: Escribe un poema sobre la tecnología blockchain..."
                    />
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="w-full bg-panas-blue text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-blue-600 transition-colors disabled:opacity-50"
                >
                    {isGenerating ? 'Generando...' : 'Generar con IA'}
                </button>

                {response && (
                    <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Respuesta:</h4>
                        <p className="text-gray-700 whitespace-pre-wrap">{response}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const HealthDemo: React.FC<DemoProps> = ({ onClose }) => {
    const [symptoms, setSymptoms] = useState<string[]>([]);
    const [newSymptom, setNewSymptom] = useState('');

    const addSymptom = () => {
        if (newSymptom.trim() && !symptoms.includes(newSymptom.trim())) {
            setSymptoms([...symptoms, newSymptom.trim()]);
            setNewSymptom('');
        }
    };

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Demo Telemedicina</h2>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Síntomas:
                    </label>
                    <div className="flex space-x-2 mb-2">
                        <input
                            type="text"
                            value={newSymptom}
                            onChange={(e) => setNewSymptom(e.target.value)}
                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-red focus:border-transparent"
                            placeholder="Agregar síntoma..."
                            onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
                        />
                        <button
                            onClick={addSymptom}
                            className="bg-panas-red text-white px-4 py-2 rounded-lg hover:bg-panas-red-600 transition-colors"
                        >
                            Agregar
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {symptoms.map((symptom, index) => (
                            <span
                                key={index}
                                className="bg-panas-red-100 text-panas-red-800 px-3 py-1 rounded-full text-sm"
                            >
                                {symptom}
                                <button
                                    onClick={() => setSymptoms(symptoms.filter((_, i) => i !== index))}
                                    className="ml-2 text-panas-red-600 hover:text-panas-red-800"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                <button className="w-full bg-panas-red text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-red-600 transition-colors">
                    Consultar con IA Médica
                </button>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800 text-sm">
                        <strong>Nota:</strong> Este es un demo. Para consultas médicas reales,
                        contacta con un profesional de la salud.
                    </p>
                </div>
            </div>
        </div>
    );
};

const EducationDemo: React.FC<DemoProps> = ({ onClose }) => {
    const [selectedTopic, setSelectedTopic] = useState('blockchain');
    const [selectedLevel, setSelectedLevel] = useState('beginner');

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Demo Educación</h2>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tema:
                    </label>
                    <select
                        value={selectedTopic}
                        onChange={(e) => setSelectedTopic(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-purple focus:border-transparent"
                    >
                        <option value="blockchain">Blockchain</option>
                        <option value="ai">Inteligencia Artificial</option>
                        <option value="crypto">Criptomonedas</option>
                        <option value="defi">DeFi</option>
                        <option value="nft">NFTs</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nivel:
                    </label>
                    <select
                        value={selectedLevel}
                        onChange={(e) => setSelectedLevel(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-purple focus:border-transparent"
                    >
                        <option value="beginner">Principiante</option>
                        <option value="intermediate">Intermedio</option>
                        <option value="advanced">Avanzado</option>
                    </select>
                </div>

                <button className="w-full bg-panas-purple text-white py-3 px-4 rounded-lg font-semibold hover:bg-panas-purple-600 transition-colors">
                    Generar Contenido Educativo
                </button>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800 text-sm">
                        <strong>Próximamente:</strong> Contenido educativo tokenizado con certificaciones NFT
                        y sistema de recompensas por aprendizaje.
                    </p>
                </div>
            </div>
        </div>
    );
};
