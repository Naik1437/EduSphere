CREATE TABLE IF NOT EXISTS course_versions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE, version int NOT NULL, title text NOT NULL, description text NOT NULL, published boolean NOT NULL, changed_by uuid NOT NULL REFERENCES users(id), changed_at timestamptz NOT NULL DEFAULT now(), UNIQUE(course_id, version));
CREATE TABLE IF NOT EXISTS grade_history (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), attempt_id uuid NOT NULL REFERENCES attempts(id) ON DELETE CASCADE, assessor_id uuid NOT NULL REFERENCES users(id), score numeric(5,2) NOT NULL CHECK(score BETWEEN 0 AND 100), feedback text NOT NULL DEFAULT '', recorded_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS webhook_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider text NOT NULL, event_key text NOT NULL, payload jsonb NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processed','failed')), attempts int NOT NULL DEFAULT 0, last_error text, received_at timestamptz NOT NULL DEFAULT now(), processed_at timestamptz, UNIQUE(provider,event_key));
INSERT INTO course_versions(course_id,version,title,description,published,changed_by) SELECT id,1,title,description,published,owner_id FROM courses c WHERE NOT EXISTS(SELECT 1 FROM course_versions v WHERE v.course_id=c.id);
INSERT INTO grade_history(attempt_id,assessor_id,score,feedback,recorded_at) SELECT g.attempt_id,g.assessor_id,g.score,g.feedback,g.graded_at FROM grades g WHERE NOT EXISTS(SELECT 1 FROM grade_history h WHERE h.attempt_id=g.attempt_id AND h.recorded_at=g.graded_at);

CREATE OR REPLACE FUNCTION edusphere_record_course_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO course_versions(course_id,version,title,description,published,changed_by)
  VALUES (NEW.id,COALESCE((SELECT MAX(version)+1 FROM course_versions WHERE course_id=NEW.id),1),NEW.title,NEW.description,NEW.published,NEW.owner_id);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS courses_version_history ON courses;
CREATE TRIGGER courses_version_history AFTER INSERT OR UPDATE OF title,description,published ON courses
FOR EACH ROW EXECUTE FUNCTION edusphere_record_course_version();

CREATE OR REPLACE FUNCTION edusphere_lock_assessment_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'ASSESSMENT_VERSION_IMMUTABLE';
END $$;
DROP TRIGGER IF EXISTS assessment_versions_immutable ON assessment_versions;
CREATE TRIGGER assessment_versions_immutable BEFORE UPDATE OR DELETE ON assessment_versions
FOR EACH ROW EXECUTE FUNCTION edusphere_lock_assessment_version();
