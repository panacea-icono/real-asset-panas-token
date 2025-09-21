import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
from app.main import app
from app.security import create_access_token

client = TestClient(app)

# =============================================================================
# FIXTURES
# =============================================================================

@pytest.fixture
def auth_headers():
    token = create_access_token(data={"sub": "test@panas.app"})
    return {"Authorization": f"Bearer {token}"}

# =============================================================================
# AI TEXT GENERATION TESTS
# =============================================================================

class TestAITextGeneration:
    """Test cases for AI text generation endpoints"""

    @patch('app.routers.ai.openai_client')
    def test_generate_text_success(self, mock_openai, client, auth_headers):
        """Test successful text generation"""
        # Mock OpenAI response
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Generated text response"
        mock_response.usage.total_tokens = 150
        mock_openai.chat.completions.create.return_value = mock_response

        request_data = {
            "prompt": "Generate a story about blockchain",
            "model": "gpt-4",
            "max_tokens": 100
        }

        response = client.post(
            "/api/ai/generate-text",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "model" in data
        assert "tokens_used" in data
        assert data["response"] == "Generated text response"
        assert data["model"] == "gpt-4"
        assert data["tokens_used"] == 150

    def test_generate_text_invalid_model(self, client, auth_headers):
        """Test text generation with invalid model"""
        request_data = {
            "prompt": "Generate a story",
            "model": "invalid-model",
            "max_tokens": 100
        }

        response = client.post(
            "/api/ai/generate-text",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_generate_text_missing_prompt(self, client, auth_headers):
        """Test text generation with missing prompt"""
        request_data = {
            "model": "gpt-4",
            "max_tokens": 100
        }

        response = client.post(
            "/api/ai/generate-text",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 422

    def test_generate_text_unauthorized(self, client):
        """Test text generation without authentication"""
        request_data = {
            "prompt": "Generate a story",
            "model": "gpt-4"
        }

        response = client.post(
            "/api/ai/generate-text",
            json=request_data
        )

        assert response.status_code == 401

    @patch('app.routers.ai.openai_client')
    def test_generate_text_openai_error(self, mock_openai, client, auth_headers):
        """Test text generation with OpenAI error"""
        mock_openai.chat.completions.create.side_effect = Exception("OpenAI API error")

        request_data = {
            "prompt": "Generate a story",
            "model": "gpt-4"
        }

        response = client.post(
            "/api/ai/generate-text",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 500
        data = response.json()
        assert "error" in data

# =============================================================================
# AI IMAGE GENERATION TESTS
# =============================================================================

class TestAIImageGeneration:
    """Test cases for AI image generation endpoints"""

    @patch('app.routers.ai.openai_client')
    def test_generate_image_success(self, mock_openai, client, auth_headers):
        """Test successful image generation"""
        # Mock OpenAI response
        mock_response = MagicMock()
        mock_response.data = [MagicMock()]
        mock_response.data[0].url = "https://example.com/generated-image.jpg"
        mock_openai.images.generate.return_value = mock_response

        request_data = {
            "prompt": "A futuristic city with flying cars",
            "model": "dall-e-3",
            "size": "1024x1024",
            "quality": "standard"
        }

        response = client.post(
            "/api/ai/generate-image",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert "image_url" in data
        assert "model" in data
        assert data["image_url"] == "https://example.com/generated-image.jpg"
        assert data["model"] == "dall-e-3"

    def test_generate_image_invalid_size(self, client, auth_headers):
        """Test image generation with invalid size"""
        request_data = {
            "prompt": "A beautiful landscape",
            "model": "dall-e-3",
            "size": "invalid-size"
        }

        response = client.post(
            "/api/ai/generate-image",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_generate_image_missing_prompt(self, client, auth_headers):
        """Test image generation with missing prompt"""
        request_data = {
            "model": "dall-e-3",
            "size": "1024x1024"
        }

        response = client.post(
            "/api/ai/generate-image",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 422

    @patch('app.routers.ai.openai_client')
    def test_generate_image_openai_error(self, mock_openai, client, auth_headers):
        """Test image generation with OpenAI error"""
        mock_openai.images.generate.side_effect = Exception("OpenAI API error")

        request_data = {
            "prompt": "A beautiful landscape",
            "model": "dall-e-3"
        }

        response = client.post(
            "/api/ai/generate-image",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 500
        data = response.json()
        assert "error" in data

# =============================================================================
# MEDICAL ADVICE TESTS
# =============================================================================

class TestMedicalAdvice:
    """Test cases for medical advice endpoints"""

    @patch('app.routers.ai.openai_client')
    def test_generate_medical_advice_success(self, mock_openai, client, auth_headers):
        """Test successful medical advice generation"""
        # Mock OpenAI response
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Based on your symptoms, I recommend consulting a healthcare professional."
        mock_response.usage.total_tokens = 200
        mock_openai.chat.completions.create.return_value = mock_response

        request_data = {
            "symptoms": ["fever", "cough", "headache"],
            "history": "Patient has been feeling unwell for 2 days",
            "age": 30,
            "gender": "male"
        }

        response = client.post(
            "/api/ai/medical-advice",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "model" in data
        assert "confidence" in data
        assert "disclaimer" in data
        assert data["model"] == "gpt-4-medical"
        assert "healthcare professional" in data["response"]

    def test_generate_medical_advice_missing_symptoms(self, client, auth_headers):
        """Test medical advice with missing symptoms"""
        request_data = {
            "history": "Patient feels unwell"
        }

        response = client.post(
            "/api/ai/medical-advice",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 422

    def test_generate_medical_advice_empty_symptoms(self, client, auth_headers):
        """Test medical advice with empty symptoms list"""
        request_data = {
            "symptoms": [],
            "history": "Patient feels unwell"
        }

        response = client.post(
            "/api/ai/medical-advice",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    @patch('app.routers.ai.openai_client')
    def test_generate_medical_advice_with_disclaimer(self, mock_openai, client, auth_headers):
        """Test that medical advice includes proper disclaimer"""
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Medical advice content"
        mock_response.usage.total_tokens = 200
        mock_openai.chat.completions.create.return_value = mock_response

        request_data = {
            "symptoms": ["fever"],
            "history": "Patient feels unwell"
        }

        response = client.post(
            "/api/ai/medical-advice",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert "disclaimer" in data
        assert "not a substitute" in data["disclaimer"].lower()

# =============================================================================
# EDUCATIONAL CONTENT TESTS
# =============================================================================

class TestEducationalContent:
    """Test cases for educational content endpoints"""

    @patch('app.routers.ai.openai_client')
    def test_generate_educational_content_success(self, mock_openai, client, auth_headers):
        """Test successful educational content generation"""
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Educational content about blockchain technology"
        mock_response.usage.total_tokens = 300
        mock_openai.chat.completions.create.return_value = mock_response

        request_data = {
            "topic": "blockchain",
            "level": "intermediate",
            "language": "spanish",
            "format": "article"
        }

        response = client.post(
            "/api/ai/educational-content",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "model" in data
        assert "topic" in data
        assert "level" in data
        assert data["topic"] == "blockchain"
        assert data["level"] == "intermediate"

    def test_generate_educational_content_invalid_level(self, client, auth_headers):
        """Test educational content with invalid level"""
        request_data = {
            "topic": "blockchain",
            "level": "invalid-level"
        }

        response = client.post(
            "/api/ai/educational-content",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 400
        data = response.json()
        assert "error" in data

    def test_generate_educational_content_missing_topic(self, client, auth_headers):
        """Test educational content with missing topic"""
        request_data = {
            "level": "beginner"
        }

        response = client.post(
            "/api/ai/educational-content",
            json=request_data,
            headers=auth_headers
        )

        assert response.status_code == 422

# =============================================================================
# MODELS AND HISTORY TESTS
# =============================================================================

class TestAIModels:
    """Test cases for AI models endpoints"""

    def test_get_models_success(self, client, auth_headers):
        """Test successful models retrieval"""
        response = client.get("/api/ai/models", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        
        # Check structure of first model
        model = data[0]
        assert "id" in model
        assert "name" in model
        assert "type" in model
        assert "available" in model

    def test_get_models_unauthorized(self, client):
        """Test models retrieval without authentication"""
        response = client.get("/api/ai/models")
        assert response.status_code == 401

class TestAIHistory:
    """Test cases for AI history endpoints"""

    def test_get_history_success(self, client, auth_headers):
        """Test successful history retrieval"""
        response = client.get("/api/ai/history", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_history_with_pagination(self, client, auth_headers):
        """Test history retrieval with pagination"""
        response = client.get(
            "/api/ai/history?page=1&limit=10",
            headers=auth_headers
        )

        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_get_history_unauthorized(self, client):
        """Test history retrieval without authentication"""
        response = client.get("/api/ai/history")
        assert response.status_code == 401

# =============================================================================
# INTEGRATION TESTS
# =============================================================================

class TestAIIntegration:
    """Integration tests for AI functionality"""

    @patch('app.routers.ai.openai_client')
    def test_complete_ai_workflow(self, mock_openai, client, auth_headers):
        """Test complete AI workflow: text generation -> image generation -> history"""
        
        # Mock OpenAI responses
        mock_text_response = MagicMock()
        mock_text_response.choices = [MagicMock()]
        mock_text_response.choices[0].message.content = "Generated text"
        mock_text_response.usage.total_tokens = 100

        mock_image_response = MagicMock()
        mock_image_response.data = [MagicMock()]
        mock_image_response.data[0].url = "https://example.com/image.jpg"

        mock_openai.chat.completions.create.return_value = mock_text_response
        mock_openai.images.generate.return_value = mock_image_response

        # 1. Generate text
        text_response = client.post(
            "/api/ai/generate-text",
            json={"prompt": "Write a story", "model": "gpt-4"},
            headers=auth_headers
        )
        assert text_response.status_code == 200

        # 2. Generate image
        image_response = client.post(
            "/api/ai/generate-image",
            json={"prompt": "A beautiful landscape", "model": "dall-e-3"},
            headers=auth_headers
        )
        assert image_response.status_code == 200

        # 3. Get history
        history_response = client.get("/api/ai/history", headers=auth_headers)
        assert history_response.status_code == 200

    @patch('app.routers.ai.openai_client')
    def test_rate_limiting(self, mock_openai, client, auth_headers):
        """Test rate limiting for AI endpoints"""
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Generated text"
        mock_response.usage.total_tokens = 100
        mock_openai.chat.completions.create.return_value = mock_response

        # Make multiple requests quickly
        responses = []
        for i in range(15):  # Exceed rate limit
            response = client.post(
                "/api/ai/generate-text",
                json={"prompt": f"Request {i}", "model": "gpt-4"},
                headers=auth_headers
            )
            responses.append(response)

        # Some requests should be rate limited
        status_codes = [r.status_code for r in responses]
        assert 429 in status_codes  # Rate limit exceeded

# =============================================================================
# PERFORMANCE TESTS
# =============================================================================

class TestAIPerformance:
    """Performance tests for AI endpoints"""

    @patch('app.routers.ai.openai_client')
    def test_text_generation_performance(self, mock_openai, client, auth_headers):
        """Test that text generation is reasonably fast"""
        import time
        
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Generated text"
        mock_response.usage.total_tokens = 100
        mock_openai.chat.completions.create.return_value = mock_response

        start_time = time.time()
        response = client.post(
            "/api/ai/generate-text",
            json={"prompt": "Test prompt", "model": "gpt-4"},
            headers=auth_headers
        )
        end_time = time.time()

        assert response.status_code == 200
        assert (end_time - start_time) < 5.0  # Should complete in less than 5 seconds

    @patch('app.routers.ai.openai_client')
    def test_image_generation_performance(self, mock_openai, client, auth_headers):
        """Test that image generation is reasonably fast"""
        import time
        
        mock_response = MagicMock()
        mock_response.data = [MagicMock()]
        mock_response.data[0].url = "https://example.com/image.jpg"
        mock_openai.images.generate.return_value = mock_response

        start_time = time.time()
        response = client.post(
            "/api/ai/generate-image",
            json={"prompt": "Test image", "model": "dall-e-3"},
            headers=auth_headers
        )
        end_time = time.time()

        assert response.status_code == 200
        assert (end_time - start_time) < 10.0  # Should complete in less than 10 seconds
