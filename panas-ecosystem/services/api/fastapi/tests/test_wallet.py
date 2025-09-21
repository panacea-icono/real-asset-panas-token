import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import get_db, Base
from app.models import User, Wallet, Transaction
from app.security import create_access_token

# =============================================================================
# TEST CONFIGURATION
# =============================================================================

SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

# =============================================================================
# FIXTURES
# =============================================================================

@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture
def test_user(db_session):
    user = User(
        email="test@panas.app",
        username="testuser",
        full_name="Test User",
        hashed_password="$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
        is_active=True,
        email_verified=True
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user

@pytest.fixture
def test_wallet(db_session, test_user):
    wallet = Wallet(
        address="0x1234567890abcdef",
        user_id=test_user.id,
        chain_id="1",
        provider="panas",
        is_active=True
    )
    db_session.add(wallet)
    db_session.commit()
    db_session.refresh(wallet)
    return wallet

@pytest.fixture
def auth_headers(test_user):
    token = create_access_token(data={"sub": test_user.email})
    return {"Authorization": f"Bearer {token}"}

# =============================================================================
# WALLET TESTS
# =============================================================================

class TestWalletEndpoints:
    """Test cases for wallet endpoints"""

    def test_get_balance_success(self, client, db_session, test_wallet, auth_headers):
        """Test successful balance retrieval"""
        response = client.get(
            f"/api/wallet/balance/{test_wallet.address}",
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "address" in data
        assert "algorand" in data
        assert "ton" in data
        assert "solana" in data
        assert "total_usd" in data

    def test_get_balance_invalid_address(self, client, auth_headers):
        """Test balance retrieval with invalid address"""
        response = client.get(
            "/api/wallet/balance/invalid_address",
            headers=auth_headers
        )
        
        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_get_balance_unauthorized(self, client, db_session, test_wallet):
        """Test balance retrieval without authentication"""
        response = client.get(f"/api/wallet/balance/{test_wallet.address}")
        
        assert response.status_code == 401

    def test_get_transactions_success(self, client, db_session, test_wallet, auth_headers):
        """Test successful transactions retrieval"""
        # Add test transaction
        transaction = Transaction(
            hash="0xabc123",
            from_address=test_wallet.address,
            to_address="0xfedcba0987654321",
            amount=10.0,
            token="panas",
            blockchain="algorand",
            status="confirmed",
            user_id=test_wallet.user_id
        )
        db_session.add(transaction)
        db_session.commit()

        response = client.get(
            f"/api/wallet/transactions/{test_wallet.address}",
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 1
        assert data[0]["hash"] == "0xabc123"

    def test_get_transactions_empty(self, client, db_session, test_wallet, auth_headers):
        """Test transactions retrieval with no transactions"""
        response = client.get(
            f"/api/wallet/transactions/{test_wallet.address}",
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 0

    def test_create_wallet_success(self, client, db_session, test_user, auth_headers):
        """Test successful wallet creation"""
        wallet_data = {
            "chain_id": "1",
            "provider": "panas"
        }
        
        response = client.post(
            "/api/wallet/create",
            json=wallet_data,
            headers=auth_headers
        )
        
        assert response.status_code == 201
        data = response.json()
        assert "address" in data
        assert "chain_id" in data
        assert "provider" in data
        assert data["chain_id"] == "1"
        assert data["provider"] == "panas"

    def test_create_wallet_invalid_data(self, client, auth_headers):
        """Test wallet creation with invalid data"""
        wallet_data = {
            "chain_id": "invalid",
            "provider": "unknown"
        }
        
        response = client.post(
            "/api/wallet/create",
            json=wallet_data,
            headers=auth_headers
        )
        
        assert response.status_code == 400

    def test_send_transaction_success(self, client, db_session, test_wallet, auth_headers):
        """Test successful transaction sending"""
        transaction_data = {
            "to": "0xfedcba0987654321",
            "amount": 10.0,
            "token": "panas",
            "blockchain": "algorand"
        }
        
        response = client.post(
            "/api/wallet/send",
            json=transaction_data,
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "hash" in data
        assert "status" in data
        assert data["status"] == "pending"

    def test_send_transaction_insufficient_balance(self, client, db_session, test_wallet, auth_headers):
        """Test transaction sending with insufficient balance"""
        transaction_data = {
            "to": "0xfedcba0987654321",
            "amount": 999999.0,  # Very large amount
            "token": "panas",
            "blockchain": "algorand"
        }
        
        response = client.post(
            "/api/wallet/send",
            json=transaction_data,
            headers=auth_headers
        )
        
        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_send_transaction_invalid_address(self, client, db_session, test_wallet, auth_headers):
        """Test transaction sending to invalid address"""
        transaction_data = {
            "to": "invalid_address",
            "amount": 10.0,
            "token": "panas",
            "blockchain": "algorand"
        }
        
        response = client.post(
            "/api/wallet/send",
            json=transaction_data,
            headers=auth_headers
        )
        
        assert response.status_code == 400

    def test_get_tokens_success(self, client, auth_headers):
        """Test successful tokens retrieval"""
        response = client.get("/api/wallet/tokens", headers=auth_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        
        # Check structure of first token
        token = data[0]
        assert "symbol" in token
        assert "name" in token
        assert "blockchain" in token
        assert "decimals" in token

    def test_get_tokens_unauthorized(self, client):
        """Test tokens retrieval without authentication"""
        response = client.get("/api/wallet/tokens")
        
        assert response.status_code == 401

    def test_wallet_not_found(self, client, auth_headers):
        """Test operations on non-existent wallet"""
        response = client.get(
            "/api/wallet/balance/0xnonexistent",
            headers=auth_headers
        )
        
        assert response.status_code == 404

    def test_wallet_access_denied(self, client, db_session, auth_headers):
        """Test access to wallet belonging to another user"""
        # Create another user and wallet
        other_user = User(
            email="other@panas.app",
            username="otheruser",
            full_name="Other User",
            hashed_password="$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
            is_active=True,
            email_verified=True
        )
        db_session.add(other_user)
        db_session.commit()
        db_session.refresh(other_user)

        other_wallet = Wallet(
            address="0xother123456789",
            user_id=other_user.id,
            chain_id="1",
            provider="panas",
            is_active=True
        )
        db_session.add(other_wallet)
        db_session.commit()

        response = client.get(
            f"/api/wallet/balance/{other_wallet.address}",
            headers=auth_headers
        )
        
        assert response.status_code == 403

# =============================================================================
# INTEGRATION TESTS
# =============================================================================

class TestWalletIntegration:
    """Integration tests for wallet functionality"""

    def test_complete_wallet_workflow(self, client, db_session, test_user, auth_headers):
        """Test complete wallet workflow: create -> get balance -> send transaction -> get transactions"""
        
        # 1. Create wallet
        wallet_data = {
            "chain_id": "1",
            "provider": "panas"
        }
        
        create_response = client.post(
            "/api/wallet/create",
            json=wallet_data,
            headers=auth_headers
        )
        assert create_response.status_code == 201
        wallet_address = create_response.json()["address"]

        # 2. Get balance
        balance_response = client.get(
            f"/api/wallet/balance/{wallet_address}",
            headers=auth_headers
        )
        assert balance_response.status_code == 200

        # 3. Send transaction
        transaction_data = {
            "to": "0xfedcba0987654321",
            "amount": 5.0,
            "token": "panas",
            "blockchain": "algorand"
        }
        
        send_response = client.post(
            "/api/wallet/send",
            json=transaction_data,
            headers=auth_headers
        )
        assert send_response.status_code == 200
        transaction_hash = send_response.json()["hash"]

        # 4. Get transactions
        transactions_response = client.get(
            f"/api/wallet/transactions/{wallet_address}",
            headers=auth_headers
        )
        assert transactions_response.status_code == 200
        transactions = transactions_response.json()
        assert len(transactions) == 1
        assert transactions[0]["hash"] == transaction_hash

    def test_multiple_wallets_per_user(self, client, db_session, test_user, auth_headers):
        """Test that a user can have multiple wallets"""
        
        # Create first wallet
        wallet1_data = {
            "chain_id": "1",
            "provider": "panas"
        }
        
        response1 = client.post(
            "/api/wallet/create",
            json=wallet1_data,
            headers=auth_headers
        )
        assert response1.status_code == 201

        # Create second wallet
        wallet2_data = {
            "chain_id": "137",  # Polygon
            "provider": "metamask"
        }
        
        response2 = client.post(
            "/api/wallet/create",
            json=wallet2_data,
            headers=auth_headers
        )
        assert response2.status_code == 201

        # Both wallets should have different addresses
        assert response1.json()["address"] != response2.json()["address"]

# =============================================================================
# PERFORMANCE TESTS
# =============================================================================

class TestWalletPerformance:
    """Performance tests for wallet endpoints"""

    def test_balance_retrieval_performance(self, client, db_session, test_wallet, auth_headers):
        """Test that balance retrieval is fast"""
        import time
        
        start_time = time.time()
        response = client.get(
            f"/api/wallet/balance/{test_wallet.address}",
            headers=auth_headers
        )
        end_time = time.time()
        
        assert response.status_code == 200
        assert (end_time - start_time) < 1.0  # Should complete in less than 1 second

    def test_transactions_retrieval_performance(self, client, db_session, test_wallet, auth_headers):
        """Test that transactions retrieval is fast"""
        import time
        
        # Add multiple transactions
        for i in range(10):
            transaction = Transaction(
                hash=f"0xabc{i:03d}",
                from_address=test_wallet.address,
                to_address="0xfedcba0987654321",
                amount=float(i + 1),
                token="panas",
                blockchain="algorand",
                status="confirmed",
                user_id=test_wallet.user_id
            )
            db_session.add(transaction)
        db_session.commit()

        start_time = time.time()
        response = client.get(
            f"/api/wallet/transactions/{test_wallet.address}",
            headers=auth_headers
        )
        end_time = time.time()
        
        assert response.status_code == 200
        assert (end_time - start_time) < 2.0  # Should complete in less than 2 seconds
        assert len(response.json()) == 10
