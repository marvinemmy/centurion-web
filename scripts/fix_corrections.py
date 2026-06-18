import json, re

# ── 1. Fix messages/en.json ──────────────────────────────────────────────
f = r'C:\Users\User\marcus\web\messages\en.json'
with open(f, 'r', encoding='utf-8-sig') as fh:
    data = json.load(fh)

# phases — main homepage scroll sections
phases = data.get('phases', [])
for p in phases:
    if p.get('phase') == 'DOWNLOAD':
        p['desc'] = 'One tap. APK installs in seconds on Android. Your entire system goes live the moment you install.'
    elif p.get('phase') == 'ACCESS':
        p['desc'] = '877+ courses, exclusive podcasts — offline-ready and synced across devices. No paywalls, no limits.'
    elif p.get('phase') == 'EXECUTE':
        p['desc'] = 'Apply the frameworks. Run the courses. Listen to the podcasts. Track your progress. See results.'
    elif p.get('phase') == 'CONNECT':
        p['desc'] = 'Your device joins the Marcus Vance P2P network. Contribute RAM and bandwidth. Earn credits automatically. Use them to unlock courses and podcasts — completely free.'

# hero
if 'hero' in data:
    data['hero']['sub'] = '877+ courses. Exclusive podcasts. Offline-ready. Your node in the P2P network powered by ELISE.'

# cta
if 'cta' in data:
    data['cta']['sub'] = '877+ courses. Exclusive podcasts. Earn free credits via the P2P network. Available on Android.'
    data['cta']['note'] = 'FREE DOWNLOAD · ANDROID · OFFLINE-READY'

# siteDesc
if 'meta' in data:
    data['meta']['siteDesc'] = 'Download Marcus Vance. 877+ courses, exclusive podcasts, P2P distributed network. Powered by ELISE. Free on Android.'

# lp namespace
lp = data.get('lp', {})
lp['s2d'] = '877 courses, 113 podcasts. Unlock everything with credits or gems.'
lp['stick'] = '877 courses · 113 podcasts · Free on Android'

# lp — new About Marcus keys
lp['aboutEyebrow'] = 'THE STORY'
lp['aboutTitle'] = 'Not a guru. A system builder.'
lp['aboutSub'] = 'Started with nothing. No network, no capital, no mentor. Reverse-engineered what actually works. Built battle-tested systems. 12+ years of execution — documented in 877 courses.'
lp['aboutStat1'] = '12,354+'
lp['aboutStat1Label'] = 'Entrepreneurs trained'
lp['aboutStat2'] = '877'
lp['aboutStat2Label'] = 'Premium courses'
lp['aboutStat3'] = '4.9/5'
lp['aboutStat3Label'] = 'Average rating'
lp['aboutStat4'] = '6 years'
lp['aboutStat4Label'] = 'Of execution documented'
lp['v1title'] = 'Execution over theory'
lp['v1desc'] = 'Every course produces a concrete output before the final module. No theory without immediate application.'
lp['v2title'] = 'Measurable results'
lp['v2desc'] = 'Revenue, leads, conversions — if it cannot be measured, it does not go in a course.'
lp['v3title'] = 'Zero compromise on quality'
lp['v3desc'] = 'Every course took months to produce. Standards are non-negotiable — students deserve the best.'
lp['v4title'] = 'Access for everyone'
lp['v4desc'] = 'The knowledge that built multi-million dollar businesses should not be locked behind $30k masterminds.'
lp['aboutQuote'] = '"Stop studying. Start building."'
lp['aboutTimeline2014'] = '2014 — First online venture. Zero revenue. Self-directed learning begins.'
lp['aboutTimeline2016'] = '2016 — $10k/month online. Cracked digital advertising. Began documenting systems.'
lp['aboutTimeline2020'] = '2020 — First course. 300 students in 30 days. The method was proven.'
lp['aboutTimeline2026'] = '2026 — 877 courses. 12,354+ entrepreneurs. The platform is the mission.'

data['lp'] = lp

with open(f, 'w', encoding='utf-8') as fh:
    json.dump(data, fh, ensure_ascii=False, indent=4)

print('en.json updated')

# ── 2. Fix lib/ab.ts — remove "18 AI agents" from sub fields ────────────
ab_path = r'C:\Users\User\marcus\web\lib\ab.ts'
with open(ab_path, 'r', encoding='utf-8') as fh:
    ab = fh.read()

# Remove ", and 18 AI agents" or ", 18 AI agents" or "and 18 AI agents" etc.
import re
ab = re.sub(r',?\s*and 18 AI agents', '', ab)
ab = re.sub(r',?\s*18 AI agents', '', ab)
ab = re.sub(r',?\s*AI tools', '', ab)
# Fix double spaces or trailing commas before period
ab = re.sub(r'\.\s*\.', '.', ab)
ab = re.sub(r',\s*\.', '.', ab)
ab = re.sub(r'  +', ' ', ab)

with open(ab_path, 'w', encoding='utf-8') as fh:
    fh.write(ab)

print('ab.ts updated')
