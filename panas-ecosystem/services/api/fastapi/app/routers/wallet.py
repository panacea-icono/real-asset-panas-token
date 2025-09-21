from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import requests
import json

from app.database import get_db
from app.models import User, Wallet, Transaction, TokenBalance
from app.schemas import WalletResponse, TransactionResponse, TokenBalanceResponse
from app.routers.auth import get_current_user_from_token

router = APIRouter(prefix="/wallet", tags=["wallet"])

@router.get("/balance/{address}", response_model=TokenBalanceResponse)
async def get_wallet_balance(
    address: str,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Obtener balance de wallet"""
    # Verificar que el usuario tenga acceso a esta wallet
    wallet = db.query(Wallet).filter(
        Wallet.address == address,
        Wallet.user_id == current_user.id
    ).first()
    
    if not wallet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wallet no encontrada o sin acceso"
        )
    
    # Obtener balance desde blockchain
    try:
        # Algorand
        algorand_balance = await get_algorand_balance(address)
        # TON
        ton_balance = await get_ton_balance(address)
        # Solana
        solana_balance = await get_solana_balance(address)
        
        # Combinar balances
        total_balance = {
            "address": address,
            "algorand": algorand_balance,
            "ton": ton_balance,
            "solana": solana_balance,
            "total_usd": calculate_total_usd(algorand_balance, ton_balance, solana_balance)
        }
        
        return total_balance
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al obtener balance: {str(e)}"
        )

@router.get("/transactions/{address}", response_model=List[TransactionResponse])
async def get_wallet_transactions(
    address: str,
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Obtener transacciones de wallet"""
    # Verificar que el usuario tenga acceso a esta wallet
    wallet = db.query(Wallet).filter(
        Wallet.address == address,
        Wallet.user_id == current_user.id
    ).first()
    
    if not wallet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wallet no encontrada o sin acceso"
        )
    
    # Obtener transacciones de la base de datos
    transactions = db.query(Transaction).filter(
        Transaction.wallet_address == address
    ).order_by(Transaction.created_at.desc()).offset(offset).limit(limit).all()
    
    return [
        {
            "id": tx.id,
            "hash": tx.hash,
            "from_address": tx.from_address,
            "to_address": tx.to_address,
            "amount": tx.amount,
            "token": tx.token,
            "blockchain": tx.blockchain,
            "status": tx.status,
            "created_at": tx.created_at
        }
        for tx in transactions
    ]

@router.post("/create", response_model=WalletResponse)
async def create_wallet(
    blockchain: str,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Crear nueva wallet"""
    try:
        # Generar nueva wallet según blockchain
        if blockchain == "algorand":
            wallet_data = await create_algorand_wallet()
        elif blockchain == "ton":
            wallet_data = await create_ton_wallet()
        elif blockchain == "solana":
            wallet_data = await create_solana_wallet()
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Blockchain no soportada"
            )
        
        # Guardar en base de datos
        db_wallet = Wallet(
            address=wallet_data["address"],
            private_key=wallet_data["private_key"],  # Encriptado en producción
            blockchain=blockchain,
            user_id=current_user.id,
            is_active=True
        )
        
        db.add(db_wallet)
        db.commit()
        db.refresh(db_wallet)
        
        return {
            "id": db_wallet.id,
            "address": db_wallet.address,
            "blockchain": db_wallet.blockchain,
            "is_active": db_wallet.is_active,
            "created_at": db_wallet.created_at
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al crear wallet: {str(e)}"
        )

@router.post("/send")
async def send_transaction(
    from_address: str,
    to_address: str,
    amount: float,
    token: str,
    blockchain: str,
    current_user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Enviar transacción"""
    # Verificar que el usuario tenga acceso a la wallet origen
    wallet = db.query(Wallet).filter(
        Wallet.address == from_address,
        Wallet.user_id == current_user.id
    ).first()
    
    if not wallet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wallet no encontrada o sin acceso"
        )
    
    try:
        # Enviar transacción según blockchain
        if blockchain == "algorand":
            tx_hash = await send_algorand_transaction(from_address, to_address, amount, token)
        elif blockchain == "ton":
            tx_hash = await send_ton_transaction(from_address, to_address, amount, token)
        elif blockchain == "solana":
            tx_hash = await send_solana_transaction(from_address, to_address, amount, token)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Blockchain no soportada"
            )
        
        # Guardar transacción en base de datos
        db_transaction = Transaction(
            hash=tx_hash,
            from_address=from_address,
            to_address=to_address,
            amount=amount,
            token=token,
            blockchain=blockchain,
            status="pending",
            wallet_address=from_address
        )
        
        db.add(db_transaction)
        db.commit()
        
        return {
            "hash": tx_hash,
            "status": "pending",
            "message": "Transacción enviada exitosamente"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al enviar transacción: {str(e)}"
        )

@router.get("/tokens", response_model=List[dict])
async def get_supported_tokens():
    """Obtener tokens soportados"""
    return [
        {
            "symbol": "Panas",
            "name": "Panas Token",
            "blockchain": "algorand",
            "contract_address": "0x...",
            "decimals": 18,
            "price_usd": 1.0
        },
        {
            "symbol": "Vaser",
            "name": "Vaser Token",
            "blockchain": "algorand",
            "contract_address": "0x...",
            "decimals": 18,
            "price_usd": 0.5
        },
        {
            "symbol": "Kuchiuyas",
            "name": "Kuchiuyas NFT",
            "blockchain": "ton",
            "contract_address": "0x...",
            "decimals": 0,
            "price_usd": 10.0
        }
    ]

# Funciones auxiliares para blockchain
async def get_algorand_balance(address: str) -> dict:
    """Obtener balance de Algorand"""
    # TODO: Implementar llamada a API de Algorand
    return {
        "algo": 0.0,
        "panas": 0.0,
        "vaser": 0.0
    }

async def get_ton_balance(address: str) -> dict:
    """Obtener balance de TON"""
    # TODO: Implementar llamada a API de TON
    return {
        "ton": 0.0,
        "kuchiuyas": 0.0
    }

async def get_solana_balance(address: str) -> dict:
    """Obtener balance de Solana"""
    # TODO: Implementar llamada a API de Solana
    return {
        "sol": 0.0,
        "usdc": 0.0
    }

def calculate_total_usd(algorand: dict, ton: dict, solana: dict) -> float:
    """Calcular total en USD"""
    # TODO: Implementar cálculo con precios reales
    return 0.0

async def create_algorand_wallet() -> dict:
    """Crear wallet de Algorand"""
    # TODO: Implementar creación de wallet Algorand
    return {
        "address": "ALGORAND_ADDRESS",
        "private_key": "ALGORAND_PRIVATE_KEY"
    }

async def create_ton_wallet() -> dict:
    """Crear wallet de TON"""
    # TODO: Implementar creación de wallet TON
    return {
        "address": "TON_ADDRESS",
        "private_key": "TON_PRIVATE_KEY"
    }

async def create_solana_wallet() -> dict:
    """Crear wallet de Solana"""
    # TODO: Implementar creación de wallet Solana
    return {
        "address": "SOLANA_ADDRESS",
        "private_key": "SOLANA_PRIVATE_KEY"
    }

async def send_algorand_transaction(from_address: str, to_address: str, amount: float, token: str) -> str:
    """Enviar transacción de Algorand"""
    # TODO: Implementar envío de transacción Algorand
    return "ALGORAND_TX_HASH"

async def send_ton_transaction(from_address: str, to_address: str, amount: float, token: str) -> str:
    """Enviar transacción de TON"""
    # TODO: Implementar envío de transacción TON
    return "TON_TX_HASH"

async def send_solana_transaction(from_address: str, to_address: str, amount: float, token: str) -> str:
    """Enviar transacción de Solana"""
    # TODO: Implementar envío de transacción Solana
    return "SOLANA_TX_HASH"
