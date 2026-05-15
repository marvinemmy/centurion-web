<?php
declare(strict_types=1);

/**
 * Centurion Pre-Insertion Checks — validates the JSON payload BEFORE any wp_insert_post.
 * All checks are atomic and populate the shared Centurion_Quality_Report.
 */
class Centurion_Pre_Insertion_Checks {

    const LAYER = 'pre';

    const PLACEHOLDER_PATTERNS = [
        'lorem ipsum', '\btodo\b', '\bfixme\b', '\[insert', '{{', '\bplaceholder\b', '\btbd\b', '\btba\b',
    ];

    const GENERIC_AI_PHRASES = [
        "in today's fast-paced world",
        "whether you're",
        "delve into",
        "navigate the landscape",
        "in conclusion",
        "it's important to note",
        "it is important to note",
    ];

    private array $data;
    private Centurion_Quality_Report $report;

    // Derived curriculum stats (computed once)
    private int    $section_count  = 0;
    private int    $lesson_count   = 0;
    private int    $quiz_count     = 0;
    private array  $section_titles = [];
    private array  $lesson_titles  = [];   // global across all sections

    public function __construct(array $data) {
        $this->data = $data;
    }

    public function run(Centurion_Quality_Report $report): void {
        $this->report = $report;
        $this->compute_stats();

        $checks = [
            'unique_section_titles',
            'section_title_similarity',
            'unique_lesson_titles_global',
            'lesson_title_similarity',
            'lesson_naming_consistency',
            'quiz_has_questions',
            'question_has_answers',
            'question_has_exactly_one_correct',
            'quiz_numbering_matches_position',
            'section_min_lessons',
            'content_min_length',
            'features_match_curriculum',
            'no_placeholder_content',
            'no_generic_ai_phrases',
        ];

        foreach ($checks as $check) {
            if ($report->is_disabled($check)) continue;
            try {
                $this->$check();
            } catch (Throwable $e) {
                error_log("[Centurion Quality] Pre-check '{$check}' threw: " . $e->getMessage());
                $report->fail($check, self::LAYER, 'BLOCKING',
                    "Check threw an exception: " . $e->getMessage());
            }
        }
    }

    // ── Internal helpers ──────────────────────────────────────────────────────

    private function compute_stats(): void {
        $sections = $this->data['sections'] ?? [];
        $this->section_count  = count($sections);
        $this->section_titles = [];
        $this->lesson_titles  = [];
        $this->lesson_count   = 0;
        $this->quiz_count     = 0;

        foreach ($sections as $section) {
            $this->section_titles[] = trim((string)($section['section_title'] ?? ''));
            foreach ($section['lessons'] ?? [] as $lesson) {
                $this->lesson_titles[] = trim((string)($lesson['lesson_title'] ?? ''));
                $this->lesson_count++;
                foreach ($lesson['quizzes'] ?? [] as $quiz) {
                    $this->quiz_count++;
                    // count section-level quiz questions too for stats
                }
            }
            // section-level quizzes (backward compat)
            foreach ($section['quizzes'] ?? [] as $_q) {
                $this->quiz_count++;
            }
        }
    }

    /** Collect all text in the payload for full-content checks */
    private function collect_all_text(): string {
        $parts = [
            $this->data['title']           ?? '',
            $this->data['description']     ?? '',
            $this->data['excerpt']         ?? '',
            $this->data['meta_description']?? '',
            implode(' ', (array)($this->data['key_features']    ?? [])),
            implode(' ', (array)($this->data['target_audience'] ?? [])),
            implode(' ', (array)($this->data['requirements']    ?? [])),
        ];
        foreach ($this->data['sections'] ?? [] as $sec) {
            $parts[] = $sec['section_title']       ?? '';
            $parts[] = $sec['section_description'] ?? '';
            foreach ($sec['lessons'] ?? [] as $lesson) {
                $parts[] = $lesson['lesson_title']       ?? '';
                $parts[] = $lesson['lesson_description'] ?? '';
                foreach ($lesson['quizzes'] ?? [] as $quiz) {
                    $parts[] = $quiz['quiz_title']       ?? '';
                    $parts[] = $quiz['quiz_description'] ?? '';
                    foreach ($quiz['questions'] ?? [] as $q) {
                        $parts[] = $q['question_title']       ?? '';
                        $parts[] = $q['question_description'] ?? '';
                        $parts = array_merge($parts, (array)($q['options'] ?? []));
                    }
                }
            }
            foreach ($sec['quizzes'] ?? [] as $quiz) {
                $parts[] = $quiz['quiz_title']       ?? '';
                $parts[] = $quiz['quiz_description'] ?? '';
                foreach ($quiz['questions'] ?? [] as $q) {
                    $parts[] = $q['question_title']       ?? '';
                    $parts[] = $q['question_description'] ?? '';
                }
            }
        }
        return implode("\n", $parts);
    }

    // ── Checks ────────────────────────────────────────────────────────────────

    private function unique_section_titles(): void {
        if ($this->section_count === 0) {
            $this->report->fail('unique_section_titles', self::LAYER, 'BLOCKING',
                'No sections found in payload', 'Add at least 1 section to the course');
            return;
        }
        $normalized = array_map(fn($t) => mb_strtolower(trim($t), 'UTF-8'), $this->section_titles);
        $dupes = array_diff_assoc($normalized, array_unique($normalized));
        if ($dupes) {
            $this->report->fail('unique_section_titles', self::LAYER, 'BLOCKING',
                'Duplicate section title(s): ' . implode(', ', array_map(fn($t) => "\"{$t}\"", array_unique($dupes))),
                'Each section must have a unique title',
                'sections:' . implode(',', array_keys($dupes)));
        } else {
            $this->report->pass('unique_section_titles', self::LAYER, 'BLOCKING',
                "All {$this->section_count} section titles are unique");
        }
    }

    private function section_title_similarity(): void {
        if (count($this->section_titles) < 2) {
            $this->report->pass('section_title_similarity', self::LAYER, 'BLOCKING', 'Only 1 section — skip similarity');
            return;
        }
        $pair = Centurion_Similarity::first_similar_pair($this->section_titles, 0.80);
        if ($pair) {
            $this->report->fail('section_title_similarity', self::LAYER, 'BLOCKING',
                sprintf('Sections too similar (Jaccard %.0f%%): "%s" ↔ "%s"',
                    $pair['score'] * 100, $pair['a'], $pair['b']),
                'Rewrite one of the sections to cover a clearly different topic');
        } else {
            $this->report->pass('section_title_similarity', self::LAYER, 'BLOCKING',
                'No sections are too similar (threshold 80%)');
        }
    }

    private function unique_lesson_titles_global(): void {
        $normalized = array_map(fn($t) => mb_strtolower(trim($t), 'UTF-8'), $this->lesson_titles);
        $dupes = array_diff_assoc($normalized, array_unique($normalized));
        if ($dupes) {
            $this->report->fail('unique_lesson_titles_global', self::LAYER, 'BLOCKING',
                'Duplicate lesson title(s) across the course: ' . implode(', ', array_map(fn($t) => "\"{$t}\"", array_unique($dupes))),
                'Each lesson must have a globally unique title',
                'lessons:' . implode(',', array_keys($dupes)));
        } else {
            $this->report->pass('unique_lesson_titles_global', self::LAYER, 'BLOCKING',
                "All {$this->lesson_count} lesson titles are globally unique");
        }
    }

    private function lesson_title_similarity(): void {
        if (count($this->lesson_titles) < 2) {
            $this->report->pass('lesson_title_similarity', self::LAYER, 'WARNING', 'Not enough lessons to compare');
            return;
        }
        $pair = Centurion_Similarity::first_similar_pair($this->lesson_titles, 0.85);
        if ($pair) {
            $this->report->fail('lesson_title_similarity', self::LAYER, 'WARNING',
                sprintf('Lesson titles too similar (Jaccard %.0f%%): "%s" ↔ "%s"',
                    $pair['score'] * 100, $pair['a'], $pair['b']),
                'Differentiate lesson topics more clearly');
        } else {
            $this->report->pass('lesson_title_similarity', self::LAYER, 'WARNING',
                'All lesson titles are sufficiently distinct');
        }
    }

    private function lesson_naming_consistency(): void {
        if (count($this->lesson_titles) < 2) {
            $this->report->pass('lesson_naming_consistency', self::LAYER, 'WARNING', 'Not enough lessons to check');
            return;
        }
        $has_prefix  = fn($t) => (bool) preg_match('/^Lesson\s+\d+\.\d+\s*:/i', $t);
        $with         = count(array_filter($this->lesson_titles, $has_prefix));
        $without      = count($this->lesson_titles) - $with;
        if ($with > 0 && $without > 0) {
            $this->report->fail('lesson_naming_consistency', self::LAYER, 'WARNING',
                "{$with} lessons use 'Lesson X.Y:' prefix, {$without} do not — mixed naming pattern",
                'Standardize: either ALL lessons use "Lesson X.Y: Title" or NONE do');
        } else {
            $this->report->pass('lesson_naming_consistency', self::LAYER, 'WARNING',
                'Lesson naming pattern is consistent across all lessons');
        }
    }

    private function quiz_has_questions(): void {
        $failures = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            $this->each_quiz($section, $si, function($quiz, $loc) use (&$failures) {
                $count = count($quiz['questions'] ?? []);
                if ($count < 3) {
                    $failures[] = "\"{$quiz['quiz_title']}\" ({$loc}): {$count} question(s)";
                }
            });
        }
        if ($failures) {
            $this->report->fail('quiz_has_questions', self::LAYER, 'BLOCKING',
                count($failures) . " quiz(zes) have < 3 questions: " . implode('; ', array_slice($failures, 0, 5)),
                'Each quiz must have at least 3 questions');
        } else {
            $this->report->pass('quiz_has_questions', self::LAYER, 'BLOCKING',
                "All quizzes have ≥ 3 questions");
        }
    }

    private function question_has_answers(): void {
        $failures = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            $this->each_quiz($section, $si, function($quiz, $loc) use (&$failures) {
                foreach ($quiz['questions'] ?? [] as $qi => $q) {
                    $opts = count($q['options'] ?? []);
                    if ($opts < 2) {
                        $failures[] = "Q{$qi} of \"{$quiz['quiz_title']}\" ({$loc}): {$opts} option(s)";
                    }
                }
            });
        }
        if ($failures) {
            $this->report->fail('question_has_answers', self::LAYER, 'BLOCKING',
                count($failures) . " question(s) have < 2 options: " . implode('; ', array_slice($failures, 0, 5)),
                'Each question must have at least 2 answer options');
        } else {
            $this->report->pass('question_has_answers', self::LAYER, 'BLOCKING',
                'All questions have ≥ 2 answer options');
        }
    }

    private function question_has_exactly_one_correct(): void {
        $failures = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            $this->each_quiz($section, $si, function($quiz, $loc) use (&$failures) {
                foreach ($quiz['questions'] ?? [] as $qi => $q) {
                    $opts    = (array)($q['options'] ?? []);
                    $correct = (string)($q['correct_answer'] ?? '');
                    if (!$correct || !in_array($correct, $opts, true)) {
                        $failures[] = "Q{$qi} of \"{$quiz['quiz_title']}\" ({$loc}): correct_answer not in options";
                    }
                }
            });
        }
        if ($failures) {
            $this->report->fail('question_has_exactly_one_correct', self::LAYER, 'BLOCKING',
                count($failures) . " question(s) have invalid correct_answer: " . implode('; ', array_slice($failures, 0, 5)),
                'correct_answer must be an exact match of one of the options strings');
        } else {
            $this->report->pass('question_has_exactly_one_correct', self::LAYER, 'BLOCKING',
                'All questions have exactly one valid correct answer');
        }
    }

    private function quiz_numbering_matches_position(): void {
        $issues = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            $sec_num = $si + 1;
            $this->each_quiz($section, $si, function($quiz, $_loc) use (&$issues, $sec_num) {
                $title = (string)($quiz['quiz_title'] ?? '');
                if (preg_match('/Quiz\s+(\d+)\.(\d+)/i', $title, $m)) {
                    $claimed = (int)$m[1];
                    if ($claimed !== $sec_num) {
                        $issues[] = "\"{$title}\" is in section {$sec_num} but numbered as {$claimed}";
                    }
                }
            });
        }
        if ($issues) {
            $this->report->fail('quiz_numbering_matches_position', self::LAYER, 'WARNING',
                count($issues) . " quiz(zes) have mismatched section numbers: " . implode('; ', array_slice($issues, 0, 3)),
                'Rename quiz titles so the first number matches the section index (e.g. Quiz 3.5 = section 3)');
        } else {
            $this->report->pass('quiz_numbering_matches_position', self::LAYER, 'WARNING',
                'Quiz section numbers match their actual position');
        }
    }

    private function section_min_lessons(): void {
        $issues = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            $count = count($section['lessons'] ?? []);
            if ($count < 3) {
                $issues[] = "Section " . ($si + 1) . " \"{$section['section_title']}\" has {$count} lesson(s)";
            }
        }
        if ($issues) {
            $this->report->fail('section_min_lessons', self::LAYER, 'WARNING',
                count($issues) . " section(s) have < 3 lessons: " . implode('; ', $issues),
                'Each section should have at least 3 lessons');
        } else {
            $this->report->pass('section_min_lessons', self::LAYER, 'WARNING',
                'All sections have ≥ 3 lessons');
        }
    }

    private function content_min_length(): void {
        $short = [];
        foreach ($this->data['sections'] ?? [] as $si => $section) {
            foreach ($section['lessons'] ?? [] as $li => $lesson) {
                $raw  = (string)($lesson['lesson_description'] ?? '');
                $text = mb_strlen(strip_tags($raw), 'UTF-8');
                if ($text < 200) {
                    $short[] = "L" . ($si + 1) . "." . ($li + 1) . " \"{$lesson['lesson_title']}\": {$text} chars";
                }
            }
        }
        if ($short) {
            $this->report->fail('content_min_length', self::LAYER, 'WARNING',
                count($short) . " lesson(s) have < 200 chars: " . implode('; ', array_slice($short, 0, 5)),
                'Each lesson description should be at least 200 characters of plain text');
        } else {
            $this->report->pass('content_min_length', self::LAYER, 'WARNING',
                "All {$this->lesson_count} lessons meet the 200-char minimum");
        }
    }

    private function features_match_curriculum(): void {
        $features = (array)($this->data['key_features'] ?? []);
        if (!$features) {
            $this->report->pass('features_match_curriculum', self::LAYER, 'BLOCKING',
                'No key_features to validate against curriculum');
            return;
        }

        $all_text = implode(' ', $features);
        $issues   = [];

        // Map pattern → actual count → labels
        $checks = [
            ['/\b(\d+)\s+(?:modules?|sections?)/i', $this->section_count, 'sections'],
            ['/\b(\d+)\s+lessons?/i',               $this->lesson_count,  'lessons'],
            ['/\b(\d+)\s+quizzes?/i',               $this->quiz_count,    'quizzes'],
        ];
        foreach ($checks as [$pat, $actual, $label]) {
            if (preg_match($pat, $all_text, $m)) {
                $claimed = (int)$m[1];
                if ($claimed !== $actual) {
                    $issues[] = "key_features claims {$claimed} {$label} but curriculum has {$actual}";
                }
            }
        }

        if ($issues) {
            $this->report->fail('features_match_curriculum', self::LAYER, 'BLOCKING',
                implode('; ', $issues),
                'Update key_features to reflect the actual curriculum counts');
        } else {
            $this->report->pass('features_match_curriculum', self::LAYER, 'BLOCKING',
                'key_features counts match the curriculum');
        }
    }

    private function no_placeholder_content(): void {
        $all = mb_strtolower($this->collect_all_text(), 'UTF-8');
        $found = [];
        foreach (self::PLACEHOLDER_PATTERNS as $pat) {
            if (preg_match('/' . $pat . '/i', $all)) {
                $found[] = str_replace('\\b', '', $pat);
            }
        }
        if ($found) {
            $this->report->fail('no_placeholder_content', self::LAYER, 'BLOCKING',
                'Placeholder content detected: ' . implode(', ', $found),
                'Remove all placeholder text before publishing',
                'patterns:' . implode(',', $found));
        } else {
            $this->report->pass('no_placeholder_content', self::LAYER, 'BLOCKING',
                'No placeholder content detected');
        }
    }

    private function no_generic_ai_phrases(): void {
        $all   = mb_strtolower($this->collect_all_text(), 'UTF-8');
        $hits  = 0;
        $found = [];
        foreach (self::GENERIC_AI_PHRASES as $phrase) {
            if (mb_strpos($all, $phrase, 0, 'UTF-8') !== false) {
                $hits++;
                $found[] = "\"{$phrase}\"";
            }
        }
        if ($hits > 3) {
            $this->report->fail('no_generic_ai_phrases', self::LAYER, 'WARNING',
                "{$hits} generic AI filler phrases detected: " . implode(', ', $found),
                'Rewrite content to be specific and avoid generic AI phrasing');
        } else {
            $this->report->pass('no_generic_ai_phrases', self::LAYER, 'WARNING',
                "{$hits}/6 generic AI phrases detected (threshold: > 3)");
        }
    }

    // ── Utility ───────────────────────────────────────────────────────────────

    /** Iterate every quiz in a section (both lesson-level and section-level) */
    private function each_quiz(array $section, int $si, callable $fn): void {
        foreach ($section['lessons'] ?? [] as $li => $lesson) {
            foreach ($lesson['quizzes'] ?? [] as $quiz) {
                $fn($quiz, "S" . ($si + 1) . "L" . ($li + 1));
            }
        }
        foreach ($section['quizzes'] ?? [] as $qi => $quiz) {
            $fn($quiz, "S" . ($si + 1) . "Q" . ($qi + 1));
        }
    }
}
