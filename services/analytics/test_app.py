from fastapi.testclient import TestClient
from app import app
client = TestClient(app)
def test_transparent_at_risk_indicator():
    r=client.post('/v1/analytics/course',json={'course_id':'c1','learners':[{'learner_id':'l1','completed_lessons':1,'total_lessons':10,'last_activity_days':20,'average_score':40}]})
    assert r.status_code==200 and r.json()['learners'][0]['risk_level']=='high'
def test_validation():
    assert client.post('/v1/analytics/course',json={'course_id':'','learners':[]}).status_code==422
