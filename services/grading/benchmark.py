from time import perf_counter
from app import McqRequest, grade_mcq
sample=McqRequest(answers={'1':'A','2':'B'},key={'1':'A','2':'B'})
start=perf_counter()
for _ in range(10000):
    assert grade_mcq(sample)['score']==100
print(f'10000 deterministic MCQ checks passed in {perf_counter()-start:.3f}s')
