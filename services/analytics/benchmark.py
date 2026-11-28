from time import perf_counter
from app import LearnerProgress, risk
sample=LearnerProgress(learner_id='synthetic',completed_lessons=2,total_lessons=10,last_activity_days=20,average_score=40)
start=perf_counter()
for _ in range(10000):
    assert risk(sample)[0]=='high'
print(f'10000 risk checks passed in {perf_counter()-start:.3f}s')
