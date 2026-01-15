"""
Tests for authentication endpoints
"""
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_user_success(async_client: AsyncClient):
    """Test successful user registration"""
    response = await async_client.post(
        "/api/auth/register",
        json={
            "email": "newuser@example.com",
            "password": "SecurePass123",
            "full_name": "New User",
            "phone": "+1234567890"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "newuser@example.com"
    assert data["full_name"] == "New User"
    assert "password" not in data

@pytest.mark.asyncio
async def test_register_duplicate_email(async_client: AsyncClient, test_user):
    """Test registration with duplicate email"""
    response = await async_client.post(
        "/api/auth/register",
        json={
            "email": test_user.email,
            "password": "SecurePass123",
            "full_name": "Duplicate User"
        }
    )
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]

@pytest.mark.asyncio
async def test_register_weak_password(async_client: AsyncClient):
    """Test registration with weak password"""
    response = await async_client.post(
        "/api/auth/register",
        json={
            "email": "weak@example.com",
            "password": "weak",
            "full_name": "Weak Password User"
        }
    )
    assert response.status_code == 422  # Validation error

@pytest.mark.asyncio
async def test_login_success(async_client: AsyncClient, test_user):
    """Test successful login"""
    response = await async_client.post(
        "/api/auth/login",
        json={
            "email": test_user.email,
            "password": "TestPass123"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_login_wrong_password(async_client: AsyncClient, test_user):
    """Test login with wrong password"""
    response = await async_client.post(
        "/api/auth/login",
        json={
            "email": test_user.email,
            "password": "WrongPassword123"
        }
    )
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_login_nonexistent_user(async_client: AsyncClient):
    """Test login with non-existent user"""
    response = await async_client.post(
        "/api/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "SomePass123"
        }
    )
    assert response.status_code == 401

@pytest.mark.asyncio
async def test_get_current_user(async_client: AsyncClient, auth_headers, test_user):
    """Test getting current user info"""
    response = await async_client.get(
        "/api/auth/me",
        headers=auth_headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == test_user.email
    assert data["full_name"] == test_user.full_name

@pytest.mark.asyncio
async def test_get_current_user_no_auth(async_client: AsyncClient):
    """Test getting current user without authentication"""
    response = await async_client.get("/api/auth/me")
    assert response.status_code == 401
