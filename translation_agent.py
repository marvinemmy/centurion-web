"""
translation_agent.py — Complète automatiquement les fichiers messages/*.json
pour les 20 langues du site Marcus Vance.

Fonctionnement :
  1. Charge en.json comme référence
  2. Pour chaque langue, détecte les clés manquantes
  3. Envoie un batch Groq pour traduire les valeurs manquantes
  4. Fusionne + sauvegarde le fichier JSON
  5. Log les statistiques

Usage :
  python translation_agent.py [--lang fr,es,zh] [--force]
  GROQ_API_KEY=sk-... python translation_agent.py
"""

import json
import os
import sys
import time
import urllib.request
from pathlib import Path

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
MESSAGES_DIR = Path(__file__).parent / "messages"
GROQ_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = "llama-3.3-70b-versatile"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

# Priority order — highest traffic / ad spend first
LANG_PRIORITY = [
    ("zh", "Chinese (Simplified)", "简体中文"),
    ("ar", "Arabic", "العربية"),
    ("hi", "Hindi", "हिंदी"),
    ("es", "Spanish", "Español"),
    ("pt", "Portuguese", "Português"),
    ("de", "German", "Deutsch"),
    ("ja", "Japanese", "日本語"),
    ("ko", "Korean", "한국어"),
    ("ru", "Russian", "Русский"),
    ("fr", "French", "Français"),
    ("it", "Italian", "Italiano"),
    ("nl", "Dutch", "Nederlands"),
    ("pl", "Polish", "Polski"),
    ("tr", "Turkish", "Türkçe"),
    ("vi", "Vietnamese", "Tiếng Việt"),
    ("id", "Indonesian", "Bahasa Indonesia"),
    ("sv", "Swedish", "Svenska"),
    ("da", "Danish", "Dansk"),
    ("nb", "Norwegian", "Norsk"),
]

# Keys to SKIP translation (brand names, labels meant to stay in English for branding)
SKIP_TRANSLATE_PATTERNS = {
    "phases[].phase",   # "PHASE/LEARN" — brand design choice
    "phases[].num",     # "001", "002" — numbers
    "phases[].tag",     # "FOUNDATIONS", "ACTION" — design labels
    "courses.cats.*",   # may keep EN labels
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _flatten(d: dict, prefix: str = "") -> dict[str, str]:
    """Flatten nested dict to dot-notation keys, skip arrays (handled separately)."""
    result = {}
    for k, v in d.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            result.update(_flatten(v, key))
        elif isinstance(v, list):
            # Skip array values (faq items etc.) — too complex to translate here
            pass
        else:
            result[key] = str(v)
    return result


def _unflatten(flat: dict[str, str]) -> dict:
    """Convert dot-notation dict back to nested dict."""
    result: dict = {}
    for key, val in flat.items():
        parts = key.split(".")
        d = result
        for part in parts[:-1]:
            d = d.setdefault(part, {})
        d[parts[-1]] = val
    return result


def _deep_set(base: dict, key_path: str, value: str) -> None:
    """Set a deeply nested key (dot notation) in base dict."""
    parts = key_path.split(".")
    d = base
    for part in parts[:-1]:
        if part not in d or not isinstance(d[part], dict):
            d[part] = {}
        d = d[part]
    d[parts[-1]] = value


def _groq(prompt: str, max_tokens: int = 4000) -> str:
    if not GROQ_KEY:
        raise RuntimeError("GROQ_API_KEY not set")
    payload = json.dumps({
        "model": GROQ_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": max_tokens,
        "temperature": 0.3,
    }).encode()
    req = urllib.request.Request(
        GROQ_URL,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {GROQ_KEY}",
        },
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        obj = json.loads(r.read().decode())
    return obj["choices"][0]["message"]["content"].strip()


# ---------------------------------------------------------------------------
# Core translation logic
# ---------------------------------------------------------------------------

def translate_batch(missing: dict[str, str], target_lang: str, target_name: str) -> dict[str, str]:
    """
    Translate a batch of {key: english_value} pairs to target_lang.
    Returns {key: translated_value}.
    """
    if not missing:
        return {}

    # Build a concise JSON payload so the model knows exactly what to translate
    lines = "\n".join(f'  "{k}": {json.dumps(v)}' for k, v in missing.items())
    prompt = f"""You are a professional translator for a business education platform called "Marcus Vance".
Translate the following UI string values from English to {target_name} ({target_lang}).

RULES:
- Keep placeholders like {{n}}, {{q}} unchanged
- Keep → arrows unchanged
- Brand name "Marcus Vance" must NOT be translated
- Keep the same tone: professional, motivational, action-oriented
- Return ONLY a valid JSON object with the same keys, no extra text or markdown
- Keep technical labels that are intentionally in English for branding (like "PHASE", "ACTION", "MINDSET", "FUNNELS", "SEO")

INPUT (English):
{{
{lines}
}}

OUTPUT (JSON in {target_name}):"""

    raw = _groq(prompt, max_tokens=4000)

    # Extract JSON from response
    try:
        start = raw.index("{")
        end = raw.rindex("}") + 1
        return json.loads(raw[start:end])
    except Exception as e:
        print(f"  [WARN] JSON parse error: {e}")
        print(f"  Raw: {raw[:200]}")
        return {}


def process_language(lang: str, lang_name: str, en_flat: dict[str, str], force: bool = False) -> int:
    """Process a single language file. Returns number of keys added."""
    path = MESSAGES_DIR / f"{lang}.json"

    if path.exists():
        with open(path, encoding="utf-8") as f:
            lang_data = json.load(f)
    else:
        lang_data = {}

    lang_flat = _flatten(lang_data)

    # Find missing keys
    missing = {}
    for key, en_val in en_flat.items():
        if key not in lang_flat or (force and lang_flat.get(key) == en_val):
            missing[key] = en_val

    if not missing:
        print(f"  [{lang}] ✓ Already complete ({len(lang_flat)} clés)")
        return 0

    print(f"  [{lang}] {len(missing)} clés manquantes → traduction en cours...")

    # Translate in chunks to avoid token limits
    chunk_size = 30
    keys = list(missing.keys())
    translated = {}
    for i in range(0, len(keys), chunk_size):
        chunk = {k: missing[k] for k in keys[i:i+chunk_size]}
        result = translate_batch(chunk, lang, lang_name)
        translated.update(result)
        if len(keys) > chunk_size:
            time.sleep(2)  # Rate limiting between chunks

    if not translated:
        print(f"  [{lang}] ✗ Traduction vide")
        return 0

    # Inject translated keys into existing lang_data
    for key, val in translated.items():
        _deep_set(lang_data, key, val)

    # Write back with proper UTF-8 encoding
    with open(path, "w", encoding="utf-8") as f:
        json.dump(lang_data, f, ensure_ascii=False, indent=2)

    print(f"  [{lang}] ✓ {len(translated)} clés ajoutées → {path.name}")
    return len(translated)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    # Parse args
    args = sys.argv[1:]
    force = "--force" in args
    lang_filter = None
    for a in args:
        if a.startswith("--lang="):
            lang_filter = set(a.split("=")[1].split(","))

    if not GROQ_KEY:
        print("ERROR: GROQ_API_KEY environment variable not set")
        sys.exit(1)

    # Load English reference
    en_path = MESSAGES_DIR / "en.json"
    with open(en_path, encoding="utf-8") as f:
        en_data = json.load(f)
    en_flat = _flatten(en_data)
    print(f"[translation_agent] EN reference: {len(en_flat)} clés")

    total_added = 0
    langs_to_process = [
        (code, name) for code, _, name in LANG_PRIORITY
        if (lang_filter is None or code in lang_filter) and code != "en"
    ]

    for lang, lang_name in langs_to_process:
        try:
            n = process_language(lang, lang_name, en_flat, force=force)
            total_added += n
            if n > 0:
                time.sleep(3)  # Respect Groq rate limits between languages
        except Exception as e:
            print(f"  [{lang}] ERREUR: {e}")
            time.sleep(5)

    print(f"\n[translation_agent] Terminé — {total_added} clés ajoutées au total")


if __name__ == "__main__":
    main()
