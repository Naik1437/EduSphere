import pytest
from app import AssignmentMetadata, CertificateData, prepare_assignment_metadata, prepare_certificate_data

def test_assignment_metadata_and_rejects_paths():
    assert prepare_assignment_metadata(AssignmentMetadata(assignment_id='a',learner_id='l',filename='work.pdf',size_bytes=12))['size_bytes']==12
    with pytest.raises(ValueError):
        prepare_assignment_metadata(AssignmentMetadata(assignment_id='a',learner_id='l',filename='../work.pdf',size_bytes=12))

def test_certificate_preparation():
    assert prepare_certificate_data(CertificateData(learner_name='A',course_title='C',certificate_number='EDU-1',issued_at='2026-01-01'))['course_title']=='C'
