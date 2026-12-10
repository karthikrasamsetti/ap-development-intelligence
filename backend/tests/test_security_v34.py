from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.security_v34 import install_security

def test_security_headers_and_request_id():
    app=FastAPI()
    install_security(app)
    @app.get('/api/v1/admin/example')
    def example():return {'ok':True}
    with TestClient(app) as c:
        r=c.get('/api/v1/admin/example',headers={'X-Request-ID':'build-123'})
    assert r.status_code==200
    assert r.headers['x-request-id']=='build-123'
    assert r.headers['x-content-type-options']=='nosniff'
    assert r.headers['cache-control']=='no-store'
    assert r.headers['x-frame-options']=='DENY'

def test_invalid_request_id_replaced():
    app=FastAPI()
    install_security(app)
    @app.get('/')
    def root():return {'ok':True}
    with TestClient(app) as c:
        r=c.get('/',headers={'X-Request-ID':'bad\tvalue'})
    assert r.headers['x-request-id']!='bad\tvalue'
