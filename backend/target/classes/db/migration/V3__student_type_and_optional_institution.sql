-- Add student_type split (INSIDE_INSTITUTE vs OUTSIDE_INSTITUTE)
-- Make institution / college name optional for all certificate categories

ALTER TABLE certificates
    ADD COLUMN student_type VARCHAR(30) NOT NULL DEFAULT 'INSIDE_INSTITUTE';

ALTER TABLE certificates
    ADD CONSTRAINT chk_certificates_student_type
    CHECK (student_type IN ('INSIDE_INSTITUTE', 'OUTSIDE_INSTITUTE'));

CREATE INDEX idx_certificates_student_type ON certificates(student_type);

ALTER TABLE certificates
    ALTER COLUMN institution DROP NOT NULL;
