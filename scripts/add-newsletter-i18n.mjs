import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const MESSAGES_DIR = join(process.cwd(), 'messages')

const TRANSLATIONS = {
  en: {
    eyebrow: 'WEEKLY INSIGHTS — NEWSLETTER',
    title: 'The playbook,',
    titleEm: 'delivered weekly.',
    sub: 'Marketing strategies, business models, and growth hacks — straight to your inbox. No spam. Unsubscribe anytime.',
    legal: 'NO SPAM · UNSUBSCRIBE ANYTIME · WEEKLY',
  },
  fr: {
    eyebrow: 'STRATÉGIES — NEWSLETTER',
    title: 'La méthode,',
    titleEm: 'livrée chaque semaine.',
    sub: 'Stratégies marketing, modèles business et hacks de croissance — directement dans votre boîte mail. Zéro spam. Désinscription à tout moment.',
    legal: 'SANS SPAM · DÉSINSCRIPTION · HEBDOMADAIRE',
  },
  de: {
    eyebrow: 'WÖCHENTLICHE EINBLICKE — NEWSLETTER',
    title: 'Das Playbook,',
    titleEm: 'jede Woche geliefert.',
    sub: 'Marketing-Strategien, Geschäftsmodelle und Wachstums-Hacks — direkt in Ihren Posteingang. Kein Spam. Jederzeit abmelden.',
    legal: 'KEIN SPAM · ABMELDEN · WÖCHENTLICH',
  },
  es: {
    eyebrow: 'INSIGHTS SEMANALES — NEWSLETTER',
    title: 'El manual,',
    titleEm: 'entregado cada semana.',
    sub: 'Estrategias de marketing, modelos de negocio y trucos de crecimiento — directo a tu bandeja. Sin spam. Cancela cuando quieras.',
    legal: 'SIN SPAM · CANCELAR · SEMANAL',
  },
  it: {
    eyebrow: 'APPROFONDIMENTI SETTIMANALI — NEWSLETTER',
    title: 'Il manuale,',
    titleEm: 'consegnato ogni settimana.',
    sub: 'Strategie di marketing, modelli di business e hack di crescita — direttamente nella tua casella. Niente spam. Cancellazione in qualsiasi momento.',
    legal: 'NESSUNO SPAM · CANCELLA · SETTIMANALE',
  },
  pt: {
    eyebrow: 'INSIGHTS SEMANAIS — NEWSLETTER',
    title: 'O manual,',
    titleEm: 'entregue toda semana.',
    sub: 'Estratégias de marketing, modelos de negócio e hacks de crescimento — direto para sua caixa de entrada. Sem spam. Cancele quando quiser.',
    legal: 'SEM SPAM · CANCELAR · SEMANAL',
  },
  zh: {
    eyebrow: '每周洞察 — 新闻通讯',
    title: '实战手册，',
    titleEm: '每周送达。',
    sub: '营销策略、商业模式和增长技巧——直接发送到您的收件箱。无垃圾邮件，随时取消订阅。',
    legal: '无垃圾邮件 · 随时退订 · 每周',
  },
  ja: {
    eyebrow: '週刊インサイト — ニュースレター',
    title: 'プレイブック、',
    titleEm: '毎週お届け。',
    sub: 'マーケティング戦略、ビジネスモデル、成長ハック — 毎週メールボックスへ。スパムなし、いつでも配信停止可能。',
    legal: 'スパムなし · いつでも登録解除 · 毎週',
  },
  ko: {
    eyebrow: '주간 인사이트 — 뉴스레터',
    title: '플레이북,',
    titleEm: '매주 배달됩니다.',
    sub: '마케팅 전략, 비즈니스 모델, 성장 노하우 — 매주 받은편지함으로. 스팸 없음. 언제든지 구독 취소 가능.',
    legal: '스팸 없음 · 언제든지 구독 취소 · 매주',
  },
  ar: {
    eyebrow: 'رؤى أسبوعية — النشرة البريدية',
    title: 'الدليل،',
    titleEm: 'يُسلَّم كل أسبوع.',
    sub: 'استراتيجيات التسويق ونماذج الأعمال وحيل النمو — مباشرةً إلى صندوق بريدك. بدون بريد مزعج. إلغاء الاشتراك في أي وقت.',
    legal: 'بدون بريد مزعج · إلغاء الاشتراك · أسبوعياً',
  },
  ru: {
    eyebrow: 'ЕЖЕНЕДЕЛЬНЫЕ ИНСАЙТЫ — РАССЫЛКА',
    title: 'Плейбук,',
    titleEm: 'доставляется еженедельно.',
    sub: 'Маркетинговые стратегии, бизнес-модели и хаки роста — прямо в ваш почтовый ящик. Без спама. Отписка в любое время.',
    legal: 'БЕЗ СПАМА · ОТПИСКА · ЕЖЕНЕДЕЛЬНО',
  },
  nl: {
    eyebrow: 'WEKELIJKSE INZICHTEN — NIEUWSBRIEF',
    title: 'Het playbook,',
    titleEm: 'wekelijks bezorgd.',
    sub: 'Marketingstrategieën, bedrijfsmodellen en groeitips — rechtstreeks in uw inbox. Geen spam. Altijd afmelden.',
    legal: 'GEEN SPAM · AFMELDEN · WEKELIJKS',
  },
  pl: {
    eyebrow: 'COTYGODNIOWE WGLĄDY — NEWSLETTER',
    title: 'Poradnik,',
    titleEm: 'dostarczany co tydzień.',
    sub: 'Strategie marketingowe, modele biznesowe i hacki wzrostu — prosto do Twojej skrzynki. Bez spamu. Wypisz się kiedy chcesz.',
    legal: 'BEZ SPAMU · WYPISZ SIĘ · COTYGODNIOWO',
  },
  tr: {
    eyebrow: 'HAFTALIK GÖRÜŞLER — BÜLTEN',
    title: 'Oyun kitabı,',
    titleEm: 'her hafta teslim edilir.',
    sub: 'Pazarlama stratejileri, iş modelleri ve büyüme taktikleri — doğrudan gelen kutunuza. Spam yok. İstediğiniz zaman aboneliği iptal edin.',
    legal: 'SPAM YOK · ABONELİK İPTALİ · HAFTALIK',
  },
  vi: {
    eyebrow: 'THÔNG TIN HÀNG TUẦN — BẢN TIN',
    title: 'Cẩm nang,',
    titleEm: 'giao hàng tuần.',
    sub: 'Chiến lược marketing, mô hình kinh doanh và mẹo tăng trưởng — thẳng vào hộp thư của bạn. Không spam. Hủy đăng ký bất kỳ lúc nào.',
    legal: 'KHÔNG SPAM · HỦY ĐĂNG KÝ · HÀNG TUẦN',
  },
  id: {
    eyebrow: 'WAWASAN MINGGUAN — NEWSLETTER',
    title: 'Buku panduan,',
    titleEm: 'dikirimkan setiap minggu.',
    sub: 'Strategi pemasaran, model bisnis, dan tips pertumbuhan — langsung ke kotak masuk Anda. Tanpa spam. Berhenti berlangganan kapan saja.',
    legal: 'TANPA SPAM · BERHENTI BERLANGGANAN · MINGGUAN',
  },
  hi: {
    eyebrow: 'साप्ताहिक अंतर्दृष्टि — न्यूज़लेटर',
    title: 'प्लेबुक,',
    titleEm: 'साप्ताहिक डिलीवर।',
    sub: 'मार्केटिंग रणनीतियाँ, व्यापार मॉडल और विकास हैक्स — सीधे आपके इनबॉक्स में। कोई स्पैम नहीं। कभी भी सदस्यता रद्द करें।',
    legal: 'कोई स्पैम नहीं · सदस्यता रद्द करें · साप्ताहिक',
  },
  sv: {
    eyebrow: 'VECKOVISA INSIKTER — NYHETSBREV',
    title: 'Spelboken,',
    titleEm: 'levereras varje vecka.',
    sub: 'Marknadsföringsstrategier, affärsmodeller och tillväxthacks — direkt till din inkorg. Ingen spam. Avsluta prenumerationen när som helst.',
    legal: 'INGEN SPAM · AVSLUTA PRENUMERATION · VECKOVIS',
  },
  da: {
    eyebrow: 'UGENTLIGE INDSIGTER — NYHEDSBREV',
    title: 'Spillebogen,',
    titleEm: 'leveret ugentligt.',
    sub: 'Marketingstrategier, forretningsmodeller og vækst-hacks — direkte i din indbakke. Ingen spam. Afmeld når som helst.',
    legal: 'INGEN SPAM · AFMELD · UGENTLIGT',
  },
  nb: {
    eyebrow: 'UKENTLIGE INNSIKTER — NYHETSBREV',
    title: 'Spilleboken,',
    titleEm: 'levert ukentlig.',
    sub: 'Markedsføringsstrategier, forretningsmodeller og veksthacks — direkte til innboksen din. Ingen spam. Meld deg av når som helst.',
    legal: 'INGEN SPAM · MELD DEG AV · UKENTLIG',
  },
}

for (const [locale, t] of Object.entries(TRANSLATIONS)) {
  const path = join(MESSAGES_DIR, `${locale}.json`)
  const raw = readFileSync(path, 'utf-8').replace(/^﻿/, '')
  const data = JSON.parse(raw)
  if (!data.newsletter) {
    data.newsletter = t
    writeFileSync(path, JSON.stringify(data, null, 4), 'utf-8')
    console.log(`✓ ${locale}.json`)
  } else {
    console.log(`- ${locale}.json (already has newsletter)`)
  }
}
