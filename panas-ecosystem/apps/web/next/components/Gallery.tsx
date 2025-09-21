import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

// =============================================================================
// GALLERY COMPONENT
// =============================================================================

interface GalleryItem {
    id: string;
    title: string;
    description: string;
    image: string;
    category: 'ecosystem' | 'features' | 'technology' | 'ui' | 'blockchain' | 'ai';
    tags: string[];
    featured?: boolean;
}

interface GalleryProps {
    items?: GalleryItem[];
    showCategories?: boolean;
    showSearch?: boolean;
    showFilters?: boolean;
}

const Gallery: React.FC<GalleryProps> = ({
    items = defaultGalleryItems,
    showCategories = true,
    showSearch = true,
    showFilters = true
}) => {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
    const [filteredItems, setFilteredItems] = useState<GalleryItem[]>(items);

    // Filter items based on category and search
    useEffect(() => {
        let filtered = items;

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(item => item.category === selectedCategory);
        }

        if (searchTerm) {
            filtered = filtered.filter(item =>
                item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        setFilteredItems(filtered);
    }, [selectedCategory, searchTerm, items]);

    const categories = [
        { id: 'all', name: 'Todos', count: items.length },
        { id: 'ecosystem', name: 'Ecosistema', count: items.filter(item => item.category === 'ecosystem').length },
        { id: 'features', name: 'Características', count: items.filter(item => item.category === 'features').length },
        { id: 'technology', name: 'Tecnología', count: items.filter(item => item.category === 'technology').length },
        { id: 'ui', name: 'Interfaz', count: items.filter(item => item.category === 'ui').length },
        { id: 'blockchain', name: 'Blockchain', count: items.filter(item => item.category === 'blockchain').length },
        { id: 'ai', name: 'IA', count: items.filter(item => item.category === 'ai').length }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Header */}
            <div className="text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                    Galería del Ecosistema PANACEA
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Explora las características, tecnologías y funcionalidades que hacen de PANAS.app
                    la plataforma más avanzada de blockchain, IA y telemedicina.
                </p>
            </div>

            {/* Search and Filters */}
            {(showSearch || showFilters) && (
                <div className="mb-8 space-y-4">
                    {/* Search */}
                    {showSearch && (
                        <div className="max-w-md mx-auto">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Buscar en la galería..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full px-4 py-3 pl-10 pr-4 text-gray-700 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-panas-blue focus:border-transparent"
                                />
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Category Filters */}
                    {showFilters && (
                        <div className="flex flex-wrap justify-center gap-2">
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === category.id
                                            ? 'bg-panas-blue text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {category.name} ({category.count})
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence>
                    {filteredItems.map((item) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.3 }}
                            className={`bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer ${item.featured ? 'ring-2 ring-panas-blue' : ''
                                }`}
                            onClick={() => setSelectedItem(item)}
                        >
                            {/* Image */}
                            <div className="relative h-48 bg-gradient-to-br from-panas-blue-50 to-panas-green-50">
                                <Image
                                    src={item.image}
                                    alt={item.title}
                                    fill
                                    className="object-cover"
                                />
                                {item.featured && (
                                    <div className="absolute top-2 right-2">
                                        <span className="bg-panas-blue text-white px-2 py-1 rounded-full text-xs font-semibold">
                                            Destacado
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {item.title}
                                </h3>
                                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                    {item.description}
                                </p>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-1">
                                    {item.tags.slice(0, 3).map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                    {item.tags.length > 3 && (
                                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                            +{item.tags.length - 3}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Empty State */}
            {filteredItems.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No se encontraron elementos
                    </h3>
                    <p className="text-gray-600">
                        Intenta ajustar los filtros o términos de búsqueda
                    </p>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {selectedItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                        onClick={() => setSelectedItem(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="relative h-64 bg-gradient-to-br from-panas-blue-50 to-panas-green-50">
                                <Image
                                    src={selectedItem.image}
                                    alt={selectedItem.title}
                                    fill
                                    className="object-cover"
                                />
                                <button
                                    onClick={() => setSelectedItem(null)}
                                    className="absolute top-4 right-4 w-8 h-8 bg-white bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-colors"
                                >
                                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="p-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                    {selectedItem.title}
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    {selectedItem.description}
                                </p>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {selectedItem.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="px-3 py-1 bg-panas-blue-100 text-panas-blue-800 text-sm rounded-full"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Category */}
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm text-gray-500">Categoría:</span>
                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                                        {categories.find(cat => cat.id === selectedItem.category)?.name}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// =============================================================================
// DEFAULT GALLERY ITEMS
// =============================================================================

const defaultGalleryItems: GalleryItem[] = [
    {
        id: 'ecosystem-overview',
        title: 'Ecosistema PANACEA Completo',
        description: 'Vista general del ecosistema integrado que combina blockchain, IA y telemedicina en una plataforma unificada.',
        image: '/images/gallery/ecosystem-overview.jpg',
        category: 'ecosystem',
        tags: ['ecosistema', 'blockchain', 'ia', 'telemedicina', 'panacea'],
        featured: true
    },
    {
        id: 'ios-app-home',
        title: 'App iOS - Pantalla Principal',
        description: 'Interfaz principal de la aplicación iOS con navegación por tabs y acceso a todas las funcionalidades.',
        image: '/images/gallery/ios-app-home.jpg',
        category: 'ui',
        tags: ['ios', 'swiftui', 'navegacion', 'home', 'mobile']
    },
    {
        id: 'wallet-connection',
        title: 'Conexión de Wallet',
        description: 'Sistema de conexión de wallet multi-blockchain con soporte para Algorand, TON y Solana.',
        image: '/images/gallery/wallet-connection.jpg',
        category: 'blockchain',
        tags: ['wallet', 'blockchain', 'algorand', 'ton', 'solana', 'conexion']
    },
    {
        id: 'ai-text-generation',
        title: 'Generación de Texto con IA',
        description: 'Interfaz para generar contenido de texto usando modelos de IA avanzados como GPT-4.',
        image: '/images/gallery/ai-text-generation.jpg',
        category: 'ai',
        tags: ['ia', 'gpt-4', 'texto', 'generacion', 'openai']
    },
    {
        id: 'ai-image-generation',
        title: 'Generación de Imágenes con IA',
        description: 'Creación de imágenes usando Stable Diffusion y otros modelos de IA generativa.',
        image: '/images/gallery/ai-image-generation.jpg',
        category: 'ai',
        tags: ['ia', 'imagenes', 'stable-diffusion', 'dall-e', 'generacion']
    },
    {
        id: 'telemedicine-consultation',
        title: 'Consulta de Telemedicina',
        description: 'Sistema de consultas médicas remotas con integración de IA para diagnóstico asistido.',
        image: '/images/gallery/telemedicine-consultation.jpg',
        category: 'features',
        tags: ['telemedicina', 'consulta', 'medicina', 'diagnostico', 'ia']
    },
    {
        id: 'token-balance',
        title: 'Balance de Tokens',
        description: 'Visualización del balance de tokens PANAS, VASER y Kuchiuyas NFT en múltiples blockchains.',
        image: '/images/gallery/token-balance.jpg',
        category: 'blockchain',
        tags: ['tokens', 'balance', 'panas', 'vaser', 'kuchiuyas', 'nft']
    },
    {
        id: 'transaction-history',
        title: 'Historial de Transacciones',
        description: 'Registro completo de transacciones blockchain con detalles de cada operación.',
        image: '/images/gallery/transaction-history.jpg',
        category: 'blockchain',
        tags: ['transacciones', 'historial', 'blockchain', 'registro']
    },
    {
        id: 'web-dashboard',
        title: 'Dashboard Web',
        description: 'Panel de control web con métricas, estadísticas y gestión del ecosistema.',
        image: '/images/gallery/web-dashboard.jpg',
        category: 'ui',
        tags: ['web', 'dashboard', 'panel', 'control', 'metricas']
    },
    {
        id: 'telegram-miniapp',
        title: 'Telegram Mini App',
        description: 'Aplicación integrada en Telegram para acceso rápido a las funcionalidades de PANAS.',
        image: '/images/gallery/telegram-miniapp.jpg',
        category: 'ui',
        tags: ['telegram', 'miniapp', 'integracion', 'movil']
    },
    {
        id: 'api-documentation',
        title: 'Documentación de API',
        description: 'Documentación completa de la API REST con ejemplos y endpoints detallados.',
        image: '/images/gallery/api-documentation.jpg',
        category: 'technology',
        tags: ['api', 'documentacion', 'rest', 'endpoints', 'fastapi']
    },
    {
        id: 'blockchain-integration',
        title: 'Integración Blockchain',
        description: 'Arquitectura de integración con múltiples blockchains y protocolos.',
        image: '/images/gallery/blockchain-integration.jpg',
        category: 'technology',
        tags: ['blockchain', 'integracion', 'protocolos', 'arquitectura']
    },
    {
        id: 'ai-models',
        title: 'Modelos de IA',
        description: 'Colección de modelos de IA disponibles para diferentes tareas y casos de uso.',
        image: '/images/gallery/ai-models.jpg',
        category: 'ai',
        tags: ['ia', 'modelos', 'gpt', 'stable-diffusion', 'huggingface']
    },
    {
        id: 'mobile-responsive',
        title: 'Diseño Responsivo',
        description: 'Interfaz adaptativa que funciona perfectamente en todos los dispositivos.',
        image: '/images/gallery/mobile-responsive.jpg',
        category: 'ui',
        tags: ['responsivo', 'mobile', 'adaptativo', 'dispositivos']
    },
    {
        id: 'security-features',
        title: 'Características de Seguridad',
        description: 'Implementación de medidas de seguridad avanzadas para proteger datos y transacciones.',
        image: '/images/gallery/security-features.jpg',
        category: 'features',
        tags: ['seguridad', 'proteccion', 'datos', 'transacciones', 'encriptacion']
    },
    {
        id: 'educational-content',
        title: 'Contenido Educativo',
        description: 'Sistema de aprendizaje con contenido educativo tokenizado y certificaciones.',
        image: '/images/gallery/educational-content.jpg',
        category: 'features',
        tags: ['educacion', 'aprendizaje', 'contenido', 'certificaciones', 'tokens']
    },
    {
        id: 'deployment-architecture',
        title: 'Arquitectura de Despliegue',
        description: 'Infraestructura de despliegue con Docker, Kubernetes y CI/CD automatizado.',
        image: '/images/gallery/deployment-architecture.jpg',
        category: 'technology',
        tags: ['despliegue', 'docker', 'kubernetes', 'cicd', 'infraestructura']
    },
    {
        id: 'testing-framework',
        title: 'Framework de Testing',
        description: 'Sistema completo de testing con unit tests, integration tests y E2E tests.',
        image: '/images/gallery/testing-framework.jpg',
        category: 'technology',
        tags: ['testing', 'tests', 'calidad', 'automatizacion', 'cobertura']
    },
    {
        id: 'monitoring-dashboard',
        title: 'Dashboard de Monitoreo',
        description: 'Panel de monitoreo en tiempo real con métricas de performance y salud del sistema.',
        image: '/images/gallery/monitoring-dashboard.jpg',
        category: 'technology',
        tags: ['monitoreo', 'metricas', 'performance', 'salud', 'tiempo-real']
    },
    {
        id: 'user-onboarding',
        title: 'Proceso de Onboarding',
        description: 'Experiencia de usuario optimizada para el registro y configuración inicial.',
        image: '/images/gallery/user-onboarding.jpg',
        category: 'ui',
        tags: ['onboarding', 'usuario', 'registro', 'configuracion', 'experiencia']
    }
];

export default Gallery;
