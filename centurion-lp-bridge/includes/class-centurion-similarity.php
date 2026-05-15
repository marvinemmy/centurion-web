<?php
declare(strict_types=1);

/**
 * Centurion Similarity — Jaccard coefficient on character trigrams.
 *
 * Usage:
 *   $score = Centurion_Similarity::jaccard('Audience Segmentation', 'Audience Analysis');
 *   // returns float 0.0–1.0  (1.0 = identical)
 *
 *   $dupes = Centurion_Similarity::find_similar($titles, 0.80);
 *   // returns pairs [['a' => 'Title A', 'b' => 'Title B', 'score' => 0.83], ...]
 */
class Centurion_Similarity {

    // ── Normalisation ─────────────────────────────────────────────────────────

    /**
     * Lowercase, strip punctuation, collapse whitespace.
     */
    public static function normalize(string $text): string {
        $text = mb_strtolower($text, 'UTF-8');
        // Remove all characters that are not letters, digits, or space
        $text = preg_replace('/[^\p{L}\p{N}\s]/u', '', $text) ?? $text;
        $text = (string) preg_replace('/\s+/', ' ', trim($text));
        return $text;
    }

    // ── Trigram set ───────────────────────────────────────────────────────────

    /**
     * Build the set of character trigrams from a normalized string.
     * Padding with spaces ensures edge characters form trigrams too.
     *
     * @return array<string,true>  keys are the trigrams (set semantics via array keys)
     */
    public static function trigrams(string $normalized): array {
        if (mb_strlen($normalized, 'UTF-8') < 3) {
            // For very short strings treat the whole string as one "trigram"
            return [$normalized => true];
        }

        $padded = ' ' . $normalized . ' ';
        $len    = mb_strlen($padded, 'UTF-8');
        $set    = [];

        for ($i = 0; $i <= $len - 3; $i++) {
            $tg       = mb_substr($padded, $i, 3, 'UTF-8');
            $set[$tg] = true;
        }

        return $set;
    }

    // ── Jaccard ───────────────────────────────────────────────────────────────

    /**
     * Jaccard similarity between two strings using character trigrams.
     *
     * @return float  0.0 (completely different) to 1.0 (identical)
     */
    public static function jaccard(string $a, string $b): float {
        $ta = self::trigrams(self::normalize($a));
        $tb = self::trigrams(self::normalize($b));

        if (empty($ta) && empty($tb)) return 1.0;
        if (empty($ta) || empty($tb)) return 0.0;

        $intersection = count(array_intersect_key($ta, $tb));
        $union        = count($ta) + count($tb) - $intersection;

        return $union === 0 ? 1.0 : $intersection / $union;
    }

    // ── Bulk helpers ──────────────────────────────────────────────────────────

    /**
     * Find all pairs in $titles whose Jaccard score >= $threshold.
     *
     * Runs in O(n²) — acceptable for ≤ 50 section/lesson titles.
     *
     * @param  list<string> $titles
     * @param  float        $threshold  e.g. 0.80
     * @return list<array{a:string, b:string, score:float}>
     */
    public static function find_similar(array $titles, float $threshold = 0.80): array {
        $pairs = [];
        $count = count($titles);

        for ($i = 0; $i < $count - 1; $i++) {
            for ($j = $i + 1; $j < $count; $j++) {
                $score = self::jaccard($titles[$i], $titles[$j]);
                if ($score >= $threshold) {
                    $pairs[] = [
                        'a'     => $titles[$i],
                        'b'     => $titles[$j],
                        'score' => round($score, 4),
                    ];
                }
            }
        }

        return $pairs;
    }

    /**
     * Check whether ANY pair in $titles exceeds the threshold.
     * Short-circuits on the first hit — faster for blocking checks.
     *
     * @param list<string> $titles
     */
    public static function has_similar_pair(array $titles, float $threshold = 0.80): bool {
        $count = count($titles);
        for ($i = 0; $i < $count - 1; $i++) {
            for ($j = $i + 1; $j < $count; $j++) {
                if (self::jaccard($titles[$i], $titles[$j]) >= $threshold) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns the first similar pair found, or null.
     *
     * @param list<string> $titles
     * @return array{a:string,b:string,score:float}|null
     */
    public static function first_similar_pair(array $titles, float $threshold = 0.80): ?array {
        $count = count($titles);
        for ($i = 0; $i < $count - 1; $i++) {
            for ($j = $i + 1; $j < $count; $j++) {
                $score = self::jaccard($titles[$i], $titles[$j]);
                if ($score >= $threshold) {
                    return ['a' => $titles[$i], 'b' => $titles[$j], 'score' => round($score, 4)];
                }
            }
        }
        return null;
    }
}
