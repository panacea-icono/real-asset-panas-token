import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Gallery from '../components/Gallery';
import { motion } from 'framer-motion';

export default function GalleryPage() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simular carga de datos
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-panas-blue-50 to-panas-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 bg-panas-blue rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                        <span className="text-white text-2xl">P</span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Cargando Galería...</h2>
                    <p className="text-gray-600">Preparando la experiencia visual</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Galería - PANAS.app | Ecosistema Panacea Icono</title>
                <meta name="description" content="Explora la galería completa del ecosistema PANACEA. Descubre las características, tecnologías y funcionalidades que hacen de PANAS.app la plataforma más avanzada." />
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
                                    <p className="text-sm text-gray-500">Galería del Ecosistema</p>
                                </div>
                            </Link>

                            <nav className="flex items-center space-x-6">
                                <Link href="/" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Inicio
                                </Link>
                                <Link href="/gallery" className="text-panas-blue font-semibold">
                                    Galería
                                </Link>
                                <Link href="/docs" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Documentación
                                </Link>
                                <Link href="/contact" className="text-gray-700 hover:text-panas-blue transition-colors">
                                    Contacto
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
                                Galería del{' '}
                                <span className="text-panas-blue">Ecosistema PANACEA</span>
                            </h2>
                            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                                Explora las características, tecnologías y funcionalidades que hacen de PANAS.app
                                la plataforma más avanzada de blockchain, inteligencia artificial y telemedicina.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href="/#features"
                                    className="bg-panas-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-panas-blue-600 transition-colors"
                                >
                                    Ver Características
                                </Link>

                                <Link
                                    href="/#demo"
                                    className="bg-white text-panas-blue px-8 py-4 rounded-lg text-lg font-semibold border-2 border-panas-blue hover:bg-panas-blue hover:text-white transition-colors"
                                >
                                    Probar Demo
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-blue mb-2">20+</div>
                                <div className="text-gray-600">Elementos en Galería</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-green mb-2">6</div>
                                <div className="text-gray-600">Categorías</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-orange mb-2">4</div>
                                <div className="text-gray-600">Plataformas</div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-bold text-panas-purple mb-2">100%</div>
                                <div className="text-gray-600">Funcional</div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Gallery Component */}
                <section className="py-16">
                    <Gallery />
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
                                ¿Listo para explorar el futuro?
                            </h3>
                            <p className="text-xl text-panas-blue-100 mb-8">
                                Únete al ecosistema PANACEA y sé parte de la revolución tecnológica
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
