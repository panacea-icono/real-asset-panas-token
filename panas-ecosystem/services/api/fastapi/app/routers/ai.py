from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import openai
import requests
import json

from app.database import get_db
from app.models import User, AIRequest, AIResponse
from app.schemas import AIRequestSchema, AIResponseSchema, AICreativeRequestSchema
from app.routers.auth import get_current_user_from_token
from app.config import settings

router = APIRouter(prefix="/ai", tags=["artificial-intelligence"])

@router.post("/generate-text", response_model=AIResponseSchema)
async def generate_text(
    request: AIRequestSchema,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Generar texto con IA"""
    try:
        # Configurar OpenAI
        openai.api_key = settings.OPENAI_API_KEY
        
        # Generar texto
        response = await openai.ChatCompletion.acreate(
            model=request.model,
            messages=[
                {"role": "system", "content": "Eres un asistente de IA especializado en medicina, blockchain y tecnología."},
                {"role": "user", "content": request.prompt}
            ],
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        generated_text = response.choices[0].message.content
        
        # Guardar en base de datos
        db_request = AIRequest(
            user_id=current_user.id,
            prompt=request.prompt,
            model=request.model,
            response=generated_text,
            request_type="text_generation"
        )
        db.add(db_request)
        db.commit()
        
        return {
            "id": db_request.id,
            "prompt": request.prompt,
            "response": generated_text,
            "model": request.model,
            "tokens_used": response.usage.total_tokens,
            "created_at": db_request.created_at
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al generar texto: {str(e)}"
        )

@router.post("/generate-image")
async def generate_image(
    request: AICreativeRequestSchema,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Generar imagen con IA"""
    try:
        # Generar imagen con Stable Diffusion
        response = await generate_stable_diffusion_image(
            prompt=request.prompt,
            style=request.style,
            size=request.size,
            quality=request.quality
        )
        
        # Guardar en base de datos
        db_request = AIRequest(
            user_id=current_user.id,
            prompt=request.prompt,
            model=request.model,
            response=response["image_url"],
            request_type="image_generation"
        )
        db.add(db_request)
        db.commit()
        
        return {
            "id": db_request.id,
            "prompt": request.prompt,
            "image_url": response["image_url"],
            "model": request.model,
            "created_at": db_request.created_at
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al generar imagen: {str(e)}"
        )

@router.post("/medical-advice", response_model=AIResponseSchema)
async def generate_medical_advice(
    symptoms: List[str],
    history: Optional[str] = None,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Generar consejo médico con IA"""
    try:
        # Construir prompt médico
        prompt = f"""
        Como médico especialista, analiza los siguientes síntomas: {', '.join(symptoms)}.
        {f'Historial médico: {history}' if history else ''}
        
        Proporciona:
        1. Posibles diagnósticos
        2. Recomendaciones inmediatas
        3. Cuándo buscar atención médica
        4. Precauciones a tomar
        
        IMPORTANTE: Esta es solo una orientación general. Siempre consulta con un médico profesional.
        """
        
        # Generar respuesta médica
        openai.api_key = settings.OPENAI_API_KEY
        response = await openai.ChatCompletion.acreate(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "Eres un médico especialista con amplia experiencia en diagnóstico y tratamiento."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1500,
            temperature=0.3
        )
        
        medical_advice = response.choices[0].message.content
        
        # Guardar en base de datos
        db_request = AIRequest(
            user_id=current_user.id,
            prompt=prompt,
            model="gpt-4-medical",
            response=medical_advice,
            request_type="medical_advice"
        )
        db.add(db_request)
        db.commit()
        
        return {
            "id": db_request.id,
            "prompt": prompt,
            "response": medical_advice,
            "model": "gpt-4-medical",
            "tokens_used": response.usage.total_tokens,
            "created_at": db_request.created_at
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al generar consejo médico: {str(e)}"
        )

@router.post("/educational-content", response_model=AIResponseSchema)
async def generate_educational_content(
    topic: str,
    level: str,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Generar contenido educativo con IA"""
    try:
        # Construir prompt educativo
        prompt = f"""
        Crea contenido educativo sobre "{topic}" para nivel {level}.
        
        Incluye:
        1. Explicación clara y concisa
        2. Ejemplos prácticos
        3. Conceptos clave
        4. Ejercicios o preguntas de reflexión
        5. Recursos adicionales
        
        Adapta el lenguaje y complejidad al nivel {level}.
        """
        
        # Generar contenido educativo
        openai.api_key = settings.OPENAI_API_KEY
        response = await openai.ChatCompletion.acreate(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "Eres un educador experto con amplia experiencia en pedagogía y didáctica."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=2000,
            temperature=0.5
        )
        
        educational_content = response.choices[0].message.content
        
        # Guardar en base de datos
        db_request = AIRequest(
            user_id=current_user.id,
            prompt=prompt,
            model="gpt-4-education",
            response=educational_content,
            request_type="educational_content"
        )
        db.add(db_request)
        db.commit()
        
        return {
            "id": db_request.id,
            "prompt": prompt,
            "response": educational_content,
            "model": "gpt-4-education",
            "tokens_used": response.usage.total_tokens,
            "created_at": db_request.created_at
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al generar contenido educativo: {str(e)}"
        )

@router.get("/models", response_model=List[dict])
async def get_available_models():
    """Obtener modelos de IA disponibles"""
    return [
        {
            "id": "gpt-4",
            "name": "GPT-4",
            "type": "text",
            "description": "Modelo de texto más avanzado",
            "max_tokens": 8000,
            "cost_per_token": 0.00003
        },
        {
            "id": "gpt-3.5-turbo",
            "name": "GPT-3.5 Turbo",
            "type": "text",
            "description": "Modelo de texto rápido y eficiente",
            "max_tokens": 4000,
            "cost_per_token": 0.000002
        },
        {
            "id": "stable-diffusion-xl",
            "name": "Stable Diffusion XL",
            "type": "image",
            "description": "Generación de imágenes de alta calidad",
            "max_tokens": 0,
            "cost_per_token": 0.01
        },
        {
            "id": "dall-e-3",
            "name": "DALL-E 3",
            "type": "image",
            "description": "Generación de imágenes creativas",
            "max_tokens": 0,
            "cost_per_token": 0.04
        }
    ]

@router.get("/history", response_model=List[AIResponseSchema])
async def get_ai_history(
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Obtener historial de requests de IA"""
    requests = db.query(AIRequest).filter(
        AIRequest.user_id == current_user.id
    ).order_by(AIRequest.created_at.desc()).offset(offset).limit(limit).all()
    
    return [
        {
            "id": req.id,
            "prompt": req.prompt,
            "response": req.response,
            "model": req.model,
            "request_type": req.request_type,
            "created_at": req.created_at
        }
        for req in requests
    ]

# Funciones auxiliares
async def generate_stable_diffusion_image(
    prompt: str,
    style: str = "realistic",
    size: str = "1024x1024",
    quality: str = "high"
) -> dict:
    """Generar imagen con Stable Diffusion"""
    try:
        # TODO: Implementar llamada a API de Stable Diffusion
        # Por ahora retornar URL de ejemplo
        return {
            "image_url": f"https://api.stable-diffusion.com/generated/{hash(prompt)}.png",
            "prompt": prompt,
            "style": style,
            "size": size,
            "quality": quality
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al generar imagen: {str(e)}"
        )
