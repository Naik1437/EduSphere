import csv, io
from fastapi import FastAPI
from pydantic import BaseModel, Field
app=FastAPI(title='EduSphere Grading Utilities',version='0.1.0')
class McqRequest(BaseModel):
    answers: dict[str,str]
    key: dict[str,str]
class RubricRequest(BaseModel):
    scores: dict[str,float]=Field(min_length=1)
    weights: dict[str,float]=Field(min_length=1)
@app.get('/health')
def health():
    return {'status':'ok','service':'grading'}
@app.post('/v1/grade/mcq')
def grade_mcq(req:McqRequest):
    if not req.key: return {'score':0,'correct':0,'total':0}
    correct=sum(req.answers.get(q)==answer for q,answer in req.key.items())
    return {'correct':correct,'total':len(req.key),'score':round(correct/len(req.key)*100,2)}
@app.post('/v1/grade/rubric')
def grade_rubric(req:RubricRequest):
    total=sum(req.weights.values())
    if abs(total-1)>0.001: return {'error':'WEIGHTS_MUST_SUM_TO_ONE'}
    score=round(sum(req.scores.get(k,0)*w for k,w in req.weights.items()),2)
    return {'score':score,'max_score':100}
def import_assignment_csv(content:str):
    rows=list(csv.DictReader(io.StringIO(content))); required={'assignment_id','learner_id','submitted_at'}
    if rows and not required.issubset(rows[0]): raise ValueError('MISSING_COLUMNS')
    return rows

class AssignmentMetadata(BaseModel):
    assignment_id: str = Field(min_length=1, max_length=128)
    learner_id: str = Field(min_length=1, max_length=128)
    filename: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(ge=0, le=10485760)

class CertificateData(BaseModel):
    learner_name: str = Field(min_length=1, max_length=200)
    course_title: str = Field(min_length=1, max_length=200)
    certificate_number: str = Field(min_length=1, max_length=100)
    issued_at: str = Field(min_length=1, max_length=40)

def prepare_assignment_metadata(metadata: AssignmentMetadata):
    if '/' in metadata.filename or '\\' in metadata.filename or metadata.filename in ('.', '..'):
        raise ValueError('INVALID_FILENAME')
    return metadata.model_dump()

def prepare_certificate_data(data: CertificateData):
    return data.model_dump()
