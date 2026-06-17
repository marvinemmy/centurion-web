"""
fill_translations.py — Remplit les 48 clés manquantes dans les 17 fichiers messages/*.json
en utilisant l'API Anthropic disponible localement.
Usage : python fill_translations.py
"""
import json
import os
import sys
import time
from pathlib import Path

# Force UTF-8 stdout/stderr on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

MESSAGES_DIR = Path(__file__).parent / "messages"
ANTHROPIC_KEY = os.getenv(
    "ANTHROPIC_API_KEY",
    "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"
)

LANGUAGES = [
    ("ar", "Arabic"),
    ("hi", "Hindi"),
    ("es", "Spanish"),
    ("pt", "Portuguese"),
    ("de", "German"),
    ("ja", "Japanese"),
    ("ko", "Korean"),
    ("ru", "Russian"),
    ("it", "Italian"),
    ("nl", "Dutch"),
    ("pl", "Polish"),
    ("tr", "Turkish"),
    ("vi", "Vietnamese"),
    ("id", "Indonesian"),
    ("sv", "Swedish"),
    ("da", "Danish"),
    ("nb", "Norwegian Bokmål"),
]

# The 48 missing English values to translate
MISSING_EN = {
    "results.heroLabel": "RESULTS — TESTIMONIALS",
    "results.heroTitle": "lives",
    "results.heroTitleSuffix": "transformed.",
    "results.heroSub": "Measurable results. Entrepreneurs who succeed. Not marketing — reality.",
    "results.statStudents": "Active students",
    "results.statSatisfaction": "Satisfaction",
    "results.statRating": "Avg rating",
    "results.statResults": "Results in <90 days",
    "results.filterAll": "All",
    "results.filterMarketing": "Marketing",
    "results.filterFunnels": "Funnels",
    "results.filterBusiness": "Business",
    "results.filterContent": "Content",
    "results.filterMindset": "Mindset",
    "results.yourStory": "Your success story starts here.",
    "results.yourStorySub": "Join 12,400+ entrepreneurs who chose to build.",
    "results.ctaPrimary": "Get access →",
    "results.ctaSecondary": "See pricing",
    "about.heroLabel": "ABOUT — MARCUS VANCE",
    "about.heroTitle": "The",
    "about.heroTitleEm": "Method.",
    "about.heroSub": "A framework built on 15 years of digital marketing, tested on 12,400+ entrepreneurs.",
    "about.missionLabel": "MISSION",
    "about.missionTitle": "Knowledge that generates income.",
    "about.missionBody": "Most business education teaches theory. We teach systems — tested frameworks that generate real, measurable revenue. Every course is built from field experience, not academic research.",
    "podcast.heroLabel": "PODCAST — MARCUS VANCE",
    "podcast.heroTitle": "Business",
    "podcast.heroTitleEm": "intelligence.",
    "podcast.heroSub": "Exclusive episodes on strategy, intelligence, and the Marcus Vance network — available in the app.",
    "podcast.listenOn": "LISTEN ON",
    "podcast.latestEpisode": "Latest episode",
    "podcast.allEpisodes": "All episodes →",
    "podcast.minutes": "min",
    "podcast.episode": "EP.",
    "podcast.save": "Save",
    "podcast.saved": "Saved",
    "podcast.noEpisodes": "No episodes yet — check back soon.",
    "faq.cat1": "Courses & Access",
    "faq.cat2": "Payment & Pricing",
    "faq.cat3": "Guarantees",
    "faq.cat4": "Results",
    "contact.info1Title": "Self-serve first",
    "contact.info1Desc": "Most issues — refunds, billing, access — resolve in under 60 seconds using the knowledge base. No wait.",
    "contact.info2Title": "AI response",
    "contact.info2Desc": "If you open a ticket, Marcus AI reviews it within minutes and provides a personalised answer.",
    "contact.info3Title": "Human follow-up",
    "contact.info3Desc": "A human agent reviews every open ticket. Complex issues are escalated within 24h.",
    "meta.siteTitle": "Marcus Vance — Build Skills That Generate Income",
    "meta.siteDesc": "12,400+ entrepreneurs trained. 75 premium courses in digital marketing, funnels, online business.",
    "footer.tagline": "Courses. Podcasts. Distributed intelligence. One app.",
}


def _deep_set(d: dict, key_path: str, value: str):
    parts = key_path.split(".")
    node = d
    for part in parts[:-1]:
        if part not in node or not isinstance(node[part], dict):
            node[part] = {}
        node = node[part]
    node[parts[-1]] = value


def _deep_get(d: dict, key_path: str):
    parts = key_path.split(".")
    node = d
    for part in parts:
        if not isinstance(node, dict):
            return None
        node = node.get(part)
        if node is None:
            return None
    return node


def call_anthropic(prompt: str) -> str:
    import anthropic
    client = anthropic.Anthropic(api_key=ANTHROPIC_KEY)
    msg = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=4096,
        messages=[{"role": "user", "content": prompt}],
    )
    return msg.content[0].text.strip()


def translate_for_lang(lang: str, lang_name: str, missing_keys: dict) -> dict:
    lines = "\n".join(f'  "{k}": {json.dumps(v)}' for k, v in missing_keys.items())
    prompt = f"""Translate these UI strings from English to {lang_name} for a business education platform called "Marcus Vance".

RULES:
- Keep → arrows unchanged
- Keep <90 as-is
- Keep {{n}} placeholders unchanged
- Do NOT translate "Marcus Vance", "Funnels", "SEO", "Mindset" (brand terms)
- "EP." can be translated to a local abbreviation for "Episode" or kept as EP.
- "LISTEN ON" should be translated
- Return ONLY a valid JSON object with the same keys, nothing else, no markdown code blocks

INPUT (English):
{{
{lines}
}}

OUTPUT (JSON in {lang_name}):"""

    raw = call_anthropic(prompt)
    # Strip markdown if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    try:
        start = raw.index("{")
        end = raw.rindex("}") + 1
        return json.loads(raw[start:end])
    except Exception as e:
        print(f"  [{lang}] JSON parse error: {e}")
        print(f"  Raw snippet: {raw[:300]}")
        return {}


def process_lang(lang: str, lang_name: str) -> int:
    path = MESSAGES_DIR / f"{lang}.json"
    if path.exists():
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    else:
        data = {}

    # Find which keys are actually missing
    missing = {k: v for k, v in MISSING_EN.items() if _deep_get(data, k) is None}
    if not missing:
        print(f"  [{lang}] ✓ Déjà complet")
        return 0

    print(f"  [{lang}] {len(missing)} clés → traduction {lang_name}...")
    translated = translate_for_lang(lang, lang_name, missing)
    if not translated:
        return 0

    for key, val in translated.items():
        if key in MISSING_EN:  # safety: only inject expected keys
            _deep_set(data, key, val)

    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"  [{lang}] ✓ {len(translated)} clés ajoutées")
    return len(translated)


if __name__ == "__main__":
    total = 0
    for lang, lang_name in LANGUAGES:
        try:
            n = process_lang(lang, lang_name)
            total += n
            if n > 0:
                time.sleep(1)  # brief pause between requests
        except Exception as e:
            print(f"  [{lang}] ERREUR: {e}")
            time.sleep(3)
    print(f"\nTerminé — {total} clés ajoutées au total")
