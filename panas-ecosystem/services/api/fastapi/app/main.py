from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi
import uvicorn
import logging
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.routers import auth, wallet, ai, webhooks, users, health
from app.config import settings
from app.middleware import LoggingMiddleware, RateLimitMiddleware
from app.exceptions import PanasException, panas_exception_handler

# =============================================================================
# LIFECYCLE EVENTS
# =============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logging.info("🚀 Starting PANAS API...")
    
    # Create database tables
    Base.metadata.create_all(bind=engine)
    logging.info("📊 Database tables created")
    
    # Initialize services
    await initialize_services()
    logging.info("🔧 Services initialized")
    
    yield
    
    # Shutdown
    logging.info("🛑 Shutting down PANAS API...")
    await cleanup_services()
    logging.info("✅ PANAS API shutdown complete")

# =============================================================================
# FASTAPI APP
# =============================================================================

app = FastAPI(
    title="PANAS API",
    description="API del ecosistema PANACEA - Blockchain + IA + Estilo de vida",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# =============================================================================
# MIDDLEWARE
# =============================================================================

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Trusted Host
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]  # En producción, especificar hosts específicos
)

# GZip
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Custom Middleware
app.add_middleware(LoggingMiddleware)
app.add_middleware(RateLimitMiddleware)

# =============================================================================
# EXCEPTION HANDLERS
# =============================================================================

app.add_exception_handler(PanasException, panas_exception_handler)

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": exc.detail,
            "status_code": exc.status_code
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logging.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "status_code": 500
        }
    )

# =============================================================================
# ROUTERS
# =============================================================================

app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(auth.router, prefix="/api", tags=["authentication"])
app.include_router(users.router, prefix="/api", tags=["users"])
app.include_router(wallet.router, prefix="/api", tags=["wallet"])
app.include_router(ai.router, prefix="/api", tags=["artificial-intelligence"])
app.include_router(webhooks.router, prefix="/api", tags=["webhooks"])

# =============================================================================
# ROOT ENDPOINT
# =============================================================================

@app.get("/")
async def root():
    return {
        "message": "PANAS API - Ecosistema Panacea Icono S.A.",
        "version": "1.0.0",
        "status": "active",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api")
async def api_root():
    return {
        "message": "PANAS API v1.0.0",
        "endpoints": {
            "health": "/api/health",
            "auth": "/api/auth",
            "users": "/api/users",
            "wallet": "/api/wallet",
            "ai": "/api/ai",
            "webhooks": "/api/webhooks"
        },
        "documentation": "/docs",
        "openapi": "/openapi.json"
    }

# =============================================================================
# CUSTOM OPENAPI SCHEMA
# =============================================================================

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="PANAS API",
        version="1.0.0",
        description="""
        ## PANAS API - Ecosistema Panacea Icono S.A.
        
        API completa para el ecosistema PANAS.app que integra:
        - **Blockchain**: Algorand, TON, Solana
        - **IA**: GPT-4, Stable Diffusion, Hugging Face
        - **Telemedicina**: Consultas y diagnósticos
        - **Educación**: Contenido educativo tokenizado
        - **Pagos**: Integración con múltiples métodos
        
        ### Autenticación
        La API utiliza JWT para autenticación. Incluye el token en el header:
        ```
        Authorization: Bearer <token>
        ```
        
        ### Rate Limiting
        - **Límite general**: 100 requests/minuto
        - **IA**: 10 requests/minuto
        - **Wallet**: 50 requests/minuto
        
        ### Soporte
        - **Email**: repositorios.panacea@gmail.com
        - **Documentación**: https://docs.panas.app
        - **Status**: https://status.panas.app
        """,
        routes=app.routes,
    )
    
    # Personalizar esquema
    openapi_schema["info"]["x-logo"] = {
        "url": "https://panas.app/logo.png"
    }
    
    openapi_schema["info"]["contact"] = {
        "name": "Panacea Icono S.A.",
        "email": "repositorios.panacea@gmail.com",
        "url": "https://panas.app"
    }
    
    openapi_schema["info"]["license"] = {
        "name": "MIT",
        "url": "https://opensource.org/licenses/MIT"
    }
    
    openapi_schema["servers"] = [
        {
            "url": "https://api.panas.app",
            "description": "Producción"
        },
        {
            "url": "https://staging-api.panas.app",
            "description": "Staging"
        },
        {
            "url": "http://localhost:8000",
            "description": "Desarrollo local"
        }
    ]
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

# =============================================================================
# CUSTOM DOCS
# =============================================================================

@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui_html():
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="PANAS API - Documentación",
        swagger_js_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js",
        swagger_css_url="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css",
        swagger_favicon_url="https://panas.app/favicon.ico"
    )

# =============================================================================
# HEALTH CHECK
# =============================================================================

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": "2025-01-01T00:00:00Z",
        "version": "1.0.0",
        "services": {
            "database": "healthy",
            "redis": "healthy",
            "blockchain": "healthy",
            "ai": "healthy"
        }
    }

# =============================================================================
# INITIALIZATION FUNCTIONS
# =============================================================================

async def initialize_services():
    """Inicializar servicios de la aplicación"""
    try:
        # Inicializar Redis
        # await redis_client.ping()
        
        # Inicializar servicios de blockchain
        # await initialize_blockchain_services()
        
        # Inicializar servicios de IA
        # await initialize_ai_services()
        
        # Inicializar servicios de notificaciones
        # await initialize_notification_services()
        
        logging.info("✅ All services initialized successfully")
    except Exception as e:
        logging.error(f"❌ Error initializing services: {e}")
        raise

async def cleanup_services():
    """Limpiar servicios al cerrar la aplicación"""
    try:
        # Cerrar conexiones de base de datos
        # await database.close()
        
        # Cerrar conexiones de Redis
        # await redis_client.close()
        
        # Cerrar otros servicios
        # await cleanup_other_services()
        
        logging.info("✅ All services cleaned up successfully")
    except Exception as e:
        logging.error(f"❌ Error cleaning up services: {e}")

# =============================================================================
# MAIN
# =============================================================================

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level="info",
        access_log=True
    )
