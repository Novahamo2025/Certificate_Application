-- Seed Organization Settings (matching reference certificate layout)
INSERT INTO organization_settings (
    id,
    organization_name,
    legal_name,
    subtitle_text,
    cin,
    recognition_info,
    establishment_date,
    portal_status,
    signatory_name,
    signatory_title,
    public_base_url,
    show_top_badges
) VALUES (
    1,
    'Novahamo Technologies Pvt. Ltd.',
    'Novahamo Technologies Private Limited',
    'THIS CERTIFICATE IS PROUDLY PRESENTED BY',
    'U62090TN2025PTC183012',
    'DIPP229395',
    '06-08-2025',
    'Registered Organization',
    'S. Haritha',
    'Authorized Signatory',
    'http://localhost:5173',
    TRUE
);

-- Seed Core Certificate Categories
INSERT INTO certificate_categories (
    code, name, certificate_heading, completion_phrase, description_template, id_prefix, accent_color, is_active, display_order
) VALUES
(
    'INTERNSHIP',
    'Internship',
    'CERTIFICATE OF INTERNSHIP',
    'FOR SUCCESSFULLY COMPLETING INTERNSHIP ON',
    'In recognition of dedicated effort, professional conduct, and successful completion of the {programName} Internship conducted by {organizationName}.',
    'NHTI',
    '#0d4a3e',
    TRUE,
    1
),
(
    'COURSE_COMPLETION',
    'Course Completion',
    'CERTIFICATE OF COURSE COMPLETION',
    'FOR SUCCESSFULLY COMPLETING COURSE ON',
    'In recognition of consistent learning, practical excellence, and successful completion of the {programName} Course conducted by {organizationName}.',
    'NHTC',
    '#1d4e89',
    TRUE,
    2
),
(
    'PROJECT_COMPLETION',
    'Project Completion',
    'CERTIFICATE OF PROJECT COMPLETION',
    'FOR SUCCESSFULLY COMPLETING PROJECT ON',
    'In recognition of innovative problem solving, technical execution, and successful completion of the {programName} Project guided by {organizationName}.',
    'NHTP',
    '#8c6218',
    TRUE,
    3
),
(
    'WORKSHOP',
    'Workshop / Participation',
    'CERTIFICATE OF PARTICIPATION',
    'FOR SUCCESSFULLY PARTICIPATING ONE WEEK WORKSHOP ON',
    'In recognition of active participation and successful completion of the {programName} Workshop conducted by {organizationName}.',
    'NHTW',
    '#1a6b48',
    TRUE,
    4
);

-- Seed sequence counters so newly issued IDs follow the existing numbering cleanly
INSERT INTO certificate_sequences (prefix_year, last_value) VALUES
    ('NHTW26', 249),
    ('NHTI26', 101),
    ('NHTC26', 101),
    ('NHTP26', 101);

-- Seed sample certificates (including the reference photo example)
INSERT INTO certificates (
    certificate_code, verification_token, category_id,
    student_name, roll_number, student_email, institution, department,
    program_title, short_program_name, project_title, mentor_name, duration_label, grade,
    start_date, end_date, issue_date, status, scan_count
) VALUES
(
    'NHTW26249',
    'a3f9c4e1-7b2d-4c8a-9e10-010203042649',
    (SELECT id FROM certificate_categories WHERE code = 'WORKSHOP'),
    'PAVANI B',
    '24AK1A2584',
    'pavani.b@example.edu',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
    'Computer Science & Engineering',
    'ARTIFICIAL INTELLIGENCE (AI & DEVOPS)',
    'AI & DevOps',
    NULL,
    'S. Haritha',
    'One Week',
    NULL,
    DATE '2026-12-17',
    DATE '2026-12-23',
    DATE '2026-12-21',
    'ACTIVE',
    3
),
(
    'NHTI26101',
    'b4e8d2f0-6c1a-4b9c-8f21-010203041010',
    (SELECT id FROM certificate_categories WHERE code = 'INTERNSHIP'),
    'KARTHIK REDDY M',
    '23AK1A0542',
    'karthik.m@example.edu',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
    'Computer Science & Engineering',
    'FULL STACK JAVA & REACT DEVELOPMENT',
    'Full Stack Java & React',
    'Smart Campus Attendance & Analytics Portal',
    'R. Venkatesh',
    '8 Weeks',
    'A+',
    DATE '2026-10-01',
    DATE '2026-11-26',
    DATE '2026-11-28',
    'ACTIVE',
    5
),
(
    'NHTC26101',
    'c7a1f5b3-5d2e-4a7b-9c32-010203041020',
    (SELECT id FROM certificate_categories WHERE code = 'COURSE_COMPLETION'),
    'DIVYA SREE K',
    '24AK1A0419',
    'divya.k@example.edu',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
    'Electronics & Communication',
    'SPRING BOOT MICROSERVICES & POSTGRESQL',
    'Spring Boot & PostgreSQL',
    NULL,
    'S. Haritha',
    '6 Weeks',
    'Distinction',
    DATE '2026-09-15',
    DATE '2026-10-27',
    DATE '2026-10-30',
    'ACTIVE',
    2
),
(
    'NHTP26101',
    'd9b2e6c4-4e3f-4d6a-8b43-010203041030',
    (SELECT id FROM certificate_categories WHERE code = 'PROJECT_COMPLETION'),
    'ARJUN KUMAR N',
    '23AK1A0511',
    'arjun.n@example.edu',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
    'Artificial Intelligence & Data Science',
    'INTELLIGENT DOCUMENT VERIFICATION USING OCR',
    'Intelligent Document Verification',
    'QR-Signed Academic Credential Vault',
    'Dr. P. Lakshmi',
    '12 Weeks',
    'O (Outstanding)',
    DATE '2026-08-01',
    DATE '2026-10-24',
    DATE '2026-10-28',
    'ACTIVE',
    4
);
