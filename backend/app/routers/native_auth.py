from collections.abc import AsyncIterator

import httpx
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.config import settings

router = APIRouter(prefix='/auth/native', tags=['native-auth'])

DEVICE_CODE_URL = 'https://github.com/login/device/code'
ACCESS_TOKEN_URL = 'https://github.com/login/oauth/access_token'
GITHUB_USER_URL = 'https://api.github.com/user'


class DevicePollRequest(BaseModel):
    device_code: str


async def get_http_client() -> AsyncIterator[httpx.AsyncClient]:
    async with httpx.AsyncClient(timeout=15.0) as client:
        yield client


@router.post('/device/start')
async def start_device_flow(
    client: httpx.AsyncClient = Depends(get_http_client),
):
    try:
        response = await client.post(
            DEVICE_CODE_URL,
            data={
                'client_id': settings.github_client_id,
                'scope': settings.github_scope,
            },
            headers={'Accept': 'application/json'},
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail='GitHub device flow failed') from exc

    data = response.json()
    required = {'device_code', 'user_code', 'verification_uri', 'expires_in'}
    if not required.issubset(data):
        raise HTTPException(status_code=502, detail='GitHub device flow failed')
    return {
        key: data[key]
        for key in (
            'device_code',
            'user_code',
            'verification_uri',
            'verification_uri_complete',
            'expires_in',
            'interval',
        )
        if key in data
    }


@router.post('/device/poll')
async def poll_device_flow(
    payload: DevicePollRequest,
    client: httpx.AsyncClient = Depends(get_http_client),
):
    try:
        response = await client.post(
            ACCESS_TOKEN_URL,
            data={
                'client_id': settings.github_client_id,
                'client_secret': settings.github_client_secret,
                'device_code': payload.device_code,
                'grant_type': 'urn:ietf:params:oauth:grant-type:device_code',
            },
            headers={'Accept': 'application/json'},
        )
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail='GitHub device flow failed') from exc

    data = response.json()
    if 'access_token' not in data:
        error = data.get('error')
        if error == 'authorization_pending':
            return JSONResponse(status_code=202, content={'status': 'pending'})
        if error == 'slow_down':
            return JSONResponse(status_code=202, content={'status': 'slow_down'})
        if error in {'expired_token', 'incorrect_device_code'}:
            raise HTTPException(status_code=400, detail='GitHub device authorization failed')
        raise HTTPException(status_code=502, detail='GitHub device flow failed')

    access_token = data['access_token']
    try:
        user_response = await client.get(
            GITHUB_USER_URL,
            headers={
                'Authorization': f'Bearer {access_token}',
                'Accept': 'application/vnd.github+json',
            },
        )
        user_response.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail='GitHub user request failed') from exc

    return {
        'status': 'authenticated',
        'access_token': access_token,
        'user': user_response.json(),
    }
