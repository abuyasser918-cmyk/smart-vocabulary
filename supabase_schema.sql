-- ============================================================================
-- Smart Vocabulary (المفردات الذكية) - Supabase PostgreSQL Complete Schema
-- Auth Mode: Supabase Auth (Email OTP only, new signups disabled)
-- Security Model: Fail-Closed RLS bound strictly to authorized user_id + email
-- API Auto-Grant: Disabled -> All SCHEMA / TABLE / FUNCTION / SEQUENCE GRANTs are explicit
-- ============================================================================

BEGIN;

-- 1. Schemas & Strict Base Privileges
CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

GRANT USAGE ON SCHEMA public TO authenticated, service_role;

-- 2. Private Authorized Owner Registry (Hidden from PostgREST API)
CREATE TABLE IF NOT EXISTS private.authorized_owner (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

REVOKE ALL ON TABLE private.authorized_owner FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE private.authorized_owner TO service_role;

-- Bind the pre-created personal account automatically (fails loudly if missing)
DO $$
DECLARE
  v_uid UUID;
  v_email TEXT;
BEGIN
  SELECT id, LOWER(BTRIM(email))
    INTO v_uid, v_email
  FROM auth.users
  WHERE LOWER(BTRIM(email)) = 'abuyasser918@gmail.com'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authorized account abuyasser918@gmail.com was not found in auth.users. Create the user in Supabase Auth first before running this script.';
  END IF;

  INSERT INTO private.authorized_owner (user_id, email)
  VALUES (v_uid, v_email)
  ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email;
END $$;

-- Fail-Closed Authorization Helper evaluated by RLS & RPCs
CREATE OR REPLACE FUNCTION private.is_authorized_owner(p_row_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, public, auth, pg_temp
AS $$
  SELECT
    p_row_user_id IS NOT NULL
    AND auth.uid() IS NOT NULL
    AND auth.role() = 'authenticated'
    AND auth.uid() = p_row_user_id
    AND EXISTS (
      SELECT 1
      FROM private.authorized_owner o
      JOIN auth.users u ON u.id = o.user_id
      WHERE o.user_id = auth.uid()
        AND LOWER(COALESCE(auth.jwt() ->> 'email', '')) = LOWER(o.email)
        AND LOWER(COALESCE(u.email, '')) = LOWER(o.email)
        AND u.email_confirmed_at IS NOT NULL
        AND (u.banned_until IS NULL OR u.banned_until <= NOW())
    );
$$;

REVOKE ALL ON FUNCTION private.is_authorized_owner(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_authorized_owner(UUID) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.assert_authorized_owner()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = private, public, auth, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF NOT private.is_authorized_owner(v_uid) THEN
    RAISE EXCEPTION 'UNAUTHORIZED_ACCOUNT' USING ERRCODE = '42501';
  END IF;
  RETURN v_uid;
END;
$$;

REVOKE ALL ON FUNCTION private.assert_authorized_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.assert_authorized_owner() TO authenticated, service_role;

-- 3. Domain Helper Functions
CREATE OR REPLACE FUNCTION public.derive_word_overall_status(p_statuses TEXT[])
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  v_len INT := COALESCE(array_length(p_statuses, 1), 0);
  v_s TEXT;
  v_all_strong BOOLEAN := TRUE;
  v_all_unlearned BOOLEAN := TRUE;
  v_has_weak BOOLEAN := FALSE;
BEGIN
  IF v_len = 0 THEN
    RETURN 'غير متعلمة';
  END IF;

  FOREACH v_s IN ARRAY p_statuses LOOP
    IF v_s <> 'قوية' THEN
      v_all_strong := FALSE;
    END IF;
    IF v_s <> 'غير متعلمة' THEN
      v_all_unlearned := FALSE;
    END IF;
    IF v_s = 'ضعيفة' THEN
      v_has_weak := TRUE;
    END IF;
  END LOOP;

  IF v_all_strong THEN
    RETURN 'قوية';
  ELSIF v_all_unlearned THEN
    RETURN 'غير متعلمة';
  ELSIF v_has_weak THEN
    RETURN 'ضعيفة';
  ELSE
    RETURN 'قيد التعلم';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.derive_word_overall_status(TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.derive_word_overall_status(TEXT[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_valid_fsrs_config(p_cfg JSONB)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
  SELECT
    p_cfg IS NOT NULL
    AND jsonb_typeof(p_cfg) = 'object'
    AND (p_cfg ?& ARRAY[
      'requestRetention', 'maximumInterval', 'enableFuzz',
      'enableShortTerm', 'sessionMaxQuestions', 'newWordsPerDay'
    ])
    AND (p_cfg ->> 'requestRetention')::DOUBLE PRECISION BETWEEN 0.70 AND 0.97
    AND (p_cfg ->> 'maximumInterval')::INTEGER BETWEEN 30 AND 3650
    AND jsonb_typeof(p_cfg -> 'enableFuzz') = 'boolean'
    AND jsonb_typeof(p_cfg -> 'enableShortTerm') = 'boolean'
    AND (p_cfg ->> 'sessionMaxQuestions')::INTEGER BETWEEN 5 AND 100
    AND (p_cfg ->> 'newWordsPerDay')::INTEGER BETWEEN 1 AND 200;
$$;

REVOKE ALL ON FUNCTION public.is_valid_fsrs_config(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_valid_fsrs_config(JSONB) TO authenticated, service_role;

-- 4. Core Tables (13 App Tables + 1 Temporary Reverse-Sync Tombstone Table)

-- 4.1 App Settings
CREATE TABLE IF NOT EXISTS public.app_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ai_model TEXT NOT NULL DEFAULT 'openai/gpt-oss-120b' CHECK (ai_model IN (
    'openrouter/free',
    'z-ai/glm-5.3:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3.5-lightning:free',
    'nvidia/nemotron-3.5-super-vl:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'google/gemma-4-31b-it:free',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite'
  )),
  learning_language TEXT NOT NULL DEFAULT 'de' CHECK (char_length(learning_language) BETWEEN 2 AND 16),
  translation_language TEXT NOT NULL DEFAULT 'ar' CHECK (char_length(translation_language) BETWEEN 2 AND 16),
  proficiency_level TEXT NOT NULL DEFAULT 'A1' CHECK (proficiency_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  speech_language TEXT NOT NULL DEFAULT 'de-DE' CHECK (char_length(speech_language) BETWEEN 2 AND 20),
  voice_name TEXT NOT NULL DEFAULT '' CHECK (char_length(voice_name) <= 200),
  speech_rate DOUBLE PRECISION NOT NULL DEFAULT 1.0 CHECK (speech_rate BETWEEN 0.4 AND 2.0),
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  fsrs_config JSONB NOT NULL DEFAULT '{
    "requestRetention": 0.9,
    "maximumInterval": 365,
    "enableFuzz": true,
    "enableShortTerm": true,
    "sessionMaxQuestions": 20,
    "newWordsPerDay": 20
  }'::JSONB CHECK (public.is_valid_fsrs_config(fsrs_config)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.2 User Global Stats
CREATE TABLE IF NOT EXISTS public.user_stats (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_words INTEGER NOT NULL DEFAULT 0 CHECK (total_words >= 0),
  total_meanings INTEGER NOT NULL DEFAULT 0 CHECK (total_meanings >= 0),
  learned_words INTEGER NOT NULL DEFAULT 0 CHECK (learned_words >= 0),
  strong_words INTEGER NOT NULL DEFAULT 0 CHECK (strong_words >= 0),
  weak_words INTEGER NOT NULL DEFAULT 0 CHECK (weak_words >= 0),
  unlearned_words INTEGER NOT NULL DEFAULT 0 CHECK (unlearned_words >= 0),
  learning_words INTEGER NOT NULL DEFAULT 0 CHECK (learning_words >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.3 Daily Quota Tracker
CREATE TABLE IF NOT EXISTS public.daily_quotas (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  date_key TEXT NOT NULL CHECK (date_key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  new_meaning_ids TEXT[] NOT NULL DEFAULT '{}' CHECK (COALESCE(array_length(new_meaning_ids, 1), 0) <= 300),
  reviewed_meaning_ids TEXT[] NOT NULL DEFAULT '{}' CHECK (COALESCE(array_length(reviewed_meaning_ids, 1), 0) <= 500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.4 Folders
CREATE TABLE IF NOT EXISTS public.folders (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(BTRIM(name)) BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 300),
  is_studying BOOLEAN NOT NULL DEFAULT FALSE,
  total_words INTEGER NOT NULL DEFAULT 0 CHECK (total_words >= 0),
  learned_words INTEGER NOT NULL DEFAULT 0 CHECK (learned_words >= 0),
  strong_words INTEGER NOT NULL DEFAULT 0 CHECK (strong_words >= 0),
  weak_words INTEGER NOT NULL DEFAULT 0 CHECK (weak_words >= 0),
  unlearned_words INTEGER NOT NULL DEFAULT 0 CHECK (unlearned_words >= 0),
  learning_words INTEGER NOT NULL DEFAULT 0 CHECK (learning_words >= 0),
  due_words INTEGER NOT NULL DEFAULT 0 CHECK (due_words >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.5 Topics
CREATE TABLE IF NOT EXISTS public.topics (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(BTRIM(name)) BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 300),
  is_studying BOOLEAN NOT NULL DEFAULT FALSE,
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.6 Words (Deduplicated core vocabulary)
CREATE TABLE IF NOT EXISTS public.words (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  german_word TEXT NOT NULL CHECK (char_length(BTRIM(german_word)) BETWEEN 1 AND 120),
  normalized_word TEXT NOT NULL CHECK (char_length(BTRIM(normalized_word)) BETWEEN 1 AND 120),
  base_word TEXT NOT NULL CHECK (char_length(BTRIM(base_word)) BETWEEN 1 AND 120),
  part_of_speech TEXT NOT NULL CHECK (part_of_speech IN (
    'اسم', 'فعل', 'صفة', 'ظرف', 'حرف_جر', 'ضمير', 'أداة_ربط', 'تعبير', 'أخرى'
  )),
  article TEXT NOT NULL DEFAULT '' CHECK (char_length(article) <= 20),
  singular TEXT NOT NULL DEFAULT '' CHECK (char_length(singular) <= 120),
  plural TEXT NOT NULL DEFAULT '' CHECK (char_length(plural) <= 120),
  spelling_correction TEXT NOT NULL DEFAULT '' CHECK (char_length(spelling_correction) <= 120),
  input_language TEXT NOT NULL CHECK (input_language IN ('de', 'ar')),
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_words_user_norm_pos UNIQUE (user_id, normalized_word, part_of_speech)
);

-- 4.7 Verb Conjugations
CREATE TABLE IF NOT EXISTS public.verb_conjugations (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  infinitive TEXT NOT NULL CHECK (char_length(BTRIM(infinitive)) BETWEEN 1 AND 100),
  contextual_meaning TEXT NOT NULL CHECK (char_length(BTRIM(contextual_meaning)) BETWEEN 1 AND 200),
  verb_type TEXT NOT NULL CHECK (char_length(BTRIM(verb_type)) BETWEEN 1 AND 60),
  auxiliary TEXT NOT NULL CHECK (auxiliary IN ('haben', 'sein', 'haben/sein')),
  tenses JSONB NOT NULL,
  extra_forms JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.8 Meanings
CREATE TABLE IF NOT EXISTS public.meanings (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  word_id TEXT NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  arabic_translation TEXT NOT NULL CHECK (char_length(BTRIM(arabic_translation)) BETWEEN 1 AND 250),
  german_sentence TEXT NOT NULL DEFAULT '' CHECK (char_length(german_sentence) <= 500),
  arabic_sentence_translation TEXT NOT NULL DEFAULT '' CHECK (char_length(arabic_sentence_translation) <= 500),
  image_url TEXT NOT NULL DEFAULT '' CHECK (
    char_length(image_url) <= 1000 AND (image_url = '' OR image_url ~ '^https?://.+$')
  ),
  verb_conjugation_ids TEXT[] NOT NULL DEFAULT '{}' CHECK (COALESCE(array_length(verb_conjugation_ids, 1), 0) <= 15),
  learning_status TEXT NOT NULL DEFAULT 'غير متعلمة' CHECK (learning_status IN (
    'غير متعلمة', 'قيد التعلم', 'ضعيفة', 'قوية'
  )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.9 Word Links (Many-to-Many: Words <-> Folders / Topics)
CREATE TABLE IF NOT EXISTS public.word_links (
  id TEXT PRIMARY KEY CHECK (char_length(id) BETWEEN 1 AND 256 AND id ~ '^[a-zA-Z0-9_-]+$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id TEXT NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('مجلد', 'موضوع')),
  target_id TEXT NOT NULL CHECK (target_id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_word_links_unique UNIQUE (user_id, target_type, target_id, word_id)
);

-- 4.10 Learning States (1:1 per Meaning, holds FSRS card state)
CREATE TABLE IF NOT EXISTS public.learning_states (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id TEXT NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  meaning_id TEXT NOT NULL UNIQUE REFERENCES public.meanings(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'غير متعلمة' CHECK (status IN (
    'غير متعلمة', 'قيد التعلم', 'ضعيفة', 'قوية'
  )),
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fsrs_data JSONB NOT NULL,
  review_count INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  lapse_count INTEGER NOT NULL DEFAULT 0 CHECK (lapse_count >= 0),
  first_learned_day TEXT CHECK (first_learned_day IS NULL OR first_learned_day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  last_success_day TEXT CHECK (last_success_day IS NULL OR last_success_day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  success_days_count INTEGER NOT NULL DEFAULT 0 CHECK (success_days_count >= 0),
  passed_quiz_modes TEXT[] NOT NULL DEFAULT '{}' CHECK (COALESCE(array_length(passed_quiz_modes, 1), 0) <= 20),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.11 Review Logs (Immutable Audit Trail - preserved even if word/meaning is deleted)
CREATE TABLE IF NOT EXISTS public.review_logs (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id TEXT NOT NULL CHECK (word_id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  meaning_id TEXT NOT NULL CHECK (meaning_id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 4),
  previous_status TEXT NOT NULL CHECK (previous_status IN ('غير متعلمة', 'قيد التعلم', 'ضعيفة', 'قوية')),
  new_status TEXT NOT NULL CHECK (new_status IN ('غير متعلمة', 'قيد التعلم', 'ضعيفة', 'قوية')),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.12 Resumable Excel Import Jobs
CREATE TABLE IF NOT EXISTS public.import_jobs (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL CHECK (char_length(BTRIM(file_name)) BETWEEN 1 AND 200),
  sheet_name TEXT NOT NULL CHECK (char_length(BTRIM(sheet_name)) BETWEEN 1 AND 120),
  target_type TEXT NOT NULL CHECK (target_type IN ('مجلد', 'موضوع')),
  target_id TEXT NOT NULL CHECK (target_id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  status TEXT NOT NULL CHECK (status IN ('قيد_التجهيز', 'قيد_المعالجة', 'متوقف', 'مكتمل', 'فشل')),
  total_rows INTEGER NOT NULL DEFAULT 0 CHECK (total_rows >= 0),
  processed_rows INTEGER NOT NULL DEFAULT 0 CHECK (processed_rows >= 0),
  succeeded_rows INTEGER NOT NULL DEFAULT 0 CHECK (succeeded_rows >= 0),
  failed_rows INTEGER NOT NULL DEFAULT 0 CHECK (failed_rows >= 0),
  pending_rows JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (
    jsonb_typeof(pending_rows) = 'array' AND jsonb_array_length(pending_rows) <= 200
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.13 Grammar Progress
CREATE TABLE IF NOT EXISTS public.grammar_progress (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9_-]{1,160}$'),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL CHECK (lesson_id ~ '^[a-zA-Z0-9_-]{1,80}$'),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  best_score INTEGER NOT NULL DEFAULT 0 CHECK (best_score BETWEEN 0 AND 100),
  attempts_count INTEGER NOT NULL DEFAULT 0 CHECK (attempts_count >= 0),
  personal_notes TEXT NOT NULL DEFAULT '' CHECK (char_length(personal_notes) <= 500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_grammar_progress_user_lesson UNIQUE (user_id, lesson_id)
);

-- 4.14 Temporary Reverse-Sync Tombstones (Supports Safe Rollback to Firebase)
CREATE TABLE IF NOT EXISTS public.sync_tombstones (
  seq_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entity_table TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.15 Idempotent repair for PostgreSQL regex repetition bounds (>255) on existing tables
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.meanings'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%image_url%'
  LOOP
    EXECUTE format('ALTER TABLE public.meanings DROP CONSTRAINT %I;', r.conname);
  END LOOP;

  ALTER TABLE public.meanings
    ADD CONSTRAINT chk_meanings_image_url
    CHECK (char_length(image_url) <= 1000 AND (image_url = '' OR image_url ~ '^https?://.+$'));

  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.word_links'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%256%'
  LOOP
    EXECUTE format('ALTER TABLE public.word_links DROP CONSTRAINT %I;', r.conname);
  END LOOP;

  ALTER TABLE public.word_links
    ADD CONSTRAINT chk_word_links_id
    CHECK (char_length(id) BETWEEN 1 AND 256 AND id ~ '^[a-zA-Z0-9_-]+$');
END $$;

-- 5. Indexes (Uniqueness + Query Performance)
CREATE INDEX IF NOT EXISTS idx_folders_user_created ON public.folders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_topics_user_created ON public.topics (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_words_user_norm ON public.words (user_id, normalized_word);
CREATE INDEX IF NOT EXISTS idx_words_user_favorite ON public.words (user_id) WHERE is_favorite = TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_verb_conjugations_unique
  ON public.verb_conjugations (user_id, LOWER(infinitive), LOWER(contextual_meaning), auxiliary);
CREATE INDEX IF NOT EXISTS idx_verb_conjugations_user_inf
  ON public.verb_conjugations (user_id, LOWER(infinitive));

CREATE UNIQUE INDEX IF NOT EXISTS uq_meanings_word_translation
  ON public.meanings (user_id, word_id, LOWER(BTRIM(arabic_translation)));
CREATE INDEX IF NOT EXISTS idx_meanings_user_word ON public.meanings (user_id, word_id);
CREATE INDEX IF NOT EXISTS idx_meanings_user_weak
  ON public.meanings (user_id, word_id) WHERE learning_status = 'ضعيفة';

CREATE INDEX IF NOT EXISTS idx_word_links_target_order
  ON public.word_links (user_id, target_type, target_id, linked_at ASC, id ASC);
CREATE INDEX IF NOT EXISTS idx_word_links_user_word
  ON public.word_links (user_id, word_id);

CREATE INDEX IF NOT EXISTS idx_learning_states_due
  ON public.learning_states (user_id, next_review_at ASC)
  INCLUDE (word_id, meaning_id, status, review_count, lapse_count);
CREATE INDEX IF NOT EXISTS idx_learning_states_user_word
  ON public.learning_states (user_id, word_id);

CREATE INDEX IF NOT EXISTS idx_review_logs_user_date ON public.review_logs (user_id, reviewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_review_logs_meaning ON public.review_logs (meaning_id, reviewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_import_jobs_resumable
  ON public.import_jobs (user_id, target_type, target_id, created_at DESC)
  WHERE status <> 'مكتمل';

CREATE INDEX IF NOT EXISTS idx_sync_tombstones_deleted ON public.sync_tombstones (deleted_at DESC);

-- 6. Integrity, Immutability, Storage-Trim & Tombstone Triggers

-- 6.1 Validate polymorphic target_id on word_links
CREATE OR REPLACE FUNCTION public.validate_word_link_target()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.target_type = 'مجلد' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.folders f WHERE f.id = NEW.target_id AND f.user_id = NEW.user_id
    ) THEN
      RAISE EXCEPTION 'INVALID_FOLDER_TARGET' USING ERRCODE = '23503';
    END IF;
  ELSIF NEW.target_type = 'موضوع' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.topics t WHERE t.id = NEW.target_id AND t.user_id = NEW.user_id
    ) THEN
      RAISE EXCEPTION 'INVALID_TOPIC_TARGET' USING ERRCODE = '23503';
    END IF;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.words w WHERE w.id = NEW.word_id AND w.user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'INVALID_WORD_OWNER' USING ERRCODE = '23503';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_word_link_target ON public.word_links;
CREATE TRIGGER trg_validate_word_link_target
  BEFORE INSERT OR UPDATE ON public.word_links
  FOR EACH ROW EXECUTE FUNCTION public.validate_word_link_target();

-- 6.2 Validate verb_conjugation_ids ownership & existence on meanings
CREATE OR REPLACE FUNCTION public.validate_meaning_refs()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  v_missing INT;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.words w WHERE w.id = NEW.word_id AND w.user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'INVALID_MEANING_WORD_OWNER' USING ERRCODE = '23503';
  END IF;

  IF COALESCE(array_length(NEW.verb_conjugation_ids, 1), 0) > 0 THEN
    SELECT COUNT(*)
      INTO v_missing
    FROM unnest(NEW.verb_conjugation_ids) AS cid(id)
    JOIN public.verb_conjugations vc ON vc.id = cid.id
    WHERE vc.user_id <> NEW.user_id;

    IF v_missing > 0 THEN
      RAISE EXCEPTION 'INVALID_VERB_CONJUGATION_REF' USING ERRCODE = '23503';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_meaning_refs ON public.meanings;
CREATE TRIGGER trg_validate_meaning_refs
  BEFORE INSERT OR UPDATE ON public.meanings
  FOR EACH ROW EXECUTE FUNCTION public.validate_meaning_refs();

-- 6.3 Protect immutable identity & ownership columns on UPDATE
CREATE OR REPLACE FUNCTION public.protect_user_pk_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'IMMUTABLE_USER_ID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_id_user_created_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'IMMUTABLE_IDENTITY_OR_CREATED_AT' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.protect_id_user_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'IMMUTABLE_IDENTITY' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.prevent_review_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'REVIEW_LOGS_ARE_IMMUTABLE' USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_app_settings_immutable ON public.app_settings;
CREATE TRIGGER trg_app_settings_immutable BEFORE UPDATE ON public.app_settings FOR EACH ROW EXECUTE FUNCTION public.protect_user_pk_update();

DROP TRIGGER IF EXISTS trg_user_stats_immutable ON public.user_stats;
CREATE TRIGGER trg_user_stats_immutable BEFORE UPDATE ON public.user_stats FOR EACH ROW EXECUTE FUNCTION public.protect_user_pk_update();

DROP TRIGGER IF EXISTS trg_daily_quotas_immutable ON public.daily_quotas;
CREATE TRIGGER trg_daily_quotas_immutable BEFORE UPDATE ON public.daily_quotas FOR EACH ROW EXECUTE FUNCTION public.protect_user_pk_update();

DROP TRIGGER IF EXISTS trg_folders_immutable ON public.folders;
CREATE TRIGGER trg_folders_immutable BEFORE UPDATE ON public.folders FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_topics_immutable ON public.topics;
CREATE TRIGGER trg_topics_immutable BEFORE UPDATE ON public.topics FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_words_immutable ON public.words;
CREATE TRIGGER trg_words_immutable BEFORE UPDATE ON public.words FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_meanings_immutable ON public.meanings;
CREATE TRIGGER trg_meanings_immutable BEFORE UPDATE ON public.meanings FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_import_jobs_immutable ON public.import_jobs;
CREATE TRIGGER trg_import_jobs_immutable BEFORE UPDATE ON public.import_jobs FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_verb_conjugations_immutable ON public.verb_conjugations;
CREATE TRIGGER trg_verb_conjugations_immutable BEFORE UPDATE ON public.verb_conjugations FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_created_update();

DROP TRIGGER IF EXISTS trg_learning_states_immutable ON public.learning_states;
CREATE TRIGGER trg_learning_states_immutable BEFORE UPDATE ON public.learning_states FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_update();

DROP TRIGGER IF EXISTS trg_grammar_progress_immutable ON public.grammar_progress;
CREATE TRIGGER trg_grammar_progress_immutable BEFORE UPDATE ON public.grammar_progress FOR EACH ROW EXECUTE FUNCTION public.protect_id_user_update();

DROP TRIGGER IF EXISTS trg_review_logs_no_mutate ON public.review_logs;
CREATE TRIGGER trg_review_logs_no_mutate BEFORE UPDATE OR DELETE ON public.review_logs FOR EACH ROW EXECUTE FUNCTION public.prevent_review_log_mutation();

-- 6.4 Trim completed import_jobs pending_rows automatically to save DB storage
CREATE OR REPLACE FUNCTION public.trim_completed_import_job()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.status = 'مكتمل' THEN
    NEW.pending_rows := '[]'::JSONB;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_trim_completed_import_job ON public.import_jobs;
CREATE TRIGGER trg_trim_completed_import_job
  BEFORE INSERT OR UPDATE ON public.import_jobs
  FOR EACH ROW EXECUTE FUNCTION public.trim_completed_import_job();

-- 6.5 Reverse-Sync Tombstone Logger (records deletions for safe rollback to Firebase)
CREATE OR REPLACE FUNCTION private.record_sync_tombstone()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = private, public, pg_temp
AS $$
BEGIN
  INSERT INTO public.sync_tombstones (entity_table, entity_id, user_id)
  VALUES (TG_TABLE_NAME, OLD.id, OLD.user_id);
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_tombstone_folders ON public.folders;
CREATE TRIGGER trg_tombstone_folders AFTER DELETE ON public.folders FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_topics ON public.topics;
CREATE TRIGGER trg_tombstone_topics AFTER DELETE ON public.topics FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_words ON public.words;
CREATE TRIGGER trg_tombstone_words AFTER DELETE ON public.words FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_meanings ON public.meanings;
CREATE TRIGGER trg_tombstone_meanings AFTER DELETE ON public.meanings FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_word_links ON public.word_links;
CREATE TRIGGER trg_tombstone_word_links AFTER DELETE ON public.word_links FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_learning_states ON public.learning_states;
CREATE TRIGGER trg_tombstone_learning_states AFTER DELETE ON public.learning_states FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_verb_conjugations ON public.verb_conjugations;
CREATE TRIGGER trg_tombstone_verb_conjugations AFTER DELETE ON public.verb_conjugations FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_import_jobs ON public.import_jobs;
CREATE TRIGGER trg_tombstone_import_jobs AFTER DELETE ON public.import_jobs FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

DROP TRIGGER IF EXISTS trg_tombstone_grammar_progress ON public.grammar_progress;
CREATE TRIGGER trg_tombstone_grammar_progress AFTER DELETE ON public.grammar_progress FOR EACH ROW EXECUTE FUNCTION private.record_sync_tombstone();

-- 7. Enable & Force Row-Level Security (RLS) on All 14 Tables
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;      ALTER TABLE public.app_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;        ALTER TABLE public.user_stats FORCE ROW LEVEL SECURITY;
ALTER TABLE public.daily_quotas ENABLE ROW LEVEL SECURITY;      ALTER TABLE public.daily_quotas FORCE ROW LEVEL SECURITY;
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;           ALTER TABLE public.folders FORCE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;            ALTER TABLE public.topics FORCE ROW LEVEL SECURITY;
ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;             ALTER TABLE public.words FORCE ROW LEVEL SECURITY;
ALTER TABLE public.verb_conjugations ENABLE ROW LEVEL SECURITY; ALTER TABLE public.verb_conjugations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.meanings ENABLE ROW LEVEL SECURITY;          ALTER TABLE public.meanings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.word_links ENABLE ROW LEVEL SECURITY;        ALTER TABLE public.word_links FORCE ROW LEVEL SECURITY;
ALTER TABLE public.learning_states ENABLE ROW LEVEL SECURITY;   ALTER TABLE public.learning_states FORCE ROW LEVEL SECURITY;
ALTER TABLE public.review_logs ENABLE ROW LEVEL SECURITY;       ALTER TABLE public.review_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.import_jobs ENABLE ROW LEVEL SECURITY;       ALTER TABLE public.import_jobs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.grammar_progress ENABLE ROW LEVEL SECURITY;  ALTER TABLE public.grammar_progress FORCE ROW LEVEL SECURITY;
ALTER TABLE public.sync_tombstones ENABLE ROW LEVEL SECURITY;   ALTER TABLE public.sync_tombstones FORCE ROW LEVEL SECURITY;

-- Policies (Explicit SELECT / INSERT / UPDATE / DELETE bound to private.is_authorized_owner)
DO $$
DECLARE
  v_tbl TEXT;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY[
    'app_settings', 'user_stats', 'daily_quotas'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS p_select ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_select ON public.%I FOR SELECT TO authenticated USING (private.is_authorized_owner(user_id));', v_tbl);
    EXECUTE format('DROP POLICY IF EXISTS p_insert ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_insert ON public.%I FOR INSERT TO authenticated WITH CHECK (private.is_authorized_owner(user_id));', v_tbl);
    EXECUTE format('DROP POLICY IF EXISTS p_update ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_update ON public.%I FOR UPDATE TO authenticated USING (private.is_authorized_owner(user_id)) WITH CHECK (private.is_authorized_owner(user_id));', v_tbl);
  END LOOP;

  FOREACH v_tbl IN ARRAY ARRAY[
    'folders', 'topics', 'words', 'verb_conjugations', 'meanings',
    'word_links', 'learning_states', 'import_jobs', 'grammar_progress'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS p_select ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_select ON public.%I FOR SELECT TO authenticated USING (private.is_authorized_owner(user_id));', v_tbl);
    EXECUTE format('DROP POLICY IF EXISTS p_insert ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_insert ON public.%I FOR INSERT TO authenticated WITH CHECK (private.is_authorized_owner(user_id));', v_tbl);
    EXECUTE format('DROP POLICY IF EXISTS p_update ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_update ON public.%I FOR UPDATE TO authenticated USING (private.is_authorized_owner(user_id)) WITH CHECK (private.is_authorized_owner(user_id));', v_tbl);
    EXECUTE format('DROP POLICY IF EXISTS p_delete ON public.%I;', v_tbl);
    EXECUTE format('CREATE POLICY p_delete ON public.%I FOR DELETE TO authenticated USING (private.is_authorized_owner(user_id));', v_tbl);
  END LOOP;

  -- Immutable review_logs: SELECT & INSERT only
  DROP POLICY IF EXISTS p_select ON public.review_logs;
  CREATE POLICY p_select ON public.review_logs FOR SELECT TO authenticated USING (private.is_authorized_owner(user_id));
  DROP POLICY IF EXISTS p_insert ON public.review_logs;
  CREATE POLICY p_insert ON public.review_logs FOR INSERT TO authenticated WITH CHECK (private.is_authorized_owner(user_id));

  -- sync_tombstones: readable by authorized owner/service_role, never directly writable by client
  DROP POLICY IF EXISTS p_select ON public.sync_tombstones;
  CREATE POLICY p_select ON public.sync_tombstones FOR SELECT TO authenticated USING (private.is_authorized_owner(user_id));
END $$;

-- 8. Read & Aggregation RPC Functions (Zero 2500/30 Limits, DB-Side Computation)

-- 8.1 Fetch folders with live SQL due_words counts
CREATE OR REPLACE FUNCTION public.rpc_get_folders_with_due(
  p_end_of_today TIMESTAMPTZ DEFAULT (date_trunc('day', NOW()) + INTERVAL '1 day - 1 millisecond')
)
RETURNS TABLE (
  id TEXT,
  user_id UUID,
  name TEXT,
  description TEXT,
  is_studying BOOLEAN,
  total_words INTEGER,
  learned_words INTEGER,
  strong_words INTEGER,
  weak_words INTEGER,
  unlearned_words INTEGER,
  learning_words INTEGER,
  due_words INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
BEGIN
  RETURN QUERY
  SELECT
    f.id, f.user_id, f.name, f.description, f.is_studying,
    f.total_words, f.learned_words, f.strong_words, f.weak_words,
    f.unlearned_words, f.learning_words,
    COALESCE((
      SELECT COUNT(DISTINCT ls.word_id)::INTEGER
      FROM public.word_links wl
      JOIN public.learning_states ls
        ON ls.user_id = v_uid AND ls.word_id = wl.word_id
      WHERE wl.user_id = v_uid
        AND wl.target_type = 'مجلد'
        AND wl.target_id = f.id
        AND ls.review_count > 0
        AND ls.next_review_at <= p_end_of_today
    ), 0) AS due_words,
    f.created_at, f.updated_at
  FROM public.folders f
  WHERE f.user_id = v_uid
  ORDER BY f.created_at DESC;
END;
$$;

-- 8.2 Home Dashboard Aggregated Bundle (replaces downloading thousands of docs)
CREATE OR REPLACE FUNCTION public.rpc_get_home_dashboard_bundle(
  p_new_words_per_day INTEGER DEFAULT 20,
  p_session_max_questions INTEGER DEFAULT 20,
  p_preview_limit INTEGER DEFAULT 15,
  p_now TIMESTAMPTZ DEFAULT NOW(),
  p_start_of_today TIMESTAMPTZ DEFAULT date_trunc('day', NOW()),
  p_end_of_today TIMESTAMPTZ DEFAULT (date_trunc('day', NOW()) + INTERVAL '1 day - 1 millisecond'),
  p_today_key TEXT DEFAULT to_char(NOW(), 'YYYY-MM-DD')
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_daily_limit INT := GREATEST(1, COALESCE(p_new_words_per_day, 20));
  v_review_limit INT := GREATEST(v_daily_limit, GREATEST(1, COALESCE(p_session_max_questions, v_daily_limit)));
  v_preview_limit INT := GREATEST(0, COALESCE(p_preview_limit, 15));

  v_new_ids TEXT[] := '{}';
  v_reviewed_ids TEXT[] := '{}';
  v_used_today_count INT := 0;
  v_used_review_count INT := 0;
  v_rem_new_quota INT := 0;
  v_rem_review_quota INT := 0;

  v_stats JSONB;
  v_active_targets JSONB;
  v_active_folders_count INT := 0;
  v_total_folders_count INT := 0;
  v_active_topics_count INT := 0;
  v_total_topics_count INT := 0;

  v_total_target_meanings INT := 0;
  v_overdue_count INT := 0;
  v_due_now_count INT := 0;
  v_same_day_count INT := 0;
  v_unlearned_count INT := 0;
  v_scheduled_due_total INT := 0;
  v_allowed_sched_count INT := 0;
  v_allowed_new_count INT := 0;
  v_daily_total_count INT := 0;

  v_daily_words_count INT := 0;
  v_sched_words_count INT := 0;
  v_daily_sources JSONB := '[]'::JSONB;
  v_sched_sources JSONB := '[]'::JSONB;
  v_daily_items JSONB := '[]'::JSONB;
  v_sched_items JSONB := '[]'::JSONB;
BEGIN
  -- 1) Daily quota merged with first_learned_day = todayKey
  SELECT
    CASE WHEN dq.date_key = p_today_key THEN COALESCE(dq.new_meaning_ids, '{}') ELSE '{}' END,
    CASE WHEN dq.date_key = p_today_key THEN COALESCE(dq.reviewed_meaning_ids, '{}') ELSE '{}' END
  INTO v_new_ids, v_reviewed_ids
  FROM public.daily_quotas dq
  WHERE dq.user_id = v_uid;

  SELECT COALESCE(array_agg(DISTINCT m_id), '{}')
    INTO v_new_ids
  FROM (
    SELECT unnest(COALESCE(v_new_ids, '{}')) AS m_id
    UNION
    SELECT ls.meaning_id AS m_id
    FROM public.learning_states ls
    WHERE ls.user_id = v_uid AND ls.first_learned_day = p_today_key
  ) merged;

  v_used_today_count := COALESCE(array_length(v_new_ids, 1), 0);
  v_used_review_count := COALESCE(array_length(v_reviewed_ids, 1), 0);
  v_rem_new_quota := GREATEST(0, v_daily_limit - v_used_today_count);
  v_rem_review_quota := GREATEST(0, v_review_limit - v_used_review_count);

  -- 2) Folder/topic summary
  SELECT
    COUNT(*) FILTER (WHERE is_studying),
    COUNT(*)
  INTO v_active_folders_count, v_total_folders_count
  FROM public.folders WHERE user_id = v_uid;

  SELECT
    COUNT(*) FILTER (WHERE is_studying),
    COUNT(*)
  INTO v_active_topics_count, v_total_topics_count
  FROM public.topics WHERE user_id = v_uid;

  SELECT COALESCE(jsonb_agg(t ORDER BY t->>'type', t->>'name'), '[]'::JSONB)
  INTO v_active_targets
  FROM (
    SELECT jsonb_build_object('type', 'مجلد', 'id', f.id, 'name', f.name) AS t
    FROM public.folders f WHERE f.user_id = v_uid AND f.is_studying = TRUE
    UNION ALL
    SELECT jsonb_build_object('type', 'موضوع', 'id', tp.id, 'name', tp.name) AS t
    FROM public.topics tp WHERE tp.user_id = v_uid AND tp.is_studying = TRUE
  ) sub;

  -- 3) Active word pool + exact stats + daily buckets in one SQL CTE pipeline
  CREATE TEMP TABLE IF NOT EXISTS _tmp_home_pool (
    word_id TEXT,
    meaning_id TEXT,
    learning_status TEXT,
    review_count INT,
    next_review_at TIMESTAMPTZ,
    bucket TEXT,
    sort_ts TIMESTAMPTZ
  ) ON COMMIT DROP;
  TRUNCATE TABLE _tmp_home_pool;

  INSERT INTO _tmp_home_pool (word_id, meaning_id, learning_status, review_count, next_review_at, bucket, sort_ts)
  WITH active_words AS (
    SELECT DISTINCT wl.word_id
    FROM public.word_links wl
    LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid
    LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid
    WHERE wl.user_id = v_uid
      AND (f.is_studying = TRUE OR t.is_studying = TRUE)
  )
  SELECT
    m.word_id,
    m.id AS meaning_id,
    m.learning_status,
    COALESCE(ls.review_count, 0) AS review_count,
    COALESCE(ls.next_review_at, m.created_at) AS next_review_at,
    CASE
      WHEN COALESCE(ls.review_count, 0) <= 0 THEN 'unlearned'
      WHEN ls.next_review_at < p_start_of_today THEN 'overdue'
      WHEN ls.next_review_at <= p_now THEN 'due_now'
      WHEN ls.next_review_at <= p_end_of_today THEN 'same_day'
      ELSE 'future'
    END AS bucket,
    CASE
      WHEN COALESCE(ls.review_count, 0) <= 0 THEN COALESCE(ls.next_review_at, ls.updated_at, m.created_at)
      ELSE ls.next_review_at
    END AS sort_ts
  FROM active_words aw
  JOIN public.meanings m ON m.word_id = aw.word_id AND m.user_id = v_uid
  LEFT JOIN public.learning_states ls ON ls.meaning_id = m.id AND ls.user_id = v_uid;

  -- Word-level aggregated stats (across ALL active words, no limit)
  WITH word_statuses AS (
    SELECT
      p.word_id,
      COUNT(*) AS m_cnt,
      public.derive_word_overall_status(array_agg(p.learning_status)) AS overall_status
    FROM _tmp_home_pool p
    GROUP BY p.word_id
  )
  SELECT jsonb_build_object(
    'recordType', 'إحصائيات',
    'userId', v_uid,
    'totalWords', COUNT(*),
    'totalMeanings', COALESCE(SUM(m_cnt), 0),
    'learnedWords', COUNT(*) FILTER (WHERE overall_status IN ('قوية', 'ضعيفة', 'قيد التعلم')),
    'strongWords', COUNT(*) FILTER (WHERE overall_status = 'قوية'),
    'weakWords', COUNT(*) FILTER (WHERE overall_status = 'ضعيفة'),
    'unlearnedWords', COUNT(*) FILTER (WHERE overall_status = 'غير متعلمة'),
    'learningWords', COUNT(*) FILTER (WHERE overall_status = 'قيد التعلم')
  )
  INTO v_stats
  FROM word_statuses;

  SELECT
    COUNT(*),
    COUNT(*) FILTER (WHERE bucket = 'overdue'),
    COUNT(*) FILTER (WHERE bucket = 'due_now'),
    COUNT(*) FILTER (WHERE bucket = 'same_day'),
    COUNT(*) FILTER (WHERE bucket = 'unlearned')
  INTO v_total_target_meanings, v_overdue_count, v_due_now_count, v_same_day_count, v_unlearned_count
  FROM _tmp_home_pool;

  v_scheduled_due_total := v_overdue_count + v_due_now_count + v_same_day_count;
  v_allowed_sched_count := LEAST(v_overdue_count + v_due_now_count, v_rem_review_quota);
  v_allowed_new_count := LEAST(v_unlearned_count, v_rem_new_quota);
  v_daily_total_count := v_allowed_sched_count + v_same_day_count + v_allowed_new_count;

  -- Build daily queue & scheduled-only queue for exact counts + sourceSummary + previewLimit items
  CREATE TEMP TABLE IF NOT EXISTS _tmp_daily_q (
    ord_group INT,
    sort_ts TIMESTAMPTZ,
    word_id TEXT,
    meaning_id TEXT,
    review_count INT,
    next_review_at TIMESTAMPTZ
  ) ON COMMIT DROP;
  TRUNCATE TABLE _tmp_daily_q;

  INSERT INTO _tmp_daily_q
  (SELECT 1, sort_ts, word_id, meaning_id, review_count, next_review_at
   FROM _tmp_home_pool WHERE bucket IN ('overdue', 'due_now')
   ORDER BY sort_ts ASC, meaning_id ASC LIMIT v_rem_review_quota)
  UNION ALL
  (SELECT 2, sort_ts, word_id, meaning_id, review_count, next_review_at
   FROM _tmp_home_pool WHERE bucket = 'same_day')
  UNION ALL
  (SELECT 3, sort_ts, word_id, meaning_id, review_count, next_review_at
   FROM _tmp_home_pool WHERE bucket = 'unlearned'
   ORDER BY sort_ts ASC, meaning_id ASC LIMIT v_rem_new_quota);

  SELECT COUNT(DISTINCT word_id) INTO v_daily_words_count FROM _tmp_daily_q;
  SELECT COUNT(DISTINCT word_id) INTO v_sched_words_count FROM _tmp_home_pool WHERE bucket IN ('overdue', 'due_now', 'same_day');

  -- Source summaries & preview items (daily)
  IF v_preview_limit > 0 AND v_daily_total_count > 0 THEN
    WITH active_sources AS (
      SELECT wl.word_id, wl.target_type AS type, wl.target_id AS id,
             COALESCE(f.name, t.name) AS name
      FROM public.word_links wl
      LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid AND f.is_studying = TRUE
      LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid AND t.is_studying = TRUE
      WHERE wl.user_id = v_uid AND (f.id IS NOT NULL OR t.id IS NOT NULL)
    ),
    top_words AS (
      SELECT DISTINCT word_id FROM _tmp_daily_q LIMIT 120
    )
    SELECT COALESCE(jsonb_agg(row_obj ORDER BY cnt DESC), '[]'::JSONB)
    INTO v_daily_sources
    FROM (
      SELECT
        jsonb_build_object('type', s.type, 'id', s.id, 'name', s.name, 'count', COUNT(DISTINCT tw.word_id)) AS row_obj,
        COUNT(DISTINCT tw.word_id) AS cnt
      FROM top_words tw
      JOIN active_sources s ON s.word_id = tw.word_id
      GROUP BY s.type, s.id, s.name
    ) agg;

    WITH active_sources AS (
      SELECT wl.word_id, wl.target_type AS type, wl.target_id AS id,
             COALESCE(f.name, t.name) AS name
      FROM public.word_links wl
      LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid AND f.is_studying = TRUE
      LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid AND t.is_studying = TRUE
      WHERE wl.user_id = v_uid AND (f.id IS NOT NULL OR t.id IS NOT NULL)
    ),
    preview_rows AS (
      SELECT * FROM _tmp_daily_q ORDER BY ord_group ASC, sort_ts ASC, meaning_id ASC LIMIT v_preview_limit
    )
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'wordId', w.id,
      'meaningId', m.id,
      'germanWord', w.german_word,
      'article', w.article,
      'arabicTranslation', m.arabic_translation,
      'partOfSpeech', w.part_of_speech,
      'learningStatus', m.learning_status,
      'reviewCount', pr.review_count,
      'nextReviewAtMs', FLOOR(EXTRACT(EPOCH FROM pr.next_review_at) * 1000),
      'sources', COALESCE((SELECT jsonb_agg(jsonb_build_object('type', s.type, 'id', s.id, 'name', s.name)) FROM active_sources s WHERE s.word_id = w.id), '[]'::JSONB)
    ) ORDER BY pr.ord_group ASC, pr.sort_ts ASC, pr.meaning_id ASC), '[]'::JSONB)
    INTO v_daily_items
    FROM preview_rows pr
    JOIN public.words w ON w.id = pr.word_id AND w.user_id = v_uid
    JOIN public.meanings m ON m.id = pr.meaning_id AND m.user_id = v_uid;
  END IF;

  -- Source summaries & preview items (scheduled_only)
  IF v_preview_limit > 0 AND v_scheduled_due_total > 0 THEN
    WITH active_sources AS (
      SELECT wl.word_id, wl.target_type AS type, wl.target_id AS id,
             COALESCE(f.name, t.name) AS name
      FROM public.word_links wl
      LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid AND f.is_studying = TRUE
      LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid AND t.is_studying = TRUE
      WHERE wl.user_id = v_uid AND (f.id IS NOT NULL OR t.id IS NOT NULL)
    ),
    sched_top AS (
      SELECT DISTINCT word_id FROM _tmp_home_pool WHERE bucket IN ('overdue', 'due_now', 'same_day') LIMIT 120
    )
    SELECT COALESCE(jsonb_agg(row_obj ORDER BY cnt DESC), '[]'::JSONB)
    INTO v_sched_sources
    FROM (
      SELECT
        jsonb_build_object('type', s.type, 'id', s.id, 'name', s.name, 'count', COUNT(DISTINCT st.word_id)) AS row_obj,
        COUNT(DISTINCT st.word_id) AS cnt
      FROM sched_top st
      JOIN active_sources s ON s.word_id = st.word_id
      GROUP BY s.type, s.id, s.name
    ) agg;

    WITH active_sources AS (
      SELECT wl.word_id, wl.target_type AS type, wl.target_id AS id,
             COALESCE(f.name, t.name) AS name
      FROM public.word_links wl
      LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid AND f.is_studying = TRUE
      LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid AND t.is_studying = TRUE
      WHERE wl.user_id = v_uid AND (f.id IS NOT NULL OR t.id IS NOT NULL)
    ),
    preview_sched AS (
      SELECT word_id, meaning_id, review_count, next_review_at, sort_ts
      FROM _tmp_home_pool
      WHERE bucket IN ('overdue', 'due_now', 'same_day')
      ORDER BY sort_ts ASC, meaning_id ASC
      LIMIT v_preview_limit
    )
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'wordId', w.id,
      'meaningId', m.id,
      'germanWord', w.german_word,
      'article', w.article,
      'arabicTranslation', m.arabic_translation,
      'partOfSpeech', w.part_of_speech,
      'learningStatus', m.learning_status,
      'reviewCount', ps.review_count,
      'nextReviewAtMs', FLOOR(EXTRACT(EPOCH FROM ps.next_review_at) * 1000),
      'sources', COALESCE((SELECT jsonb_agg(jsonb_build_object('type', s.type, 'id', s.id, 'name', s.name)) FROM active_sources s WHERE s.word_id = w.id), '[]'::JSONB)
    ) ORDER BY ps.sort_ts ASC, ps.meaning_id ASC), '[]'::JSONB)
    INTO v_sched_items
    FROM preview_sched ps
    JOIN public.words w ON w.id = ps.word_id AND w.user_id = v_uid
    JOIN public.meanings m ON m.id = ps.meaning_id AND m.user_id = v_uid;
  END IF;

  RETURN jsonb_build_object(
    'stats', COALESCE(v_stats, jsonb_build_object(
      'recordType', 'إحصائيات', 'userId', v_uid,
      'totalWords', 0, 'totalMeanings', 0, 'learnedWords', 0,
      'strongWords', 0, 'weakWords', 0, 'unlearnedWords', 0, 'learningWords', 0
    )),
    'quotaState', jsonb_build_object(
      'newMeaningIds', to_jsonb(v_new_ids),
      'reviewedMeaningIds', to_jsonb(v_reviewed_ids)
    ),
    'activeStudySummary', jsonb_build_object(
      'activeFoldersCount', v_active_folders_count,
      'totalFoldersCount', v_total_folders_count,
      'activeTopicsCount', v_active_topics_count,
      'totalTopicsCount', v_total_topics_count,
      'activeTargets', v_active_targets
    ),
    'meta', jsonb_build_object(
      'totalTargetMeanings', v_total_target_meanings,
      'overdueCount', v_overdue_count,
      'dueNowCount', v_due_now_count,
      'sameDayPendingCount', v_same_day_count,
      'scheduledDueTotal', v_scheduled_due_total,
      'carriedOverReviewCount', v_overdue_count,
      'dueTodayScheduledCount', v_due_now_count,
      'dailyReviewLimit', v_review_limit,
      'usedReviewTodayCount', v_used_review_count,
      'remainingReviewQuota', v_rem_review_quota,
      'scheduledInTodayPlanCount', v_allowed_sched_count + v_same_day_count,
      'deferredBacklogReviewCount', GREATEST(0, (v_overdue_count + v_due_now_count) - v_allowed_sched_count),
      'totalUnlearnedInTarget', v_unlearned_count,
      'newWordsPerDay', v_daily_limit,
      'usedTodayGlobalCount', v_used_today_count,
      'remainingNewQuota', v_rem_new_quota,
      'availableNewTodayCount', v_allowed_new_count,
      'totalDailyQueueCount', v_daily_total_count
    ),
    'dailyOverview', jsonb_build_object(
      'totalDueMeanings', v_daily_total_count,
      'scheduledDueMeanings', v_scheduled_due_total,
      'newDueMeanings', v_allowed_new_count,
      'totalDueWords', v_daily_words_count,
      'scheduledDueWords', v_sched_words_count,
      'sourceSummary', v_daily_sources,
      'items', v_daily_items
    ),
    'scheduledOverview', jsonb_build_object(
      'totalDueMeanings', v_daily_total_count,
      'scheduledDueMeanings', v_scheduled_due_total,
      'newDueMeanings', v_allowed_new_count,
      'totalDueWords', v_daily_words_count,
      'scheduledDueWords', v_sched_words_count,
      'sourceSummary', v_sched_sources,
      'items', v_sched_items
    )
  );
END;
$$;

-- 8.3 Paginated Words for Folder/Topic (25 rows/page via SQL JOIN, zero chunking)
CREATE OR REPLACE FUNCTION public.rpc_get_words_page_for_target(
  p_target_type TEXT,
  p_target_id TEXT,
  p_page_size INTEGER DEFAULT 25,
  p_offset INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_limit INT := GREATEST(1, COALESCE(p_page_size, 25));
  v_offset INT := GREATEST(0, COALESCE(p_offset, 0));
  v_total INT := 0;
  v_items JSONB := '[]'::JSONB;
  v_page_count INT := 0;
BEGIN
  SELECT COUNT(*)
  INTO v_total
  FROM public.word_links wl
  WHERE wl.user_id = v_uid
    AND wl.target_type = p_target_type
    AND wl.target_id = p_target_id;

  WITH page_links AS (
    SELECT wl.id AS link_id, wl.word_id, wl.linked_at
    FROM public.word_links wl
    WHERE wl.user_id = v_uid
      AND wl.target_type = p_target_type
      AND wl.target_id = p_target_id
    ORDER BY wl.linked_at ASC, wl.id ASC
    LIMIT v_limit OFFSET v_offset
  ),
  hydrated AS (
    SELECT
      pl.link_id,
      pl.linked_at,
      w.*,
      COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', m.id,
          'wordId', m.word_id,
          'userId', m.user_id,
          'arabicTranslation', m.arabic_translation,
          'germanSentence', m.german_sentence,
          'arabicSentenceTranslation', m.arabic_sentence_translation,
          'imageUrl', m.image_url,
          'verbConjugationIds', to_jsonb(m.verb_conjugation_ids),
          'learningStatus', m.learning_status,
          'createdAt', m.created_at,
          'updatedAt', m.updated_at
        ) ORDER BY m.created_at ASC, m.id ASC)
        FROM public.meanings m
        WHERE m.word_id = w.id AND m.user_id = v_uid
      ), '[]'::JSONB) AS meanings_json,
      COALESCE((
        SELECT jsonb_object_agg(ls.meaning_id, jsonb_build_object(
          'id', ls.id,
          'userId', ls.user_id,
          'wordId', ls.word_id,
          'meaningId', ls.meaning_id,
          'status', ls.status,
          'nextReviewAt', ls.next_review_at,
          'fsrsData', ls.fsrs_data,
          'reviewCount', ls.review_count,
          'lapseCount', ls.lapse_count,
          'firstLearnedDay', ls.first_learned_day,
          'lastSuccessDay', ls.last_success_day,
          'successDaysCount', ls.success_days_count,
          'passedQuizModes', to_jsonb(ls.passed_quiz_modes),
          'updatedAt', ls.updated_at
        ))
        FROM public.learning_states ls
        WHERE ls.word_id = w.id AND ls.user_id = v_uid
      ), '{}'::JSONB) AS states_json,
      public.derive_word_overall_status(
        COALESCE((
          SELECT array_agg(m2.learning_status ORDER BY m2.created_at ASC, m2.id ASC)
          FROM public.meanings m2
          WHERE m2.word_id = w.id AND m2.user_id = v_uid
        ), ARRAY[]::TEXT[])
      ) AS overall_status
    FROM page_links pl
    JOIN public.words w ON w.id = pl.word_id AND w.user_id = v_uid
  )
  SELECT
    COUNT(*)::INT,
    COALESCE(jsonb_agg(jsonb_build_object(
      'word', jsonb_build_object(
        'id', h.id,
        'userId', h.user_id,
        'germanWord', h.german_word,
        'normalizedWord', h.normalized_word,
        'baseWord', h.base_word,
        'partOfSpeech', h.part_of_speech,
        'article', h.article,
        'singular', h.singular,
        'plural', h.plural,
        'spellingCorrection', h.spelling_correction,
        'inputLanguage', h.input_language,
        'isFavorite', h.is_favorite,
        'createdAt', h.created_at,
        'updatedAt', h.updated_at
      ),
      'meanings', h.meanings_json,
      'learningStates', h.states_json,
      'conjugations', '{}'::JSONB,
      'overallStatus', h.overall_status,
      'linkId', h.link_id
    ) ORDER BY h.linked_at ASC, h.link_id ASC), '[]'::JSONB)
  INTO v_page_count, v_items
  FROM hydrated h;

  RETURN jsonb_build_object(
    'items', v_items,
    'nextOffset', v_offset + v_page_count,
    'hasMore', (v_offset + v_page_count) < v_total,
    'totalCount', v_total
  );
END;
$$;

-- 8.4 Tadhakkur Weak/Hard Candidates (DB-Filtered & Prioritized, zero 2500 scan)
CREATE OR REPLACE FUNCTION public.rpc_get_tadhakkur_candidates(
  p_scope_mode TEXT DEFAULT 'active',
  p_max_items INTEGER DEFAULT 60
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_cap INT := GREATEST(1, COALESCE(p_max_items, 60));
  v_active_targets_count INT := 0;
  v_total_weak_or_hard INT := 0;
  v_candidates JSONB := '[]'::JSONB;
BEGIN
  SELECT
    (SELECT COUNT(*) FROM public.folders f WHERE f.user_id = v_uid AND f.is_studying = TRUE)
    + (SELECT COUNT(*) FROM public.topics t WHERE t.user_id = v_uid AND t.is_studying = TRUE)
  INTO v_active_targets_count;

  WITH active_words AS (
    SELECT DISTINCT wl.word_id
    FROM public.word_links wl
    LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid
    LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid
    WHERE wl.user_id = v_uid AND (f.is_studying = TRUE OR t.is_studying = TRUE)
  ),
  matched AS (
    SELECT
      ls.*,
      COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) AS diff_val,
      (ls.status = 'ضعيفة') AS is_weak,
      (ls.review_count > 0 AND (
        COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) >= 6.5
        OR ls.lapse_count > 0
        OR COALESCE((ls.fsrs_data ->> 'state')::INTEGER, 0) = 3
      )) AS is_hard,
      EXISTS (SELECT 1 FROM active_words aw WHERE aw.word_id = ls.word_id) AS in_active_scope
    FROM public.learning_states ls
    WHERE ls.user_id = v_uid
      AND (
        ls.status = 'ضعيفة'
        OR (ls.review_count > 0 AND (
          COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) >= 6.5
          OR ls.lapse_count > 0
          OR COALESCE((ls.fsrs_data ->> 'state')::INTEGER, 0) = 3
        ))
      )
  )
  SELECT COUNT(*)::INT INTO v_total_weak_or_hard FROM matched;

  WITH active_sources AS (
    SELECT wl.word_id, wl.target_type AS type, wl.target_id AS id,
           COALESCE(f.name, t.name) AS name
    FROM public.word_links wl
    LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid AND f.is_studying = TRUE
    LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid AND t.is_studying = TRUE
    WHERE wl.user_id = v_uid AND (f.id IS NOT NULL OR t.id IS NOT NULL)
  ),
  matched AS (
    SELECT
      ls.*,
      COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) AS diff_val,
      (ls.status = 'ضعيفة') AS is_weak,
      (ls.review_count > 0 AND (
        COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) >= 6.5
        OR ls.lapse_count > 0
        OR COALESCE((ls.fsrs_data ->> 'state')::INTEGER, 0) = 3
      )) AS is_hard
    FROM public.learning_states ls
    WHERE ls.user_id = v_uid
      AND (
        ls.status = 'ضعيفة'
        OR (ls.review_count > 0 AND (
          COALESCE((ls.fsrs_data ->> 'difficulty')::DOUBLE PRECISION, 0) >= 6.5
          OR ls.lapse_count > 0
          OR COALESCE((ls.fsrs_data ->> 'state')::INTEGER, 0) = 3
        ))
      )
      AND (
        p_scope_mode = 'all'
        OR EXISTS (
          SELECT 1
          FROM public.word_links wl
          LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid
          LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid
          WHERE wl.user_id = v_uid AND wl.word_id = ls.word_id
            AND (f.is_studying = TRUE OR t.is_studying = TRUE)
        )
      )
  ),
  scored AS (
    SELECT
      mt.*,
      (CASE WHEN mt.is_weak AND mt.is_hard THEN 300 WHEN mt.is_weak THEN 200 ELSE 100 END
       + LEAST(50, mt.lapse_count * 10)
       + mt.diff_val) AS score
    FROM matched mt
    ORDER BY score DESC, mt.meaning_id ASC
    LIMIT v_cap
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'item', jsonb_build_object(
      'word', jsonb_build_object(
        'id', w.id, 'userId', w.user_id, 'germanWord', w.german_word,
        'normalizedWord', w.normalized_word, 'baseWord', w.base_word,
        'partOfSpeech', w.part_of_speech, 'article', w.article,
        'singular', w.singular, 'plural', w.plural,
        'spellingCorrection', w.spelling_correction,
        'inputLanguage', w.input_language, 'isFavorite', w.is_favorite
      ),
      'meanings', jsonb_build_array(jsonb_build_object(
        'id', m.id, 'wordId', m.word_id, 'userId', m.user_id,
        'arabicTranslation', m.arabic_translation,
        'germanSentence', m.german_sentence,
        'arabicSentenceTranslation', m.arabic_sentence_translation,
        'imageUrl', m.image_url,
        'verbConjugationIds', to_jsonb(m.verb_conjugation_ids),
        'learningStatus', m.learning_status
      )),
      'learningStates', jsonb_build_object(m.id, jsonb_build_object(
        'id', sc.id, 'userId', sc.user_id, 'wordId', sc.word_id, 'meaningId', sc.meaning_id,
        'status', sc.status, 'nextReviewAt', sc.next_review_at, 'fsrsData', sc.fsrs_data,
        'reviewCount', sc.review_count, 'lapseCount', sc.lapse_count,
        'firstLearnedDay', sc.first_learned_day, 'lastSuccessDay', sc.last_success_day,
        'successDaysCount', sc.success_days_count, 'passedQuizModes', to_jsonb(sc.passed_quiz_modes)
      )),
      'conjugations', '{}'::JSONB,
      'overallStatus', m.learning_status
    ),
    'meaning', jsonb_build_object(
      'id', m.id, 'wordId', m.word_id, 'userId', m.user_id,
      'arabicTranslation', m.arabic_translation, 'germanSentence', m.german_sentence,
      'arabicSentenceTranslation', m.arabic_sentence_translation, 'imageUrl', m.image_url,
      'verbConjugationIds', to_jsonb(m.verb_conjugation_ids), 'learningStatus', m.learning_status
    ),
    'learningState', jsonb_build_object(
      'id', sc.id, 'userId', sc.user_id, 'wordId', sc.word_id, 'meaningId', sc.meaning_id,
      'status', sc.status, 'nextReviewAt', sc.next_review_at, 'fsrsData', sc.fsrs_data,
      'reviewCount', sc.review_count, 'lapseCount', sc.lapse_count,
      'firstLearnedDay', sc.first_learned_day, 'lastSuccessDay', sc.last_success_day,
      'successDaysCount', sc.success_days_count, 'passedQuizModes', to_jsonb(sc.passed_quiz_modes)
    ),
    'reason', CASE
      WHEN (sc.is_weak OR m.learning_status = 'ضعيفة') AND sc.is_hard THEN 'ضعيفة وصعبة'
      WHEN (sc.is_weak OR m.learning_status = 'ضعيفة') THEN 'ضعيفة'
      ELSE 'صعبة'
    END,
    'difficulty', sc.diff_val,
    'lapseCount', sc.lapse_count,
    'sources', COALESCE((SELECT jsonb_agg(jsonb_build_object('type', s.type, 'id', s.id, 'name', s.name)) FROM active_sources s WHERE s.word_id = w.id), '[]'::JSONB)
  ) ORDER BY sc.score DESC, sc.meaning_id ASC), '[]'::JSONB)
  INTO v_candidates
  FROM scored sc
  JOIN public.words w ON w.id = sc.word_id AND w.user_id = v_uid
  JOIN public.meanings m ON m.id = sc.meaning_id AND m.user_id = v_uid;

  RETURN jsonb_build_object(
    'candidates', v_candidates,
    'activeTargetsCount', v_active_targets_count,
    'totalWeakOrHardInAllSections', v_total_weak_or_hard
  );
END;
$$;

-- 8.5 Unified Daily/Study Session Queue (Global or Target, with optional verb conjugations)
CREATE OR REPLACE FUNCTION public.rpc_get_daily_session_queue(
  p_scope_mode TEXT DEFAULT 'global',
  p_target_type TEXT DEFAULT NULL,
  p_target_id TEXT DEFAULT NULL,
  p_queue_mode TEXT DEFAULT 'daily',
  p_new_words_per_day INTEGER DEFAULT 20,
  p_session_max_questions INTEGER DEFAULT 20,
  p_max_items INTEGER DEFAULT 250,
  p_with_conjugations BOOLEAN DEFAULT TRUE,
  p_now TIMESTAMPTZ DEFAULT NOW(),
  p_start_of_today TIMESTAMPTZ DEFAULT date_trunc('day', NOW()),
  p_end_of_today TIMESTAMPTZ DEFAULT (date_trunc('day', NOW()) + INTERVAL '1 day - 1 millisecond'),
  p_today_key TEXT DEFAULT to_char(NOW(), 'YYYY-MM-DD')
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_daily_limit INT := GREATEST(1, COALESCE(p_new_words_per_day, 20));
  v_review_limit INT := GREATEST(v_daily_limit, GREATEST(1, COALESCE(p_session_max_questions, v_daily_limit)));
  v_cap INT := GREATEST(1, COALESCE(p_max_items, 250));
  v_new_ids TEXT[] := '{}';
  v_reviewed_ids TEXT[] := '{}';
  v_used_today INT := 0;
  v_used_review INT := 0;
  v_rem_new INT := 0;
  v_rem_review INT := 0;
  v_items JSONB := '[]'::JSONB;
  v_total_meanings INT := 0;
  v_overdue_cnt INT := 0;
  v_due_now_cnt INT := 0;
  v_same_day_cnt INT := 0;
  v_unlearned_cnt INT := 0;
  v_allowed_sched INT := 0;
  v_allowed_new INT := 0;
BEGIN
  SELECT
    CASE WHEN dq.date_key = p_today_key THEN COALESCE(dq.new_meaning_ids, '{}') ELSE '{}' END,
    CASE WHEN dq.date_key = p_today_key THEN COALESCE(dq.reviewed_meaning_ids, '{}') ELSE '{}' END
  INTO v_new_ids, v_reviewed_ids
  FROM public.daily_quotas dq WHERE dq.user_id = v_uid;

  SELECT COALESCE(array_agg(DISTINCT m_id), '{}')
    INTO v_new_ids
  FROM (
    SELECT unnest(COALESCE(v_new_ids, '{}')) AS m_id
    UNION
    SELECT ls.meaning_id FROM public.learning_states ls
    WHERE ls.user_id = v_uid AND ls.first_learned_day = p_today_key
  ) q;

  v_used_today := COALESCE(array_length(v_new_ids, 1), 0);
  v_used_review := COALESCE(array_length(v_reviewed_ids, 1), 0);
  v_rem_new := GREATEST(0, v_daily_limit - v_used_today);
  v_rem_review := GREATEST(0, v_review_limit - v_used_review);

  CREATE TEMP TABLE IF NOT EXISTS _tmp_sess_pool (
    word_id TEXT,
    meaning_id TEXT,
    link_id TEXT,
    learning_status TEXT,
    is_favorite BOOLEAN,
    review_count INT,
    next_review_at TIMESTAMPTZ,
    bucket TEXT,
    sort_ts TIMESTAMPTZ
  ) ON COMMIT DROP;
  TRUNCATE TABLE _tmp_sess_pool;

  IF p_scope_mode = 'target' THEN
    INSERT INTO _tmp_sess_pool
    SELECT
      w.id, m.id, wl.id, m.learning_status, w.is_favorite,
      COALESCE(ls.review_count, 0),
      COALESCE(ls.next_review_at, m.created_at),
      CASE
        WHEN COALESCE(ls.review_count, 0) <= 0 THEN 'unlearned'
        WHEN ls.next_review_at < p_start_of_today THEN 'overdue'
        WHEN ls.next_review_at <= p_now THEN 'due_now'
        WHEN ls.next_review_at <= p_end_of_today THEN 'same_day'
        ELSE 'future'
      END,
      CASE
        WHEN COALESCE(ls.review_count, 0) <= 0 THEN m.created_at
        ELSE ls.next_review_at
      END
    FROM public.word_links wl
    JOIN public.words w ON w.id = wl.word_id AND w.user_id = v_uid
    JOIN public.meanings m ON m.word_id = w.id AND m.user_id = v_uid
    LEFT JOIN public.learning_states ls ON ls.meaning_id = m.id AND ls.user_id = v_uid
    WHERE wl.user_id = v_uid
      AND wl.target_type = p_target_type
      AND wl.target_id = p_target_id;
  ELSE
    INSERT INTO _tmp_sess_pool
    WITH active_words AS (
      SELECT DISTINCT wl.word_id
      FROM public.word_links wl
      LEFT JOIN public.folders f ON wl.target_type = 'مجلد' AND f.id = wl.target_id AND f.user_id = v_uid
      LEFT JOIN public.topics t ON wl.target_type = 'موضوع' AND t.id = wl.target_id AND t.user_id = v_uid
      WHERE wl.user_id = v_uid AND (f.is_studying = TRUE OR t.is_studying = TRUE)
    )
    SELECT
      w.id, m.id, NULL::TEXT, m.learning_status, w.is_favorite,
      COALESCE(ls.review_count, 0),
      COALESCE(ls.next_review_at, m.created_at),
      CASE
        WHEN COALESCE(ls.review_count, 0) <= 0 THEN 'unlearned'
        WHEN ls.next_review_at < p_start_of_today THEN 'overdue'
        WHEN ls.next_review_at <= p_now THEN 'due_now'
        WHEN ls.next_review_at <= p_end_of_today THEN 'same_day'
        ELSE 'future'
      END,
      CASE
        WHEN COALESCE(ls.review_count, 0) <= 0 THEN COALESCE(ls.next_review_at, ls.updated_at, m.created_at)
        ELSE ls.next_review_at
      END
    FROM active_words aw
    JOIN public.words w ON w.id = aw.word_id AND w.user_id = v_uid
    JOIN public.meanings m ON m.word_id = w.id AND m.user_id = v_uid
    LEFT JOIN public.learning_states ls ON ls.meaning_id = m.id AND ls.user_id = v_uid;
  END IF;

  SELECT
    COUNT(*),
    COUNT(*) FILTER (WHERE bucket = 'overdue'),
    COUNT(*) FILTER (WHERE bucket = 'due_now'),
    COUNT(*) FILTER (WHERE bucket = 'same_day'),
    COUNT(*) FILTER (WHERE bucket = 'unlearned')
  INTO v_total_meanings, v_overdue_cnt, v_due_now_cnt, v_same_day_cnt, v_unlearned_cnt
  FROM _tmp_sess_pool;

  v_allowed_sched := LEAST(v_overdue_cnt + v_due_now_cnt, v_rem_review);
  v_allowed_new := LEAST(v_unlearned_cnt, v_rem_new);

  WITH selected AS (
    SELECT * FROM (
      (SELECT 1 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode IN ('daily', 'all_respecting_quota') AND bucket IN ('overdue', 'due_now')
       ORDER BY sort_ts ASC, meaning_id ASC LIMIT v_rem_review)
      UNION ALL
      (SELECT 2 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode IN ('daily', 'all_respecting_quota') AND bucket = 'same_day')
      UNION ALL
      (SELECT 3 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode IN ('daily', 'all_respecting_quota') AND bucket = 'unlearned'
       ORDER BY sort_ts ASC, meaning_id ASC LIMIT v_rem_new)
      UNION ALL
      (SELECT 4 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode = 'all_respecting_quota' AND bucket = 'future'
       ORDER BY sort_ts ASC, meaning_id ASC)
      UNION ALL
      (SELECT 1 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode = 'scheduled_only' AND bucket IN ('overdue', 'due_now', 'same_day')
       ORDER BY sort_ts ASC, meaning_id ASC)
      UNION ALL
      (SELECT 1 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode = 'weak' AND learning_status = 'ضعيفة'
       ORDER BY sort_ts ASC, meaning_id ASC)
      UNION ALL
      (SELECT 1 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode = 'favorite' AND is_favorite = TRUE
       ORDER BY sort_ts ASC, meaning_id ASC)
      UNION ALL
      (SELECT 1 AS ord_grp, sort_ts, word_id, meaning_id, link_id
       FROM _tmp_sess_pool
       WHERE p_queue_mode = 'all'
       ORDER BY sort_ts ASC, meaning_id ASC)
    ) combined
    ORDER BY ord_grp ASC, sort_ts ASC, meaning_id ASC
    LIMIT v_cap
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'word', jsonb_build_object(
      'id', w.id, 'userId', w.user_id, 'germanWord', w.german_word,
      'normalizedWord', w.normalized_word, 'baseWord', w.base_word,
      'partOfSpeech', w.part_of_speech, 'article', w.article,
      'singular', w.singular, 'plural', w.plural,
      'spellingCorrection', w.spelling_correction,
      'inputLanguage', w.input_language, 'isFavorite', w.is_favorite,
      'createdAt', w.created_at, 'updatedAt', w.updated_at
    ),
    'meanings', jsonb_build_array(jsonb_build_object(
      'id', m.id, 'wordId', m.word_id, 'userId', m.user_id,
      'arabicTranslation', m.arabic_translation, 'germanSentence', m.german_sentence,
      'arabicSentenceTranslation', m.arabic_sentence_translation, 'imageUrl', m.image_url,
      'verbConjugationIds', to_jsonb(m.verb_conjugation_ids),
      'learningStatus', m.learning_status, 'createdAt', m.created_at, 'updatedAt', m.updated_at
    )),
    'learningStates', CASE WHEN ls.id IS NULL THEN '{}'::JSONB ELSE jsonb_build_object(m.id, jsonb_build_object(
      'id', ls.id, 'userId', ls.user_id, 'wordId', ls.word_id, 'meaningId', ls.meaning_id,
      'status', ls.status, 'nextReviewAt', ls.next_review_at, 'fsrsData', ls.fsrs_data,
      'reviewCount', ls.review_count, 'lapseCount', ls.lapse_count,
      'firstLearnedDay', ls.first_learned_day, 'lastSuccessDay', ls.last_success_day,
      'successDaysCount', ls.success_days_count, 'passedQuizModes', to_jsonb(ls.passed_quiz_modes),
      'updatedAt', ls.updated_at
    )) END,
    'conjugations', CASE
      WHEN NOT p_with_conjugations OR COALESCE(array_length(m.verb_conjugation_ids, 1), 0) = 0 THEN '{}'::JSONB
      ELSE COALESCE((
        SELECT jsonb_object_agg(vc.id, jsonb_build_object(
          'id', vc.id, 'userId', vc.user_id, 'infinitive', vc.infinitive,
          'contextualMeaning', vc.contextual_meaning, 'verbType', vc.verb_type,
          'auxiliary', vc.auxiliary, 'tenses', vc.tenses, 'extraForms', vc.extra_forms,
          'createdAt', vc.created_at
        ))
        FROM public.verb_conjugations vc
        WHERE vc.user_id = v_uid AND vc.id = ANY(m.verb_conjugation_ids)
      ), '{}'::JSONB)
    END,
    'overallStatus', m.learning_status,
    'linkId', sel.link_id
  ) ORDER BY sel.ord_grp ASC, sel.sort_ts ASC, sel.meaning_id ASC), '[]'::JSONB)
  INTO v_items
  FROM selected sel
  JOIN public.words w ON w.id = sel.word_id AND w.user_id = v_uid
  JOIN public.meanings m ON m.id = sel.meaning_id AND m.user_id = v_uid
  LEFT JOIN public.learning_states ls ON ls.meaning_id = m.id AND ls.user_id = v_uid;

  RETURN jsonb_build_object(
    'meta', jsonb_build_object(
      'totalTargetMeanings', v_total_meanings,
      'overdueCount', v_overdue_cnt,
      'dueNowCount', v_due_now_cnt,
      'sameDayPendingCount', v_same_day_cnt,
      'scheduledDueTotal', v_overdue_cnt + v_due_now_cnt + v_same_day_cnt,
      'carriedOverReviewCount', v_overdue_cnt,
      'dueTodayScheduledCount', v_due_now_cnt,
      'dailyReviewLimit', v_review_limit,
      'usedReviewTodayCount', v_used_review,
      'remainingReviewQuota', v_rem_review,
      'scheduledInTodayPlanCount', v_allowed_sched + v_same_day_cnt,
      'deferredBacklogReviewCount', GREATEST(0, (v_overdue_cnt + v_due_now_cnt) - v_allowed_sched),
      'totalUnlearnedInTarget', v_unlearned_cnt,
      'newWordsPerDay', v_daily_limit,
      'usedTodayGlobalCount', v_used_today,
      'remainingNewQuota', v_rem_new,
      'availableNewTodayCount', v_allowed_new,
      'totalDailyQueueCount', v_allowed_sched + v_same_day_cnt + v_allowed_new
    ),
    'quotaState', jsonb_build_object(
      'newMeaningIds', to_jsonb(v_new_ids),
      'reviewedMeaningIds', to_jsonb(v_reviewed_ids)
    ),
    'items', v_items
  );
END;
$$;

-- 9. Atomic Write & Transaction RPC Functions (Deterministic Row Locks, Concurrency-Safe)

-- 9.1 Atomic Meaning Review Outcome + Quota + Immutable ReviewLog + Conditional Folder/Global Stats
CREATE OR REPLACE FUNCTION public.rpc_record_meaning_review(
  p_word_id TEXT,
  p_meaning_id TEXT,
  p_rating SMALLINT,
  p_previous_status TEXT,
  p_new_status TEXT,
  p_next_review_at TIMESTAMPTZ,
  p_fsrs_data JSONB,
  p_review_count INTEGER,
  p_lapse_count INTEGER,
  p_first_learned_day TEXT,
  p_last_success_day TEXT,
  p_success_days_count INTEGER,
  p_passed_quiz_modes TEXT[],
  p_was_unlearned BOOLEAN,
  p_today_key TEXT,
  p_end_of_today TIMESTAMPTZ,
  p_log_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_ls_id TEXT := 'lrn_' || p_meaning_id;
  v_folder_ids TEXT[] := '{}';
  v_statuses_before TEXT[];
  v_statuses_after TEXT[];
  v_prev_word_status TEXT;
  v_new_word_status TEXT;
  v_status_changed BOOLEAN;
  v_dq_date TEXT;
  v_dq_new TEXT[] := '{}';
  v_dq_rev TEXT[] := '{}';
  v_is_same_day BOOLEAN := FALSE;
  v_started_earlier BOOLEAN := FALSE;
  v_graduated BOOLEAN := FALSE;
  v_add_new BOOLEAN := FALSE;
  v_add_rev BOOLEAN := FALSE;
  v_f_id TEXT;
BEGIN
  -- Lock word & meanings in deterministic order
  PERFORM 1 FROM public.words w WHERE w.id = p_word_id AND w.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'WORD_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  SELECT
    array_agg(m.learning_status ORDER BY m.id),
    array_agg(CASE WHEN m.id = p_meaning_id THEN p_new_status ELSE m.learning_status END ORDER BY m.id)
  INTO v_statuses_before, v_statuses_after
  FROM public.meanings m
  WHERE m.word_id = p_word_id AND m.user_id = v_uid;

  v_prev_word_status := public.derive_word_overall_status(COALESCE(v_statuses_before, ARRAY[p_previous_status]));
  v_new_word_status  := public.derive_word_overall_status(COALESCE(v_statuses_after, ARRAY[p_new_status]));
  v_status_changed   := (v_prev_word_status IS DISTINCT FROM v_new_word_status);

  -- Upsert learning_state
  INSERT INTO public.learning_states (
    id, user_id, word_id, meaning_id, status, next_review_at, fsrs_data,
    review_count, lapse_count, first_learned_day, last_success_day,
    success_days_count, passed_quiz_modes, updated_at
  )
  VALUES (
    v_ls_id, v_uid, p_word_id, p_meaning_id, p_new_status, p_next_review_at, p_fsrs_data,
    GREATEST(0, p_review_count), GREATEST(0, p_lapse_count), p_first_learned_day, p_last_success_day,
    GREATEST(0, p_success_days_count), COALESCE(p_passed_quiz_modes, '{}'), NOW()
  )
  ON CONFLICT (meaning_id) DO UPDATE SET
    status = EXCLUDED.status,
    next_review_at = EXCLUDED.next_review_at,
    fsrs_data = EXCLUDED.fsrs_data,
    review_count = EXCLUDED.review_count,
    lapse_count = EXCLUDED.lapse_count,
    first_learned_day = EXCLUDED.first_learned_day,
    last_success_day = EXCLUDED.last_success_day,
    success_days_count = EXCLUDED.success_days_count,
    passed_quiz_modes = EXCLUDED.passed_quiz_modes,
    updated_at = NOW();

  -- Sync meaning status
  UPDATE public.meanings
  SET learning_status = p_new_status, updated_at = NOW()
  WHERE id = p_meaning_id AND user_id = v_uid AND learning_status IS DISTINCT FROM p_new_status;

  -- Lock & update daily quota
  SELECT dq.date_key, COALESCE(dq.new_meaning_ids, '{}'), COALESCE(dq.reviewed_meaning_ids, '{}')
    INTO v_dq_date, v_dq_new, v_dq_rev
  FROM public.daily_quotas dq
  WHERE dq.user_id = v_uid
  FOR UPDATE;

  v_is_same_day := (v_dq_date IS NOT NULL AND v_dq_date = p_today_key);
  IF NOT v_is_same_day THEN
    v_dq_new := '{}';
    v_dq_rev := '{}';
  END IF;

  v_started_earlier := (NOT p_was_unlearned) AND (p_first_learned_day IS DISTINCT FROM p_today_key) AND NOT (p_meaning_id = ANY(v_dq_new));
  v_graduated := (p_next_review_at > p_end_of_today);
  v_add_new := p_was_unlearned AND NOT (p_meaning_id = ANY(v_dq_new));
  v_add_rev := v_started_earlier AND v_graduated AND NOT (p_meaning_id = ANY(v_dq_rev));

  IF v_add_new THEN
    v_dq_new := v_dq_new || p_meaning_id;
    IF COALESCE(array_length(v_dq_new, 1), 0) > 300 THEN
      v_dq_new := v_dq_new[1:300];
    END IF;
  END IF;
  IF v_add_rev THEN
    v_dq_rev := v_dq_rev || p_meaning_id;
    IF COALESCE(array_length(v_dq_rev, 1), 0) > 500 THEN
      v_dq_rev := v_dq_rev[1:500];
    END IF;
  END IF;

  IF v_add_new OR v_add_rev OR (v_dq_date IS NOT NULL AND NOT v_is_same_day) OR v_dq_date IS NULL THEN
    INSERT INTO public.daily_quotas (user_id, date_key, new_meaning_ids, reviewed_meaning_ids, updated_at)
    VALUES (v_uid, p_today_key, v_dq_new, v_dq_rev, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      date_key = EXCLUDED.date_key,
      new_meaning_ids = EXCLUDED.new_meaning_ids,
      reviewed_meaning_ids = EXCLUDED.reviewed_meaning_ids,
      updated_at = NOW();
  END IF;

  -- Immutable review log
  INSERT INTO public.review_logs (
    id, user_id, word_id, meaning_id, rating, previous_status, new_status, reviewed_at
  )
  VALUES (
    p_log_id, v_uid, p_word_id, p_meaning_id, p_rating, p_previous_status, p_new_status, NOW()
  );

  -- Linked folders
  SELECT COALESCE(array_agg(DISTINCT wl.target_id ORDER BY wl.target_id), '{}')
    INTO v_folder_ids
  FROM public.word_links wl
  WHERE wl.user_id = v_uid AND wl.word_id = p_word_id AND wl.target_type = 'مجلد';

  -- Conditionally update global stats & linked folder counters
  IF v_status_changed THEN
    INSERT INTO public.user_stats (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
    UPDATE public.user_stats us SET
      learned_words = GREATEST(0, us.learned_words
        - (CASE WHEN v_prev_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
        + (CASE WHEN v_new_word_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
      strong_words = GREATEST(0, us.strong_words
        - (CASE WHEN v_prev_word_status = 'قوية' THEN 1 ELSE 0 END)
        + (CASE WHEN v_new_word_status  = 'قوية' THEN 1 ELSE 0 END)),
      weak_words = GREATEST(0, us.weak_words
        - (CASE WHEN v_prev_word_status = 'ضعيفة' THEN 1 ELSE 0 END)
        + (CASE WHEN v_new_word_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
      unlearned_words = GREATEST(0, us.unlearned_words
        - (CASE WHEN v_prev_word_status = 'غير متعلمة' THEN 1 ELSE 0 END)
        + (CASE WHEN v_new_word_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
      learning_words = GREATEST(0, us.learning_words
        - (CASE WHEN v_prev_word_status = 'قيد التعلم' THEN 1 ELSE 0 END)
        + (CASE WHEN v_new_word_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
      updated_at = NOW()
    WHERE us.user_id = v_uid;

    FOREACH v_f_id IN ARRAY v_folder_ids LOOP
      UPDATE public.folders f SET
        learned_words = GREATEST(0, f.learned_words
          - (CASE WHEN v_prev_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_word_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
        strong_words = GREATEST(0, f.strong_words
          - (CASE WHEN v_prev_word_status = 'قوية' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_word_status  = 'قوية' THEN 1 ELSE 0 END)),
        weak_words = GREATEST(0, f.weak_words
          - (CASE WHEN v_prev_word_status = 'ضعيفة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_word_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
        unlearned_words = GREATEST(0, f.unlearned_words
          - (CASE WHEN v_prev_word_status = 'غير متعلمة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_word_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
        learning_words = GREATEST(0, f.learning_words
          - (CASE WHEN v_prev_word_status = 'قيد التعلم' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_word_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
        updated_at = NOW()
      WHERE f.id = v_f_id AND f.user_id = v_uid;
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'previousWordStatus', v_prev_word_status,
    'newWordStatus', v_new_word_status,
    'folderIds', to_jsonb(v_folder_ids)
  );
END;
$$;

-- 9.2 Atomic Save Single or Batch Words to Folder/Topic
CREATE OR REPLACE FUNCTION public.rpc_save_words_batch_to_target(
  p_target_type TEXT,
  p_target_id TEXT,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_link_prefix TEXT := CASE WHEN p_target_type = 'مجلد' THEN 'lnkf' ELSE 'lnkt' END;
  v_item JSONB;
  v_meaning JSONB;
  v_word_id TEXT;
  v_norm TEXT;
  v_pos TEXT;
  v_is_new_word BOOLEAN;
  v_already_linked BOOLEAN;
  v_added_meanings INT;
  v_link_id TEXT;
  v_m_id TEXT;
  v_ls_id TEXT;
  v_clean_trans TEXT;
  v_verb_ids TEXT[];
  v_new_words_delta INT := 0;
  v_new_meanings_delta INT := 0;
  v_linked_delta INT := 0;
  v_folder_status TEXT;
  v_prev_word_status TEXT;
  v_new_word_status TEXT;
  v_statuses TEXT[];
  v_f_id TEXT;
  v_results JSONB := '[]'::JSONB;
  v_fsrs_empty JSONB;
BEGIN
  -- Lock target row first
  IF p_target_type = 'مجلد' THEN
    PERFORM 1 FROM public.folders f WHERE f.id = p_target_id AND f.user_id = v_uid FOR UPDATE;
  ELSE
    PERFORM 1 FROM public.topics t WHERE t.id = p_target_id AND t.user_id = v_uid FOR UPDATE;
  END IF;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'TARGET_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.user_stats (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  PERFORM 1 FROM public.user_stats us WHERE us.user_id = v_uid FOR UPDATE;

  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_items, '[]'::JSONB)) LOOP
    v_norm := LOWER(BTRIM(COALESCE(v_item ->> 'normalizedWord', v_item ->> 'germanWord', '')));
    v_pos  := COALESCE(v_item ->> 'partOfSpeech', 'أخرى');
    IF v_norm = '' THEN
      RAISE EXCEPTION 'EMPTY_GERMAN_WORD' USING ERRCODE = '22023';
    END IF;

    SELECT w.id INTO v_word_id
    FROM public.words w
    WHERE w.user_id = v_uid AND w.normalized_word = v_norm AND w.part_of_speech = v_pos
    FOR UPDATE;

    v_prev_word_status := NULL;
    IF v_word_id IS NULL THEN
      v_is_new_word := TRUE;
      v_word_id := v_item ->> 'wordId';
      INSERT INTO public.words (
        id, user_id, german_word, normalized_word, base_word, part_of_speech,
        article, singular, plural, spelling_correction, input_language
      ) VALUES (
        v_word_id, v_uid,
        LEFT(BTRIM(v_item ->> 'germanWord'), 120),
        LEFT(v_norm, 120),
        LEFT(COALESCE(NULLIF(BTRIM(v_item ->> 'baseWord'), ''), BTRIM(v_item ->> 'germanWord')), 120),
        v_pos,
        LEFT(COALESCE(v_item ->> 'article', ''), 20),
        LEFT(COALESCE(v_item ->> 'singular', ''), 120),
        LEFT(COALESCE(v_item ->> 'plural', ''), 120),
        LEFT(COALESCE(v_item ->> 'spellingCorrection', ''), 120),
        CASE WHEN (v_item ->> 'inputLanguage') = 'ar' THEN 'ar' ELSE 'de' END
      );
      v_new_words_delta := v_new_words_delta + 1;
    ELSE
      v_is_new_word := FALSE;
      SELECT array_agg(m.learning_status) INTO v_statuses
      FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;
      v_prev_word_status := public.derive_word_overall_status(COALESCE(v_statuses, ARRAY[]::TEXT[]));
    END IF;

    v_added_meanings := 0;
    FOR v_meaning IN SELECT * FROM jsonb_array_elements(COALESCE(v_item -> 'meanings', '[]'::JSONB)) LOOP
      v_clean_trans := LEFT(BTRIM(COALESCE(v_meaning ->> 'arabicTranslation', '')), 250);
      IF v_clean_trans = '' THEN
        CONTINUE;
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM public.meanings m
        WHERE m.user_id = v_uid AND m.word_id = v_word_id
          AND LOWER(BTRIM(m.arabic_translation)) = LOWER(v_clean_trans)
      ) THEN
        v_m_id := v_meaning ->> 'id';
        v_ls_id := 'lrn_' || v_m_id;
        SELECT COALESCE(array_agg(x), '{}') INTO v_verb_ids
        FROM jsonb_array_elements_text(COALESCE(v_meaning -> 'verbConjugationIds', '[]'::JSONB)) AS t(x);

        INSERT INTO public.meanings (
          id, word_id, user_id, arabic_translation, german_sentence,
          arabic_sentence_translation, image_url, verb_conjugation_ids, learning_status
        ) VALUES (
          v_m_id, v_word_id, v_uid, v_clean_trans,
          LEFT(COALESCE(v_meaning ->> 'germanSentence', ''), 500),
          LEFT(COALESCE(v_meaning ->> 'arabicSentenceTranslation', ''), 500),
          LEFT(COALESCE(v_meaning ->> 'imageUrl', ''), 1000),
          v_verb_ids[1:15],
          'غير متعلمة'
        );

        v_fsrs_empty := COALESCE(
          v_meaning -> 'initialFsrsData',
          jsonb_build_object(
            'due', to_char(NOW() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
            'stability', 0, 'difficulty', 0, 'elapsed_days', 0,
            'scheduled_days', 0, 'learning_steps', 0, 'reps', 0, 'lapses', 0, 'state', 0, 'last_review', NULL
          )
        );

        INSERT INTO public.learning_states (
          id, user_id, word_id, meaning_id, status, next_review_at, fsrs_data,
          review_count, lapse_count, success_days_count, passed_quiz_modes
        ) VALUES (
          v_ls_id, v_uid, v_word_id, v_m_id, 'غير متعلمة', NOW(), v_fsrs_empty,
          0, 0, 0, '{}'
        );

        v_added_meanings := v_added_meanings + 1;
        v_new_meanings_delta := v_new_meanings_delta + 1;
      END IF;
    END LOOP;

    IF NOT v_is_new_word AND v_added_meanings > 0 THEN
      SELECT array_agg(m.learning_status) INTO v_statuses
      FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;
      v_new_word_status := public.derive_word_overall_status(COALESCE(v_statuses, ARRAY[]::TEXT[]));
      IF v_prev_word_status IS DISTINCT FROM v_new_word_status THEN
        UPDATE public.user_stats us SET
          learned_words = GREATEST(0, us.learned_words
            - (CASE WHEN v_prev_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
            + (CASE WHEN v_new_word_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
          strong_words = GREATEST(0, us.strong_words
            - (CASE WHEN v_prev_word_status = 'قوية' THEN 1 ELSE 0 END)
            + (CASE WHEN v_new_word_status  = 'قوية' THEN 1 ELSE 0 END)),
          weak_words = GREATEST(0, us.weak_words
            - (CASE WHEN v_prev_word_status = 'ضعيفة' THEN 1 ELSE 0 END)
            + (CASE WHEN v_new_word_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
          unlearned_words = GREATEST(0, us.unlearned_words
            - (CASE WHEN v_prev_word_status = 'غير متعلمة' THEN 1 ELSE 0 END)
            + (CASE WHEN v_new_word_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
          learning_words = GREATEST(0, us.learning_words
            - (CASE WHEN v_prev_word_status = 'قيد التعلم' THEN 1 ELSE 0 END)
            + (CASE WHEN v_new_word_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
          updated_at = NOW()
        WHERE us.user_id = v_uid;

        FOR v_f_id IN
          SELECT DISTINCT wl.target_id FROM public.word_links wl
          WHERE wl.user_id = v_uid AND wl.word_id = v_word_id AND wl.target_type = 'مجلد'
          ORDER BY wl.target_id
        LOOP
          UPDATE public.folders f SET
            learned_words = GREATEST(0, f.learned_words
              - (CASE WHEN v_prev_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
              + (CASE WHEN v_new_word_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
            strong_words = GREATEST(0, f.strong_words
              - (CASE WHEN v_prev_word_status = 'قوية' THEN 1 ELSE 0 END)
              + (CASE WHEN v_new_word_status  = 'قوية' THEN 1 ELSE 0 END)),
            weak_words = GREATEST(0, f.weak_words
              - (CASE WHEN v_prev_word_status = 'ضعيفة' THEN 1 ELSE 0 END)
              + (CASE WHEN v_new_word_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
            unlearned_words = GREATEST(0, f.unlearned_words
              - (CASE WHEN v_prev_word_status = 'غير متعلمة' THEN 1 ELSE 0 END)
              + (CASE WHEN v_new_word_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
            learning_words = GREATEST(0, f.learning_words
              - (CASE WHEN v_prev_word_status = 'قيد التعلم' THEN 1 ELSE 0 END)
              + (CASE WHEN v_new_word_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
            updated_at = NOW()
          WHERE f.id = v_f_id AND f.user_id = v_uid;
        END LOOP;
      END IF;
    END IF;

    v_link_id := v_link_prefix || '_' || p_target_id || '_' || v_word_id;
    SELECT EXISTS (
      SELECT 1 FROM public.word_links wl
      WHERE wl.user_id = v_uid
        AND wl.target_type = p_target_type
        AND wl.target_id = p_target_id
        AND wl.word_id = v_word_id
    ) INTO v_already_linked;

    IF NOT v_already_linked THEN
      INSERT INTO public.word_links (id, user_id, word_id, target_type, target_id)
      VALUES (v_link_id, v_uid, v_word_id, p_target_type, p_target_id);
      v_linked_delta := v_linked_delta + 1;

      IF p_target_type = 'مجلد' THEN
        SELECT array_agg(m.learning_status) INTO v_statuses
        FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;
        v_folder_status := public.derive_word_overall_status(COALESCE(v_statuses, ARRAY['غير متعلمة']));

        UPDATE public.folders f SET
          total_words = f.total_words + 1,
          learned_words = f.learned_words + CASE WHEN v_folder_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END,
          strong_words = f.strong_words + CASE WHEN v_folder_status = 'قوية' THEN 1 ELSE 0 END,
          weak_words = f.weak_words + CASE WHEN v_folder_status = 'ضعيفة' THEN 1 ELSE 0 END,
          unlearned_words = f.unlearned_words + CASE WHEN v_folder_status = 'غير متعلمة' THEN 1 ELSE 0 END,
          learning_words = f.learning_words + CASE WHEN v_folder_status = 'قيد التعلم' THEN 1 ELSE 0 END,
          updated_at = NOW()
        WHERE f.id = p_target_id AND f.user_id = v_uid;
      END IF;
    END IF;

    v_results := v_results || jsonb_build_object(
      'wordId', v_word_id,
      'isNewWord', v_is_new_word,
      'alreadyLinkedToTarget', v_already_linked,
      'addedMeaningsCount', v_added_meanings,
      'linkId', v_link_id
    );
  END LOOP;

  IF p_target_type = 'موضوع' AND v_linked_delta > 0 THEN
    UPDATE public.topics t SET
      word_count = t.word_count + v_linked_delta,
      updated_at = NOW()
    WHERE t.id = p_target_id AND t.user_id = v_uid;
  END IF;

  IF v_new_words_delta > 0 OR v_new_meanings_delta > 0 THEN
    UPDATE public.user_stats us SET
      total_words = us.total_words + v_new_words_delta,
      total_meanings = us.total_meanings + v_new_meanings_delta,
      unlearned_words = us.unlearned_words + v_new_words_delta,
      updated_at = NOW()
    WHERE us.user_id = v_uid;
  END IF;

  RETURN v_results;
END;
$$;

-- 9.3 Atomic Add Single Meaning to Existing Word
CREATE OR REPLACE FUNCTION public.rpc_add_meaning_to_word(
  p_word_id TEXT,
  p_meaning_id TEXT,
  p_arabic_translation TEXT,
  p_german_sentence TEXT DEFAULT '',
  p_arabic_sentence_translation TEXT DEFAULT '',
  p_image_url TEXT DEFAULT '',
  p_verb_conjugation_ids TEXT[] DEFAULT '{}',
  p_initial_fsrs_data JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_ls_id TEXT := 'lrn_' || p_meaning_id;
  v_statuses_before TEXT[];
  v_prev_status TEXT;
  v_new_status TEXT;
  v_fsrs JSONB;
  v_verb_ids TEXT[] := COALESCE(p_verb_conjugation_ids, '{}');
  v_f_id TEXT;
BEGIN
  IF COALESCE(array_length(v_verb_ids, 1), 0) > 15 THEN
    v_verb_ids := v_verb_ids[1:15];
  END IF;

  PERFORM 1 FROM public.words w WHERE w.id = p_word_id AND w.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'WORD_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  SELECT array_agg(m.learning_status) INTO v_statuses_before
  FROM public.meanings m WHERE m.word_id = p_word_id AND m.user_id = v_uid;

  v_prev_status := public.derive_word_overall_status(COALESCE(v_statuses_before, ARRAY[]::TEXT[]));
  v_new_status  := public.derive_word_overall_status(COALESCE(v_statuses_before, ARRAY[]::TEXT[]) || 'غير متعلمة');

  INSERT INTO public.meanings (
    id, word_id, user_id, arabic_translation, german_sentence,
    arabic_sentence_translation, image_url, verb_conjugation_ids, learning_status
  ) VALUES (
    p_meaning_id, p_word_id, v_uid, LEFT(BTRIM(p_arabic_translation), 250),
    LEFT(COALESCE(p_german_sentence, ''), 500),
    LEFT(COALESCE(p_arabic_sentence_translation, ''), 500),
    LEFT(COALESCE(p_image_url, ''), 1000),
    v_verb_ids,
    'غير متعلمة'
  );

  v_fsrs := COALESCE(p_initial_fsrs_data, jsonb_build_object(
    'due', to_char(NOW() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'stability', 0, 'difficulty', 0, 'elapsed_days', 0,
    'scheduled_days', 0, 'learning_steps', 0, 'reps', 0, 'lapses', 0, 'state', 0, 'last_review', NULL
  ));

  INSERT INTO public.learning_states (
    id, user_id, word_id, meaning_id, status, next_review_at, fsrs_data,
    review_count, lapse_count, success_days_count, passed_quiz_modes
  ) VALUES (
    v_ls_id, v_uid, p_word_id, p_meaning_id, 'غير متعلمة', NOW(), v_fsrs, 0, 0, 0, '{}'
  );

  INSERT INTO public.user_stats (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.user_stats us SET
    total_meanings = us.total_meanings + 1,
    learned_words = GREATEST(0, us.learned_words
      - (CASE WHEN v_prev_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
    strong_words = GREATEST(0, us.strong_words
      - (CASE WHEN v_prev_status = 'قوية' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'قوية' THEN 1 ELSE 0 END)),
    weak_words = GREATEST(0, us.weak_words
      - (CASE WHEN v_prev_status = 'ضعيفة' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
    unlearned_words = GREATEST(0, us.unlearned_words
      - (CASE WHEN v_prev_status = 'غير متعلمة' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
    learning_words = GREATEST(0, us.learning_words
      - (CASE WHEN v_prev_status = 'قيد التعلم' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
    updated_at = NOW()
  WHERE us.user_id = v_uid;

  IF v_prev_status IS DISTINCT FROM v_new_status THEN
    FOR v_f_id IN
      SELECT DISTINCT wl.target_id FROM public.word_links wl
      WHERE wl.user_id = v_uid AND wl.word_id = p_word_id AND wl.target_type = 'مجلد'
      ORDER BY wl.target_id
    LOOP
      UPDATE public.folders f SET
        learned_words = GREATEST(0, f.learned_words
          - (CASE WHEN v_prev_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
        strong_words = GREATEST(0, f.strong_words
          - (CASE WHEN v_prev_status = 'قوية' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'قوية' THEN 1 ELSE 0 END)),
        weak_words = GREATEST(0, f.weak_words
          - (CASE WHEN v_prev_status = 'ضعيفة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
        unlearned_words = GREATEST(0, f.unlearned_words
          - (CASE WHEN v_prev_status = 'غير متعلمة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
        learning_words = GREATEST(0, f.learning_words
          - (CASE WHEN v_prev_status = 'قيد التعلم' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
        updated_at = NOW()
      WHERE f.id = v_f_id AND f.user_id = v_uid;
    END LOOP;
  END IF;

  RETURN jsonb_build_object('meaningId', p_meaning_id, 'overallStatus', v_new_status);
END;
$$;

-- 9.4 Atomic Delete Single Meaning
CREATE OR REPLACE FUNCTION public.rpc_delete_single_meaning(
  p_meaning_id TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_word_id TEXT;
  v_statuses_before TEXT[];
  v_statuses_after TEXT[];
  v_prev_status TEXT;
  v_new_status TEXT;
  v_f_id TEXT;
BEGIN
  SELECT m.word_id INTO v_word_id
  FROM public.meanings m WHERE m.id = p_meaning_id AND m.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT
    array_agg(m.learning_status ORDER BY m.id),
    array_remove(array_agg(CASE WHEN m.id <> p_meaning_id THEN m.learning_status ELSE NULL END ORDER BY m.id), NULL)
  INTO v_statuses_before, v_statuses_after
  FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;

  v_prev_status := public.derive_word_overall_status(COALESCE(v_statuses_before, ARRAY[]::TEXT[]));
  v_new_status  := public.derive_word_overall_status(COALESCE(v_statuses_after, ARRAY[]::TEXT[]));

  DELETE FROM public.meanings WHERE id = p_meaning_id AND user_id = v_uid; -- cascades learning_states

  UPDATE public.user_stats us SET
    total_meanings = GREATEST(0, us.total_meanings - 1),
    learned_words = GREATEST(0, us.learned_words
      - (CASE WHEN v_prev_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
    strong_words = GREATEST(0, us.strong_words
      - (CASE WHEN v_prev_status = 'قوية' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'قوية' THEN 1 ELSE 0 END)),
    weak_words = GREATEST(0, us.weak_words
      - (CASE WHEN v_prev_status = 'ضعيفة' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
    unlearned_words = GREATEST(0, us.unlearned_words
      - (CASE WHEN v_prev_status = 'غير متعلمة' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
    learning_words = GREATEST(0, us.learning_words
      - (CASE WHEN v_prev_status = 'قيد التعلم' THEN 1 ELSE 0 END)
      + (CASE WHEN v_new_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
    updated_at = NOW()
  WHERE us.user_id = v_uid;

  IF v_prev_status IS DISTINCT FROM v_new_status THEN
    FOR v_f_id IN
      SELECT DISTINCT wl.target_id FROM public.word_links wl
      WHERE wl.user_id = v_uid AND wl.word_id = v_word_id AND wl.target_type = 'مجلد'
      ORDER BY wl.target_id
    LOOP
      UPDATE public.folders f SET
        learned_words = GREATEST(0, f.learned_words
          - (CASE WHEN v_prev_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END)),
        strong_words = GREATEST(0, f.strong_words
          - (CASE WHEN v_prev_status = 'قوية' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'قوية' THEN 1 ELSE 0 END)),
        weak_words = GREATEST(0, f.weak_words
          - (CASE WHEN v_prev_status = 'ضعيفة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'ضعيفة' THEN 1 ELSE 0 END)),
        unlearned_words = GREATEST(0, f.unlearned_words
          - (CASE WHEN v_prev_status = 'غير متعلمة' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'غير متعلمة' THEN 1 ELSE 0 END)),
        learning_words = GREATEST(0, f.learning_words
          - (CASE WHEN v_prev_status = 'قيد التعلم' THEN 1 ELSE 0 END)
          + (CASE WHEN v_new_status  = 'قيد التعلم' THEN 1 ELSE 0 END)),
        updated_at = NOW()
      WHERE f.id = v_f_id AND f.user_id = v_uid;
    END LOOP;
  END IF;
END;
$$;

-- 9.5 Atomic Remove Words from Target (or Delete Whole Folder/Topic Safely)
CREATE OR REPLACE FUNCTION public.rpc_remove_words_from_target(
  p_target_type TEXT,
  p_target_id TEXT,
  p_word_ids TEXT[],
  p_delete_target BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_word_id TEXT;
  v_link_id TEXT;
  v_link_prefix TEXT := CASE WHEN p_target_type = 'مجلد' THEN 'lnkf' ELSE 'lnkt' END;
  v_statuses TEXT[];
  v_word_status TEXT;
  v_meaning_cnt INT;
  v_other_links INT;
  v_unlinked INT := 0;
  v_deleted INT := 0;
  v_ids_to_process TEXT[];
BEGIN
  IF p_delete_target THEN
    SELECT COALESCE(array_agg(DISTINCT wl.word_id), '{}')
      INTO v_ids_to_process
    FROM public.word_links wl
    WHERE wl.user_id = v_uid AND wl.target_type = p_target_type AND wl.target_id = p_target_id;
  ELSE
    SELECT COALESCE(array_agg(DISTINCT x), '{}')
      INTO v_ids_to_process
    FROM unnest(COALESCE(p_word_ids, '{}')) AS t(x)
    WHERE x <> '';
  END IF;

  IF p_target_type = 'مجلد' THEN
    PERFORM 1 FROM public.folders f WHERE f.id = p_target_id AND f.user_id = v_uid FOR UPDATE;
  ELSE
    PERFORM 1 FROM public.topics t WHERE t.id = p_target_id AND t.user_id = v_uid FOR UPDATE;
  END IF;

  PERFORM 1 FROM public.user_stats us WHERE us.user_id = v_uid FOR UPDATE;

  FOREACH v_word_id IN ARRAY v_ids_to_process LOOP
    DELETE FROM public.word_links wl
    WHERE wl.user_id = v_uid
      AND wl.target_type = p_target_type
      AND wl.target_id = p_target_id
      AND wl.word_id = v_word_id;
    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    v_unlinked := v_unlinked + 1;

    SELECT array_agg(m.learning_status), COUNT(*)
      INTO v_statuses, v_meaning_cnt
    FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;
    v_word_status := public.derive_word_overall_status(COALESCE(v_statuses, ARRAY[]::TEXT[]));

    IF p_target_type = 'مجلد' THEN
      UPDATE public.folders f SET
        total_words = GREATEST(0, f.total_words - 1),
        learned_words = GREATEST(0, f.learned_words - CASE WHEN v_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END),
        strong_words = GREATEST(0, f.strong_words - CASE WHEN v_word_status = 'قوية' THEN 1 ELSE 0 END),
        weak_words = GREATEST(0, f.weak_words - CASE WHEN v_word_status = 'ضعيفة' THEN 1 ELSE 0 END),
        unlearned_words = GREATEST(0, f.unlearned_words - CASE WHEN v_word_status = 'غير متعلمة' THEN 1 ELSE 0 END),
        learning_words = GREATEST(0, f.learning_words - CASE WHEN v_word_status = 'قيد التعلم' THEN 1 ELSE 0 END),
        updated_at = NOW()
      WHERE f.id = p_target_id AND f.user_id = v_uid;
    ELSE
      UPDATE public.topics t SET
        word_count = GREATEST(0, t.word_count - 1),
        updated_at = NOW()
      WHERE t.id = p_target_id AND t.user_id = v_uid;
    END IF;

    SELECT COUNT(*) INTO v_other_links
    FROM public.word_links wl WHERE wl.user_id = v_uid AND wl.word_id = v_word_id;

    IF v_other_links = 0 THEN
      DELETE FROM public.words w WHERE w.id = v_word_id AND w.user_id = v_uid; -- cascades meanings & learning_states
      IF FOUND THEN
        v_deleted := v_deleted + 1;
        UPDATE public.user_stats us SET
          total_words = GREATEST(0, us.total_words - 1),
          total_meanings = GREATEST(0, us.total_meanings - COALESCE(v_meaning_cnt, 0)),
          learned_words = GREATEST(0, us.learned_words - CASE WHEN v_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END),
          strong_words = GREATEST(0, us.strong_words - CASE WHEN v_word_status = 'قوية' THEN 1 ELSE 0 END),
          weak_words = GREATEST(0, us.weak_words - CASE WHEN v_word_status = 'ضعيفة' THEN 1 ELSE 0 END),
          unlearned_words = GREATEST(0, us.unlearned_words - CASE WHEN v_word_status = 'غير متعلمة' THEN 1 ELSE 0 END),
          learning_words = GREATEST(0, us.learning_words - CASE WHEN v_word_status = 'قيد التعلم' THEN 1 ELSE 0 END),
          updated_at = NOW()
        WHERE us.user_id = v_uid;
      END IF;
    END IF;
  END LOOP;

  IF p_delete_target THEN
    IF p_target_type = 'مجلد' THEN
      DELETE FROM public.folders f WHERE f.id = p_target_id AND f.user_id = v_uid;
    ELSE
      DELETE FROM public.topics t WHERE t.id = p_target_id AND t.user_id = v_uid;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'unlinkedCount', v_unlinked,
    'permanentlyDeletedCount', v_deleted
  );
END;
$$;

-- 9.6 Atomic Copy / Move Words Between Folders & Topics
CREATE OR REPLACE FUNCTION public.rpc_transfer_words_between_targets(
  p_source_type TEXT,
  p_source_id TEXT,
  p_destination_type TEXT,
  p_destination_id TEXT,
  p_word_ids TEXT[],
  p_mode TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := private.assert_authorized_owner();
  v_src_prefix TEXT := CASE WHEN p_source_type = 'مجلد' THEN 'lnkf' ELSE 'lnkt' END;
  v_dst_prefix TEXT := CASE WHEN p_destination_type = 'مجلد' THEN 'lnkf' ELSE 'lnkt' END;
  v_word_id TEXT;
  v_src_link_id TEXT;
  v_dst_link_id TEXT;
  v_statuses TEXT[];
  v_word_status TEXT;
  v_transferred INT := 0;
  v_already INT := 0;
  v_removed INT := 0;
  v_removed_ids TEXT[] := '{}';
  v_unique_ids TEXT[];
BEGIN
  IF p_source_type = p_destination_type AND p_source_id = p_destination_id THEN
    RAISE EXCEPTION 'SAME_SOURCE_AND_DESTINATION' USING ERRCODE = '22023';
  END IF;

  SELECT COALESCE(array_agg(DISTINCT x), '{}') INTO v_unique_ids
  FROM unnest(COALESCE(p_word_ids, '{}')) AS t(x) WHERE x <> '';

  -- Deterministic lock order to prevent deadlocks
  IF p_destination_type = 'مجلد' THEN
    PERFORM 1 FROM public.folders f WHERE f.id = p_destination_id AND f.user_id = v_uid FOR UPDATE;
  ELSE
    PERFORM 1 FROM public.topics t WHERE t.id = p_destination_id AND t.user_id = v_uid FOR UPDATE;
  END IF;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'DESTINATION_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  IF p_mode = 'move' THEN
    IF p_source_type = 'مجلد' THEN
      PERFORM 1 FROM public.folders f WHERE f.id = p_source_id AND f.user_id = v_uid FOR UPDATE;
    ELSE
      PERFORM 1 FROM public.topics t WHERE t.id = p_source_id AND t.user_id = v_uid FOR UPDATE;
    END IF;
  END IF;

  FOREACH v_word_id IN ARRAY v_unique_ids LOOP
    SELECT array_agg(m.learning_status) INTO v_statuses
    FROM public.meanings m WHERE m.word_id = v_word_id AND m.user_id = v_uid;
    v_word_status := public.derive_word_overall_status(COALESCE(v_statuses, ARRAY[]::TEXT[]));

    v_dst_link_id := v_dst_prefix || '_' || p_destination_id || '_' || v_word_id;
    IF EXISTS (
      SELECT 1 FROM public.word_links wl
      WHERE wl.user_id = v_uid
        AND wl.target_type = p_destination_type
        AND wl.target_id = p_destination_id
        AND wl.word_id = v_word_id
    ) THEN
      v_already := v_already + 1;
    ELSE
      INSERT INTO public.word_links (id, user_id, word_id, target_type, target_id)
      VALUES (v_dst_link_id, v_uid, v_word_id, p_destination_type, p_destination_id);
      v_transferred := v_transferred + 1;

      IF p_destination_type = 'مجلد' THEN
        UPDATE public.folders f SET
          total_words = f.total_words + 1,
          learned_words = f.learned_words + CASE WHEN v_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END,
          strong_words = f.strong_words + CASE WHEN v_word_status = 'قوية' THEN 1 ELSE 0 END,
          weak_words = f.weak_words + CASE WHEN v_word_status = 'ضعيفة' THEN 1 ELSE 0 END,
          unlearned_words = f.unlearned_words + CASE WHEN v_word_status = 'غير متعلمة' THEN 1 ELSE 0 END,
          learning_words = f.learning_words + CASE WHEN v_word_status = 'قيد التعلم' THEN 1 ELSE 0 END,
          updated_at = NOW()
        WHERE f.id = p_destination_id AND f.user_id = v_uid;
      ELSE
        UPDATE public.topics t SET word_count = t.word_count + 1, updated_at = NOW()
        WHERE t.id = p_destination_id AND t.user_id = v_uid;
      END IF;
    END IF;

    IF p_mode = 'move' THEN
      DELETE FROM public.word_links wl
      WHERE wl.user_id = v_uid
        AND wl.target_type = p_source_type
        AND wl.target_id = p_source_id
        AND wl.word_id = v_word_id;
      IF FOUND THEN
        v_removed := v_removed + 1;
        v_removed_ids := v_removed_ids || v_word_id;
        IF p_source_type = 'مجلد' THEN
          UPDATE public.folders f SET
            total_words = GREATEST(0, f.total_words - 1),
            learned_words = GREATEST(0, f.learned_words - CASE WHEN v_word_status IN ('قوية', 'ضعيفة', 'قيد التعلم') THEN 1 ELSE 0 END),
            strong_words = GREATEST(0, f.strong_words - CASE WHEN v_word_status = 'قوية' THEN 1 ELSE 0 END),
            weak_words = GREATEST(0, f.weak_words - CASE WHEN v_word_status = 'ضعيفة' THEN 1 ELSE 0 END),
            unlearned_words = GREATEST(0, f.unlearned_words - CASE WHEN v_word_status = 'غير متعلمة' THEN 1 ELSE 0 END),
            learning_words = GREATEST(0, f.learning_words - CASE WHEN v_word_status = 'قيد التعلم' THEN 1 ELSE 0 END),
            updated_at = NOW()
          WHERE f.id = p_source_id AND f.user_id = v_uid;
        ELSE
          UPDATE public.topics t SET word_count = GREATEST(0, t.word_count - 1), updated_at = NOW()
          WHERE t.id = p_source_id AND t.user_id = v_uid;
        END IF;
      END IF;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'transferredCount', v_transferred,
    'alreadyInDestinationCount', v_already,
    'removedFromSourceCount', v_removed,
    'removedWordIds', to_jsonb(v_removed_ids)
  );
END;
$$;

-- 10. Explicit API Privileges (REQUIRED because Auto-Grant is disabled)

-- 10.1 Revoke ALL from PUBLIC & anon on all public tables
REVOKE ALL ON TABLE
  public.app_settings,
  public.user_stats,
  public.daily_quotas,
  public.folders,
  public.topics,
  public.words,
  public.verb_conjugations,
  public.meanings,
  public.word_links,
  public.learning_states,
  public.review_logs,
  public.import_jobs,
  public.grammar_progress,
  public.sync_tombstones
FROM PUBLIC, anon;

-- 10.2 Least-privilege grants to authenticated (matches app + RLS)
GRANT SELECT, INSERT, UPDATE ON TABLE public.app_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.user_stats TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.daily_quotas TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.folders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.words TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.verb_conjugations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.meanings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.word_links TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.learning_states TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.import_jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.grammar_progress TO authenticated;

-- Immutable review_logs: no UPDATE / DELETE grant
GRANT SELECT, INSERT ON TABLE public.review_logs TO authenticated;

-- Tombstones: read-only for authenticated (triggers insert via SECURITY DEFINER)
GRANT SELECT ON TABLE public.sync_tombstones TO authenticated;

-- 10.3 Full access to service_role (backend admin / migration scripts)
GRANT ALL ON TABLE
  public.app_settings,
  public.user_stats,
  public.daily_quotas,
  public.folders,
  public.topics,
  public.words,
  public.verb_conjugations,
  public.meanings,
  public.word_links,
  public.learning_states,
  public.review_logs,
  public.import_jobs,
  public.grammar_progress,
  public.sync_tombstones
TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.sync_tombstones_seq_id_seq TO service_role;

-- 10.4 Explicit Function & RPC EXECUTE Grants
REVOKE ALL ON FUNCTION public.validate_word_link_target() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.validate_meaning_refs() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.protect_user_pk_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.protect_id_user_created_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.protect_id_user_update() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.prevent_review_log_mutation() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.trim_completed_import_job() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.record_sync_tombstone() FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION public.rpc_get_folders_with_due(TIMESTAMPTZ) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_get_home_dashboard_bundle(INTEGER, INTEGER, INTEGER, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_get_words_page_for_target(TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_get_tadhakkur_candidates(TEXT, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_get_daily_session_queue(TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, BOOLEAN, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_record_meaning_review(TEXT, TEXT, SMALLINT, TEXT, TEXT, TIMESTAMPTZ, JSONB, INTEGER, INTEGER, TEXT, TEXT, INTEGER, TEXT[], BOOLEAN, TEXT, TIMESTAMPTZ, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_save_words_batch_to_target(TEXT, TEXT, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_add_meaning_to_word(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT[], JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_delete_single_meaning(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_remove_words_from_target(TEXT, TEXT, TEXT[], BOOLEAN) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_transfer_words_between_targets(TEXT, TEXT, TEXT, TEXT, TEXT[], TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.rpc_get_folders_with_due(TIMESTAMPTZ) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_get_home_dashboard_bundle(INTEGER, INTEGER, INTEGER, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_get_words_page_for_target(TEXT, TEXT, INTEGER, INTEGER) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_get_tadhakkur_candidates(TEXT, INTEGER) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_get_daily_session_queue(TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, BOOLEAN, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_record_meaning_review(TEXT, TEXT, SMALLINT, TEXT, TEXT, TIMESTAMPTZ, JSONB, INTEGER, INTEGER, TEXT, TEXT, INTEGER, TEXT[], BOOLEAN, TEXT, TIMESTAMPTZ, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_save_words_batch_to_target(TEXT, TEXT, JSONB) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_add_meaning_to_word(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT[], JSONB) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_delete_single_meaning(TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_remove_words_from_target(TEXT, TEXT, TEXT[], BOOLEAN) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.rpc_transfer_words_between_targets(TEXT, TEXT, TEXT, TEXT, TEXT[], TEXT) TO authenticated, service_role;

COMMIT;

-- Reload PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';
