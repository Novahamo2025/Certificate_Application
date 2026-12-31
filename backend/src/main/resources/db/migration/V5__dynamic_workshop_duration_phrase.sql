-- Replace hardcoded 'ONE WEEK' in Workshop completion_phrase with dynamic {DURATION} placeholder
UPDATE certificate_categories
SET completion_phrase = REPLACE(completion_phrase, 'ONE WEEK', '{DURATION}')
WHERE code = 'WORKSHOP'
  AND completion_phrase LIKE '%ONE WEEK%';
