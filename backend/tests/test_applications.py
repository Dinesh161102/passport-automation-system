"""
Tests for application endpoints
"""
import pytest
from httpx import AsyncClient
from datetime import datetime, timedelta

@pytest.mark.asyncio
async def test_create_application_success(async_client: AsyncClient, auth_headers):
    """Test successful application creation"""
    response = await async_client.post(
        "/api/applications/",
        headers=auth_headers,
        json={
            "full_name": "John Doe",
            "date_of_birth": "1990-01-15",
            "place_of_birth": "New York",
            "gender": "Male",
            "marital_status": "Single",
            "address": "123 Main Street, Apartment 4B",
            "city": "New York",
            "state": "New York",
            "pincode": "100001",
            "father_name": "Robert Doe",
            "mother_name": "Jane Doe",
            "passport_type": "Normal"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "John Doe"
    assert data["status"] == "Draft"
    assert "application_number" in data

@pytest.mark.asyncio
async def test_create_application_invalid_dob(async_client: AsyncClient, auth_headers):
    """Test application creation with invalid date of birth"""
    future_date = (datetime.now() + timedelta(days=365)).strftime("%Y-%m-%d")
    response = await async_client.post(
        "/api/applications/",
        headers=auth_headers,
        json={
            "full_name": "John Doe",
            "date_of_birth": future_date,
            "place_of_birth": "New York",
            "gender": "Male",
            "marital_status": "Single",
            "address": "123 Main Street",
            "city": "New York",
            "state": "New York",
            "pincode": "100001",
            "father_name": "Robert Doe",
            "mother_name": "Jane Doe",
            "passport_type": "Normal"
        }
    )
    assert response.status_code == 422  # Validation error

@pytest.mark.asyncio
async def test_create_application_invalid_pincode(async_client: AsyncClient, auth_headers):
    """Test application creation with invalid pincode"""
    response = await async_client.post(
        "/api/applications/",
        headers=auth_headers,
        json={
            "full_name": "John Doe",
            "date_of_birth": "1990-01-15",
            "place_of_birth": "New York",
            "gender": "Male",
            "marital_status": "Single",
            "address": "123 Main Street",
            "city": "New York",
            "state": "New York",
            "pincode": "12345",  # Should be 6 digits
            "father_name": "Robert Doe",
            "mother_name": "Jane Doe",
            "passport_type": "Normal"
        }
    )
    assert response.status_code == 422

@pytest.mark.asyncio
async def test_get_applications(async_client: AsyncClient, auth_headers):
    """Test getting user applications"""
    # Create an application first
    await async_client.post(
        "/api/applications/",
        headers=auth_headers,
        json={
            "full_name": "John Doe",
            "date_of_birth": "1990-01-15",
            "place_of_birth": "New York",
            "gender": "Male",
            "marital_status": "Single",
            "address": "123 Main Street, Long Address",
            "city": "New York",
            "state": "New York",
            "pincode": "100001",
            "father_name": "Robert Doe",
            "mother_name": "Jane Doe",
            "passport_type": "Normal"
        }
    )
    
    # Get applications
    response = await async_client.get(
        "/api/applications/",
        headers=auth_headers
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1

@pytest.mark.asyncio
async def test_get_application_unauthorized(async_client: AsyncClient):
    """Test getting applications without authentication"""
    response = await async_client.get("/api/applications/")
    assert response.status_code == 401
