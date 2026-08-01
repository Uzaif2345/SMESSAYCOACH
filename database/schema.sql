-- SMEssayCoach — PostgreSQL Schema
-- Owner: Adeena (Database)
-- Matches the data model in Project_Document_SM_Essay_Coach

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================================
-- PHASE 1: Core tables (build/verify these first)
-- ==========================================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    exam_type       VARCHAR(10) CHECK (exam_type IN ('CSS', 'PMS')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE prompt_categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    description     TEXT,
    parent_id       UUID REFERENCES prompt_categories(id) ON DELETE SET NULL
);

CREATE TABLE prompts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(255) NOT NULL,
    type            VARCHAR(10) NOT NULL CHECK (type IN ('essay', 'precis')),
    topic_category  UUID REFERENCES prompt_categories(id) ON DELETE SET NULL,
    year            INT,
    difficulty      VARCHAR(10) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    source_paper    VARCHAR(255),
    body_text       TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE submissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt_id       UUID NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
    type            VARCHAR(10) NOT NULL CHECK (type IN ('essay', 'precis')),
    content         TEXT NOT NULL,
    word_count      INT NOT NULL,
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_submissions_user_id ON submissions(user_id);
CREATE INDEX idx_submissions_prompt_id ON submissions(prompt_id);

-- ==========================================================
-- PHASE 2: Feedback (depends on submissions existing)
-- ==========================================================

CREATE TABLE feedback_reports (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id       UUID NOT NULL UNIQUE REFERENCES submissions(id) ON DELETE CASCADE,
    grammar_score       NUMERIC(5,2),
    structure_score     NUMERIC(5,2),
    argument_score      NUMERIC(5,2),
    vocabulary_score    NUMERIC(5,2),
    compression_score   NUMERIC(5,2), -- precis only, nullable
    overall_score       NUMERIC(5,2),
    feedback_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    generated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_feedback_submission_id ON feedback_reports(submission_id);

-- ==========================================================
-- PHASE 3: Progress, subscriptions, notifications
-- ==========================================================

CREATE TABLE progress_snapshots (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date                DATE NOT NULL DEFAULT CURRENT_DATE,
    average_score       NUMERIC(5,2),
    weak_areas_json     JSONB DEFAULT '[]'::jsonb,
    total_submissions   INT DEFAULT 0
);

CREATE INDEX idx_progress_user_id ON progress_snapshots(user_id);

CREATE TABLE subscriptions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_type           VARCHAR(50) NOT NULL DEFAULT 'free',
    credits_remaining   INT NOT NULL DEFAULT 2,
    expires_at          TIMESTAMPTZ
);

CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            VARCHAR(50) NOT NULL,
    message         TEXT NOT NULL,
    read            BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- ==========================================================
-- Rubric reference table (optional but useful for Admin — Rubric page)
-- ==========================================================

CREATE TABLE rubric_dimensions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_type VARCHAR(10) NOT NULL CHECK (submission_type IN ('essay', 'precis')),
    dimension_name  VARCHAR(100) NOT NULL,
    weight_percent  NUMERIC(5,2) NOT NULL,
    description     TEXT
);

-- Seed default rubric weights from the project document
INSERT INTO rubric_dimensions (submission_type, dimension_name, weight_percent, description) VALUES
('essay', 'Grammar & Language', 20, 'Grammar accuracy, sentence structure, vocabulary range'),
('essay', 'Structure & Organisation', 25, 'Clear introduction, logical flow, paragraphing, conclusion'),
('essay', 'Argument Quality', 30, 'Thesis strength, evidence use, critical analysis, depth'),
('essay', 'Relevance & Coverage', 15, 'Stays on topic, covers key aspects of the question'),
('essay', 'Presentation', 10, 'Readability, formatting, word-count compliance'),
('precis', 'Compression Accuracy', 30, 'Word count within allowed range (typically 1/3 of original)'),
('precis', 'Meaning Preservation', 35, 'Core ideas and arguments preserved faithfully'),
('precis', 'Grammar & Language', 20, 'Grammar accuracy, clear expression'),
('precis', 'Coherence', 15, 'Logical flow, readability as a standalone piece');
