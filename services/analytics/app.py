from typing import Literal
import os, secrets
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

app = FastAPI(title='EduSphere Learning Analytics', version='0.1.0')
@app.middleware('http')
async def authenticate(request: Request, call_next):
    if request.url.path != '/health':
        expected=os.getenv('SERVICE_TOKEN','')
        supplied=request.headers.get('x-service-token','')
        if not expected or not secrets.compare_digest(expected,supplied):
            return JSONResponse({'error':'UNAUTHORIZED'},status_code=401)
    return await call_next(request)

class LearnerProgress(BaseModel):
    learner_id: str = Field(min_length=1)
    completed_lessons: int = Field(ge=0)
    total_lessons: int = Field(gt=0)
    last_activity_days: int = Field(ge=0)
    average_score: float = Field(ge=0, le=100)

class AnalyticsRequest(BaseModel):
    course_id: str = Field(min_length=1)
    learners: list[LearnerProgress] = Field(min_length=1)

def risk(p: LearnerProgress) -> tuple[Literal['low','medium','high'], list[str]]:
    completion = p.completed_lessons / p.total_lessons
    reasons = []
    if p.last_activity_days >= 14: reasons.append('inactive_14_days')
    if completion < .35: reasons.append('completion_below_35_percent')
    if p.average_score < 50: reasons.append('average_score_below_50')
    level: Literal['low','medium','high'] = 'high' if len(reasons) >= 2 else ('medium' if reasons else 'low')
    return level, reasons

@app.get('/health')
def health():
    return {'status':'ok','service':'analytics'}

@app.post('/v1/analytics/course')
def course_analytics(req: AnalyticsRequest):
    rows=[]
    for learner in req.learners:
        level,reasons=risk(learner)
        rows.append({'learner_id':learner.learner_id,'completion_percent':round(learner.completed_lessons/learner.total_lessons*100,2),'average_score':learner.average_score,'at_risk':level!='low','risk_level':level,'reasons':reasons})
    return {'course_id':req.course_id,'learner_count':len(rows),'completion_percent':round(sum(x['completion_percent'] for x in rows)/len(rows),2),'cohort_average_score':round(sum(x['average_score'] for x in rows)/len(rows),2),'learners':rows}
