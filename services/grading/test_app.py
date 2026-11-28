import os
os.environ['SERVICE_TOKEN']='test-only-token'
from fastapi.testclient import TestClient
from app import app, import_assignment_csv
client=TestClient(app,headers={'x-service-token':'test-only-token'})
def test_mcq_deterministic():
    r=client.post('/v1/grade/mcq',json={'answers':{'q1':'a','q2':'b'},'key':{'q1':'a','q2':'c'}})
    assert r.json()['score']==50
def test_rejects_unauthenticated_request():
    assert TestClient(app).post('/v1/grade/mcq',json={'answers':{},'key':{}}).status_code==401
def test_rubric_and_csv():
    assert client.post('/v1/grade/rubric',json={'scores':{'quality':80,'evidence':90},'weights':{'quality':.5,'evidence':.5}}).json()['score']==85
    assert import_assignment_csv('assignment_id,learner_id,submitted_at\na,l,2026-01-01')[0]['learner_id']=='l'
