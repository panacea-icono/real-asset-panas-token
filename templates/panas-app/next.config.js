/** @type {import('next').NextConfig} */
const nextConfig = {
    // Configuración base de Next.js
    reactStrictMode: true,
    swcMinify: true,
    poweredByHeader: false,
    generateEtags: false,

    // Configuración de compilación
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production',
    },

    // Configuración de imágenes
    images: {
        domains: [
            'localhost',
            'panacea-icono.com',
            'api.panacea-icono.com',
            'cdn.panacea-icono.com',
            'ipfs.io',
            'gateway.pinata.cloud',
        ],
        formats: ['image/webp', 'image/avif'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    },

    // Configuración de headers de seguridad
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin',
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(), geolocation=()',
                    },
                ],
            },
            {
                source: '/api/(.*)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'no-store, max-age=0',
                    },
                ],
            },
        ];
    },

    // Configuración de redirecciones
    async redirects() {
        return [
            {
                source: '/home',
                destination: '/',
                permanent: true,
            },
            {
                source: '/dashboard',
                destination: '/app/dashboard',
                permanent: true,
            },
        ];
    },

    // Configuración de rewrites para API
    async rewrites() {
        return [
            {
                source: '/api/health',
                destination: '/api/health/check',
            },
            {
                source: '/api/blockchain/:path*',
                destination: '/api/blockchain/:path*',
            },
        ];
    },

    // Configuración de variables de entorno
    env: {
        CUSTOM_KEY: process.env.CUSTOM_KEY,
        NEXT_PUBLIC_APP_NAME: 'PANAS APP',
        NEXT_PUBLIC_APP_VERSION: process.env.npm_package_version,
        NEXT_PUBLIC_ALGORAND_NETWORK: process.env.ALGORAND_NETWORK || 'testnet',
        NEXT_PUBLIC_ALGORAND_API_URL: process.env.ALGORAND_API_URL,
        NEXT_PUBLIC_ALGORAND_INDEXER_URL: process.env.ALGORAND_INDEXER_URL,
        NEXT_PUBLIC_PANAS_TOKEN_ID: process.env.PANAS_TOKEN_ID,
        NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: process.env.WALLETCONNECT_PROJECT_ID,
        NEXT_PUBLIC_IPFS_GATEWAY: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
    },

    // Configuración de webpack
    webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
        // Configuración para Algorand SDK
        config.resolve.fallback = {
            ...config.resolve.fallback,
            fs: false,
            net: false,
            tls: false,
            crypto: false,
        };

        // Configuración para archivos de blockchain
        config.module.rules.push({
            test: /\.(wasm|asm\.js)$/,
            type: 'asset/resource',
        });

        // Configuración para optimización de bundle
        if (!dev && !isServer) {
            config.optimization.splitChunks.cacheGroups = {
                ...config.optimization.splitChunks.cacheGroups,
                blockchain: {
                    name: 'blockchain',
                    test: /[\\/]node_modules[\\/](algosdk|@algorandfoundation|web3|ethers)[\\/]/,
                    chunks: 'all',
                    priority: 20,
                },
                ui: {
                    name: 'ui',
                    test: /[\\/]node_modules[\\/](@radix-ui|framer-motion|lucide-react)[\\/]/,
                    chunks: 'all',
                    priority: 15,
                },
            };
        }

        return config;
    },

    // Configuración de experimental features
    experimental: {
        serverComponentsExternalPackages: ['algosdk', '@algorandfoundation/algokit-utils'],
        optimizeCss: true,
        scrollRestoration: true,
    },

    // Configuración de output
    output: 'standalone',

    // Configuración de trailing slash
    trailingSlash: false,

    // Configuración de base path (si se despliega en subdirectorio)
    // basePath: '/panas-app',

    // Configuración de asset prefix (para CDN)
    // assetPrefix: 'https://cdn.panacea-icono.com/panas-app',

    // Configuración de i18n (internacionalización)
    i18n: {
        locales: ['es', 'en', 'pt'],
        defaultLocale: 'es',
        localeDetection: true,
    },

    // Configuración de PWA
    pwa: {
        dest: 'public',
        register: true,
        skipWaiting: true,
        disable: process.env.NODE_ENV === 'development',
        buildExcludes: [/middleware-manifest\.json$/],
        publicExcludes: ['!robots.txt', '!sitemap.xml'],
    },
};

module.exports = nextConfig;
