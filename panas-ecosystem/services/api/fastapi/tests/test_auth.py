import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import get_db, Base
from app.models import User
from app.security import verify_password, create_access_token

# =============================================================================
# TEST CONFIGURATION
# =============================================================================

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_auth.db"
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

# =============================================================================
# REGISTRATION TESTS
# =============================================================================

class TestUserRegistration:
    """Test cases for user registration"""

    def test_register_user_success(self, client, db_session):
        """Test successful user registration"""
        user_data = {
            "email": "newuser@panas.app",
            "username": "newuser",
            "full_name": "New User",
            "password": "securepassword123",
            "confirm_password": "securepassword123"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 201
        data = response.json()
        assert "user" in data
        assert "access_token" in data
        assert data["user"]["email"] == "newuser@panas.app"
        assert data["user"]["username"] == "newuser"
        assert data["user"]["full_name"] == "New User"
        assert "password" not in data["user"]  # Password should not be returned

    def test_register_user_duplicate_email(self, client, db_session, test_user):
        """Test registration with duplicate email"""
        user_data = {
            "email": "test@panas.app",  # Same as test_user
            "username": "differentuser",
            "full_name": "Different User",
            "password": "securepassword123",
            "confirm_password": "securepassword123"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "email" in data["error"].lower()

    def test_register_user_duplicate_username(self, client, db_session, test_user):
        """Test registration with duplicate username"""
        user_data = {
            "email": "different@panas.app",
            "username": "testuser",  # Same as test_user
            "full_name": "Different User",
            "password": "securepassword123",
            "confirm_password": "securepassword123"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "username" in data["error"].lower()

    def test_register_user_password_mismatch(self, client, db_session):
        """Test registration with password mismatch"""
        user_data = {
            "email": "newuser@panas.app",
            "username": "newuser",
            "full_name": "New User",
            "password": "securepassword123",
            "confirm_password": "differentpassword"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "password" in data["error"].lower()

    def test_register_user_weak_password(self, client, db_session):
        """Test registration with weak password"""
        user_data = {
            "email": "newuser@panas.app",
            "username": "newuser",
            "full_name": "New User",
            "password": "123",  # Too weak
            "confirm_password": "123"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert "password" in data["error"].lower()

    def test_register_user_invalid_email(self, client, db_session):
        """Test registration with invalid email"""
        user_data = {
            "email": "invalid-email",
            "username": "newuser",
            "full_name": "New User",
            "password": "securepassword123",
            "confirm_password": "securepassword123"
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 422

    def test_register_user_missing_fields(self, client, db_session):
        """Test registration with missing required fields"""
        user_data = {
            "email": "newuser@panas.app",
            "username": "newuser"
            # Missing full_name, password, confirm_password
        }

        response = client.post("/api/auth/register", json=user_data)

        assert response.status_code == 422

# =============================================================================
# LOGIN TESTS
# =============================================================================

class TestUserLogin:
    """Test cases for user login"""

    def test_login_success(self, client, db_session, test_user):
        """Test successful user login"""
        login_data = {
            "email": "test@panas.app",
            "password": "testpassword"  # This should match the hashed password
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "token_type" in data
        assert "user" in data
        assert data["user"]["email"] == "test@panas.app"
        assert data["token_type"] == "bearer"

    def test_login_invalid_email(self, client, db_session):
        """Test login with invalid email"""
        login_data = {
            "email": "nonexistent@panas.app",
            "password": "testpassword"
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        data = response.json()
        assert "error" in data

    def test_login_invalid_password(self, client, db_session, test_user):
        """Test login with invalid password"""
        login_data = {
            "email": "test@panas.app",
            "password": "wrongpassword"
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        data = response.json()
        assert "error" in data

    def test_login_inactive_user(self, client, db_session):
        """Test login with inactive user"""
        # Create inactive user
        inactive_user = User(
            email="inactive@panas.app",
            username="inactive",
            full_name="Inactive User",
            hashed_password="$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
            is_active=False,
            email_verified=True
        )
        db_session.add(inactive_user)
        db_session.commit()

        login_data = {
            "email": "inactive@panas.app",
            "password": "testpassword"
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        data = response.json()
        assert "error" in data

    def test_login_unverified_email(self, client, db_session):
        """Test login with unverified email"""
        # Create user with unverified email
        unverified_user = User(
            email="unverified@panas.app",
            username="unverified",
            full_name="Unverified User",
            hashed_password="$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW",
            is_active=True,
            email_verified=False
        )
        db_session.add(unverified_user)
        db_session.commit()

        login_data = {
            "email": "unverified@panas.app",
            "password": "testpassword"
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 401
        data = response.json()
        assert "error" in data

    def test_login_missing_credentials(self, client, db_session):
        """Test login with missing credentials"""
        login_data = {
            "email": "test@panas.app"
            # Missing password
        }

        response = client.post("/api/auth/login", json=login_data)

        assert response.status_code == 422

# =============================================================================
# PROFILE TESTS
# =============================================================================

class TestUserProfile:
    """Test cases for user profile management"""

    def test_get_profile_success(self, client, db_session, test_user):
        """Test successful profile retrieval"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        response = client.get("/api/auth/me", headers=headers)

        assert response.status_code == 200
        data = response.json()
        assert data["email"] == test_user.email
        assert data["username"] == test_user.username
        assert data["full_name"] == test_user.full_name
        assert "password" not in data

    def test_get_profile_unauthorized(self, client, db_session):
        """Test profile retrieval without authentication"""
        response = client.get("/api/auth/me")
        assert response.status_code == 401

    def test_get_profile_invalid_token(self, client, db_session):
        """Test profile retrieval with invalid token"""
        headers = {"Authorization": "Bearer invalid_token"}

        response = client.get("/api/auth/me", headers=headers)
        assert response.status_code == 401

    def test_update_profile_success(self, client, db_session, test_user):
        """Test successful profile update"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        update_data = {
            "full_name": "Updated Name",
            "username": "updateduser"
        }

        response = client.put("/api/auth/profile", json=update_data, headers=headers)

        assert response.status_code == 200
        data = response.json()
        assert data["full_name"] == "Updated Name"
        assert data["username"] == "updateduser"

    def test_update_profile_duplicate_username(self, client, db_session, test_user):
        """Test profile update with duplicate username"""
        # Create another user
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

        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        update_data = {
            "username": "otheruser"  # Same as other_user
        }

        response = client.put("/api/auth/profile", json=update_data, headers=headers)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_update_profile_unauthorized(self, client, db_session):
        """Test profile update without authentication"""
        update_data = {
            "full_name": "Updated Name"
        }

        response = client.put("/api/auth/profile", json=update_data)
        assert response.status_code == 401

# =============================================================================
# PASSWORD CHANGE TESTS
# =============================================================================

class TestPasswordChange:
    """Test cases for password change"""

    def test_change_password_success(self, client, db_session, test_user):
        """Test successful password change"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        password_data = {
            "current_password": "testpassword",
            "new_password": "newsecurepassword123",
            "confirm_password": "newsecurepassword123"
        }

        response = client.post("/api/auth/change-password", json=password_data, headers=headers)

        assert response.status_code == 200
        data = response.json()
        assert "message" in data

    def test_change_password_wrong_current(self, client, db_session, test_user):
        """Test password change with wrong current password"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        password_data = {
            "current_password": "wrongpassword",
            "new_password": "newsecurepassword123",
            "confirm_password": "newsecurepassword123"
        }

        response = client.post("/api/auth/change-password", json=password_data, headers=headers)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_change_password_mismatch(self, client, db_session, test_user):
        """Test password change with password mismatch"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        password_data = {
            "current_password": "testpassword",
            "new_password": "newsecurepassword123",
            "confirm_password": "differentpassword"
        }

        response = client.post("/api/auth/change-password", json=password_data, headers=headers)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_change_password_weak_new(self, client, db_session, test_user):
        """Test password change with weak new password"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        password_data = {
            "current_password": "testpassword",
            "new_password": "123",  # Too weak
            "confirm_password": "123"
        }

        response = client.post("/api/auth/change-password", json=password_data, headers=headers)

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_change_password_unauthorized(self, client, db_session):
        """Test password change without authentication"""
        password_data = {
            "current_password": "testpassword",
            "new_password": "newsecurepassword123",
            "confirm_password": "newsecurepassword123"
        }

        response = client.post("/api/auth/change-password", json=password_data)
        assert response.status_code == 401

# =============================================================================
# LOGOUT TESTS
# =============================================================================

class TestLogout:
    """Test cases for user logout"""

    def test_logout_success(self, client, db_session, test_user):
        """Test successful logout"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        response = client.post("/api/auth/logout", headers=headers)

        assert response.status_code == 200
        data = response.json()
        assert "message" in data

    def test_logout_unauthorized(self, client, db_session):
        """Test logout without authentication"""
        response = client.post("/api/auth/logout")
        assert response.status_code == 401

# =============================================================================
# TOKEN REFRESH TESTS
# =============================================================================

class TestTokenRefresh:
    """Test cases for token refresh"""

    def test_refresh_token_success(self, client, db_session, test_user):
        """Test successful token refresh"""
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        response = client.post("/api/auth/refresh", headers=headers)

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "token_type" in data

    def test_refresh_token_unauthorized(self, client, db_session):
        """Test token refresh without authentication"""
        response = client.post("/api/auth/refresh")
        assert response.status_code == 401

# =============================================================================
# INTEGRATION TESTS
# =============================================================================

class TestAuthIntegration:
    """Integration tests for authentication flow"""

    def test_complete_auth_flow(self, client, db_session):
        """Test complete authentication flow: register -> login -> profile -> logout"""
        
        # 1. Register user
        user_data = {
            "email": "integration@panas.app",
            "username": "integration",
            "full_name": "Integration User",
            "password": "securepassword123",
            "confirm_password": "securepassword123"
        }

        register_response = client.post("/api/auth/register", json=user_data)
        assert register_response.status_code == 201
        access_token = register_response.json()["access_token"]

        # 2. Login with registered user
        login_data = {
            "email": "integration@panas.app",
            "password": "securepassword123"
        }

        login_response = client.post("/api/auth/login", json=login_data)
        assert login_response.status_code == 200

        # 3. Get profile
        headers = {"Authorization": f"Bearer {access_token}"}
        profile_response = client.get("/api/auth/me", headers=headers)
        assert profile_response.status_code == 200

        # 4. Update profile
        update_data = {
            "full_name": "Updated Integration User"
        }

        update_response = client.put("/api/auth/profile", json=update_data, headers=headers)
        assert update_response.status_code == 200

        # 5. Logout
        logout_response = client.post("/api/auth/logout", headers=headers)
        assert logout_response.status_code == 200

# =============================================================================
# PERFORMANCE TESTS
# =============================================================================

class TestAuthPerformance:
    """Performance tests for authentication endpoints"""

    def test_login_performance(self, client, db_session, test_user):
        """Test that login is reasonably fast"""
        import time
        
        login_data = {
            "email": "test@panas.app",
            "password": "testpassword"
        }

        start_time = time.time()
        response = client.post("/api/auth/login", json=login_data)
        end_time = time.time()

        assert response.status_code == 200
        assert (end_time - start_time) < 2.0  # Should complete in less than 2 seconds

    def test_profile_retrieval_performance(self, client, db_session, test_user):
        """Test that profile retrieval is fast"""
        import time
        
        token = create_access_token(data={"sub": test_user.email})
        headers = {"Authorization": f"Bearer {token}"}

        start_time = time.time()
        response = client.get("/api/auth/me", headers=headers)
        end_time = time.time()

        assert response.status_code == 200
        assert (end_time - start_time) < 1.0  # Should complete in less than 1 second
