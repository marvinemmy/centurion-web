export const LP_VARIANTS = [
  'entrepreneur', 'income', 'creator', 'marketer', 'career',
  'freedom', 'network', 'ai', 'beginner', 'africa'
] as const

export type LpVariant = typeof LP_VARIANTS[number]

export interface LpContent {
  meta: { title: string; desc: string }
  badge: string
  eyebrow: string
  h1: [string, string, string]
  h1em: 0 | 1 | 2
  sub: string
  ctaPrimary: string
  painTitle: string
  painPoints: [string, string, string]
  solutionTitle: string
  solutionSub: string
  finalH1: string
  finalSub: string
}

type Localized = Partial<Record<string, LpContent>>

const CONTENT: Record<LpVariant, { en: LpContent } & Localized> = {
  entrepreneur: {
    en: {
      meta: { title: 'Build Your Business Empire — Marcus Vance', desc: '877 courses, exclusive podcasts, 18 AI agents. The system to build and scale your business. Free on Android.' },
      badge: 'ENTREPRENEUR',
      eyebrow: 'FOR ENTREPRENEURS',
      h1: ['BUILD YOUR', 'BUSINESS', 'EMPIRE.'],
      h1em: 1,
      sub: '877 expert courses, exclusive podcasts, and 18 AI agents. Every system you need to build, scale, and dominate — in one app.',
      ctaPrimary: 'Start Building →',
      painTitle: 'You have the vision. But something\'s missing.',
      painPoints: [
        'Hours of YouTube. Conflicting advice. Zero real traction.',
        'No clear system. No accountability. No measurable results.',
        'Watching others scale while you stay stuck at the same level.'
      ],
      solutionTitle: 'That ends today.',
      solutionSub: 'Marcus Vance gives you the exact frameworks top operators use — structured, sequenced, and actionable. Not motivation. Systems.',
      finalH1: 'Build your empire. Download now.',
      finalSub: 'Join 50,000+ entrepreneurs already executing.'
    },
    fr: {
      meta: { title: 'Construis Ton Empire Business — Marcus Vance', desc: '877 cours, podcasts exclusifs, 18 agents IA. Le système pour construire et scaler ton business. Gratuit sur Android.' },
      badge: 'ENTREPRENEUR',
      eyebrow: 'POUR LES ENTREPRENEURS',
      h1: ['CONSTRUIS TON', 'EMPIRE', 'BUSINESS.'],
      h1em: 1,
      sub: '877 cours experts, podcasts exclusifs et 18 agents IA. Tout ce qu\'il faut pour construire, scaler et dominer — dans une seule app.',
      ctaPrimary: 'Commencer à Construire →',
      painTitle: 'Tu as la vision. Mais il manque quelque chose.',
      painPoints: [
        'Des heures de YouTube. Des conseils contradictoires. Zéro résultat concret.',
        'Pas de système clair. Pas de structure. Pas de progrès mesurable.',
        'Tu regardes les autres scaler pendant que toi tu stagnes au même niveau.'
      ],
      solutionTitle: 'Ça s\'arrête aujourd\'hui.',
      solutionSub: 'Marcus Vance te donne les frameworks exacts que les meilleurs opérateurs utilisent — structurés, séquencés, actionnables. Pas de motivation. Des systèmes.',
      finalH1: 'Construis ton empire. Télécharge maintenant.',
      finalSub: 'Rejoins 50 000+ entrepreneurs qui exécutent déjà.'
    },
    es: {
      meta: { title: 'Construye Tu Imperio de Negocios — Marcus Vance', desc: '877 cursos, podcasts exclusivos, 18 agentes IA. El sistema para construir y escalar tu negocio.' },
      badge: 'ENTREPRENEUR',
      eyebrow: 'PARA EMPRENDEDORES',
      h1: ['CONSTRUYE TU', 'IMPERIO DE', 'NEGOCIOS.'],
      h1em: 1,
      sub: '877 cursos expertos, podcasts exclusivos y 18 agentes IA. Todo lo que necesitas para construir, escalar y dominar.',
      ctaPrimary: 'Empezar a Construir →',
      painTitle: 'Tienes la visión. Pero falta algo.',
      painPoints: [
        'Horas de YouTube. Consejos contradictorios. Cero tracción real.',
        'Sin sistema claro. Sin responsabilidad. Sin resultados medibles.',
        'Ves a otros escalar mientras tú sigues estancado.'
      ],
      solutionTitle: 'Eso termina hoy.',
      solutionSub: 'Marcus Vance te da los frameworks exactos que usan los mejores operadores — estructurados, secuenciados y accionables.',
      finalH1: 'Construye tu imperio. Descarga ahora.',
      finalSub: 'Únete a 50,000+ emprendedores que ya ejecutan.'
    },
    de: {
      meta: { title: 'Baue Dein Business-Imperium — Marcus Vance', desc: '877 Kurse, exklusive Podcasts, 18 KI-Agenten. Das System, um dein Business aufzubauen.' },
      badge: 'ENTREPRENEUR',
      eyebrow: 'FÜR UNTERNEHMER',
      h1: ['BAUE DEIN', 'BUSINESS', 'IMPERIUM.'],
      h1em: 1,
      sub: '877 Expertenkurse, exklusive Podcasts und 18 KI-Agenten. Alles, was du brauchst — in einer App.',
      ctaPrimary: 'Jetzt Aufbauen →',
      painTitle: 'Du hast die Vision. Aber etwas fehlt.',
      painPoints: [
        'Stunden auf YouTube. Widersprüchliche Ratschläge. Null echte Traktion.',
        'Kein klares System. Keine Verantwortlichkeit. Keine messbaren Ergebnisse.',
        'Du siehst anderen beim Skalieren zu, während du auf der Stelle trittst.'
      ],
      solutionTitle: 'Das endet heute.',
      solutionSub: 'Marcus Vance gibt dir die exakten Frameworks, die Top-Operatoren nutzen — strukturiert, sequenziert, umsetzbar.',
      finalH1: 'Baue dein Imperium. Jetzt herunterladen.',
      finalSub: 'Schließe dich 50.000+ Unternehmern an, die bereits handeln.'
    },
    pt: {
      meta: { title: 'Construa Seu Império de Negócios — Marcus Vance', desc: '877 cursos, podcasts exclusivos, 18 agentes de IA. O sistema para construir seu negócio.' },
      badge: 'ENTREPRENEUR',
      eyebrow: 'PARA EMPREENDEDORES',
      h1: ['CONSTRUA SEU', 'IMPÉRIO DE', 'NEGÓCIOS.'],
      h1em: 1,
      sub: '877 cursos especializados, podcasts exclusivos e 18 agentes IA. Tudo que precisa para construir, escalar e dominar.',
      ctaPrimary: 'Começar a Construir →',
      painTitle: 'Você tem a visão. Mas algo falta.',
      painPoints: [
        'Horas no YouTube. Conselhos contraditórios. Zero tração real.',
        'Sem sistema claro. Sem responsabilidade. Sem resultados mensuráveis.',
        'Você vê outros escalando enquanto continua no mesmo nível.'
      ],
      solutionTitle: 'Isso muda hoje.',
      solutionSub: 'Marcus Vance te dá os frameworks exatos que os melhores operadores usam — estruturados, sequenciados e acionáveis.',
      finalH1: 'Construa seu império. Baixe agora.',
      finalSub: 'Junte-se a 50.000+ empreendedores já em ação.'
    },
    ar: {
      meta: { title: 'ابنِ إمبراطوريتك التجارية — ماركوس فانس', desc: '٨٧٧ دورة، بودكاست حصري، ١٨ وكيل ذكاء اصطناعي. النظام لبناء عملك.' },
      badge: 'رائد أعمال',
      eyebrow: 'لرواد الأعمال',
      h1: ['ابنِ', 'إمبراطوريتك', 'التجارية.'],
      h1em: 1,
      sub: '٨٧٧ دورة متخصصة، بودكاست حصري، و١٨ وكيل ذكاء اصطناعي. كل ما تحتاجه لبناء عملك وتوسيعه.',
      ctaPrimary: 'ابدأ البناء →',
      painTitle: 'لديك الرؤية. لكن شيئاً ما ينقص.',
      painPoints: [
        'ساعات على يوتيوب. نصائح متضاربة. لا نتائج حقيقية.',
        'لا نظام واضح. لا محاسبة. لا تقدم ملموس.',
        'تشاهد الآخرين ينجحون بينما أنت في مكانك.'
      ],
      solutionTitle: 'ينتهي هذا اليوم.',
      solutionSub: 'ماركوس فانس يمنحك الأطر الدقيقة التي يستخدمها كبار المشغلين — منظمة، متسلسلة، وقابلة للتنفيذ.',
      finalH1: 'ابنِ إمبراطوريتك. حمّل الآن.',
      finalSub: 'انضم إلى أكثر من ٥٠,٠٠٠ رائد أعمال ينفّذون الآن.'
    },
    zh: {
      meta: { title: '建立你的商业帝国 — Marcus Vance', desc: '877门课程、独家播客、18个AI代理。建立和扩展你的业务的系统。' },
      badge: '创业者',
      eyebrow: '面向创业者',
      h1: ['建立你的', '商业', '帝国。'],
      h1em: 1,
      sub: '877门专家课程、独家播客和18个AI代理。一个应用，包含你构建、扩展和主导市场所需的一切。',
      ctaPrimary: '开始构建 →',
      painTitle: '你有愿景，但缺少某样东西。',
      painPoints: [
        '花了几小时看YouTube，却得到相互矛盾的建议，没有真正的进展。',
        '没有清晰的系统，没有问责机制，没有可衡量的结果。',
        '看着别人不断扩张，而你还停留在原地。'
      ],
      solutionTitle: '这一切从今天改变。',
      solutionSub: 'Marcus Vance为你提供顶级运营者使用的精确框架——结构化、有序且可执行。不是激励，是系统。',
      finalH1: '建立你的帝国。立即下载。',
      finalSub: '加入50,000+正在执行的创业者。'
    },
    ru: {
      meta: { title: 'Построй Свою Бизнес-Империю — Marcus Vance', desc: '877 курсов, эксклюзивные подкасты, 18 ИИ-агентов. Система для построения бизнеса.' },
      badge: 'ПРЕДПРИНИМАТЕЛЬ',
      eyebrow: 'ДЛЯ ПРЕДПРИНИМАТЕЛЕЙ',
      h1: ['ПОСТРОЙ СВОЮ', 'БИЗНЕС-', 'ИМПЕРИЮ.'],
      h1em: 1,
      sub: '877 экспертных курсов, эксклюзивные подкасты и 18 ИИ-агентов. Всё, что нужно для построения и масштабирования — в одном приложении.',
      ctaPrimary: 'Начать Строить →',
      painTitle: 'У тебя есть видение. Но чего-то не хватает.',
      painPoints: [
        'Часы на YouTube. Противоречивые советы. Ноль реального прогресса.',
        'Нет чёткой системы. Нет ответственности. Нет измеримых результатов.',
        'Смотришь, как другие масштабируются, а сам застрял на месте.'
      ],
      solutionTitle: 'Это заканчивается сегодня.',
      solutionSub: 'Marcus Vance даёт тебе точные фреймворки, которые используют лучшие операторы — структурированные, последовательные, применимые.',
      finalH1: 'Построй свою империю. Скачай сейчас.',
      finalSub: 'Присоединись к 50 000+ предпринимателей, которые уже действуют.'
    },
  },

  income: {
    en: {
      meta: { title: 'Your First €10K Online — Marcus Vance', desc: 'The frameworks that actually generate income. 877 courses, AI tools, podcasts. Free on Android.' },
      badge: 'INCOME',
      eyebrow: 'BUILD ONLINE INCOME',
      h1: ['YOUR FIRST', '€10K ONLINE', 'STARTS HERE.'],
      h1em: 1,
      sub: 'Stop consuming. Start earning. The exact strategies that generate real income online — courses, AI, and live operator knowledge in one app.',
      ctaPrimary: 'Start Earning →',
      painTitle: 'You\'re working hard. But the money isn\'t moving.',
      painPoints: [
        'Tried everything — dropshipping, affiliate, freelance. Still nothing consistent.',
        'Spending money on courses that teach theory but not execution.',
        'The gap between knowing and earning feels impossible to close.'
      ],
      solutionTitle: 'Here\'s what actually works.',
      solutionSub: 'Marcus Vance gives you proven income frameworks — from your first €1K to your first €10K. Structured. Sequenced. Built for action.',
      finalH1: 'Your first €10K is one download away.',
      finalSub: '50,000+ learners. Real results. Zero excuses.'
    },
    fr: {
      meta: { title: 'Tes Premiers €10K en Ligne — Marcus Vance', desc: 'Les frameworks qui génèrent vraiment des revenus. 877 cours, outils IA, podcasts. Gratuit sur Android.' },
      badge: 'REVENUS',
      eyebrow: 'GÉNÈRE DES REVENUS EN LIGNE',
      h1: ['TES PREMIERS', '€10K EN LIGNE', 'COMMENCENT ICI.'],
      h1em: 1,
      sub: 'Stop consommer. Commence à gagner. Les stratégies exactes qui génèrent de vrais revenus en ligne — cours, IA et connaissances d\'opérateurs dans une app.',
      ctaPrimary: 'Commencer à Gagner →',
      painTitle: 'Tu travailles dur. Mais l\'argent ne bouge pas.',
      painPoints: [
        'Tu as tout essayé — dropshipping, affiliation, freelance. Toujours rien de stable.',
        'Dépenser en formations qui enseignent la théorie mais pas l\'exécution.',
        'L\'écart entre savoir et gagner semble impossible à combler.'
      ],
      solutionTitle: 'Voici ce qui marche vraiment.',
      solutionSub: 'Marcus Vance te donne des frameworks de revenus éprouvés — de tes premiers €1K à tes premiers €10K. Structurés. Séquencés. Conçus pour l\'action.',
      finalH1: 'Tes premiers €10K sont à un téléchargement.',
      finalSub: '50 000+ apprenants. Vrais résultats. Zéro excuses.'
    },
    es: { meta: { title: 'Tus Primeros €10K Online — Marcus Vance', desc: 'Los frameworks que realmente generan ingresos. 877 cursos, IA, podcasts.' }, badge: 'INGRESOS', eyebrow: 'GENERA INGRESOS ONLINE', h1: ['TUS PRIMEROS', '€10K ONLINE', 'EMPIEZAN AQUÍ.'], h1em: 1, sub: 'Para de consumir. Empieza a ganar. Las estrategias exactas para generar ingresos online.', ctaPrimary: 'Empezar a Ganar →', painTitle: 'Trabajas duro. Pero el dinero no se mueve.', painPoints: ['Lo intentaste todo — dropshipping, afiliados, freelance. Nada consistente.', 'Gastando en cursos que enseñan teoría pero no ejecución.', 'La brecha entre saber y ganar parece imposible de cerrar.'], solutionTitle: 'Esto es lo que realmente funciona.', solutionSub: 'Marcus Vance te da frameworks de ingresos probados — del primer €1K al primer €10K.', finalH1: 'Tus primeros €10K están a una descarga.', finalSub: '50,000+ estudiantes. Resultados reales.' },
    de: { meta: { title: 'Deine Ersten €10K Online — Marcus Vance', desc: 'Die Frameworks, die wirklich Einkommen generieren.' }, badge: 'EINKOMMEN', eyebrow: 'ONLINE-EINKOMMEN AUFBAUEN', h1: ['DEINE ERSTEN', '€10K ONLINE', 'FANGEN HIER AN.'], h1em: 1, sub: 'Hör auf zu konsumieren. Fang an zu verdienen. Die genauen Strategien für echte Online-Einnahmen.', ctaPrimary: 'Jetzt Verdienen →', painTitle: 'Du arbeitest hart. Aber das Geld bewegt sich nicht.', painPoints: ['Alles versucht — Dropshipping, Affiliate, Freelance. Noch nichts Stabiles.', 'Geld für Kurse ausgeben, die Theorie lehren, aber keine Umsetzung.', 'Die Lücke zwischen Wissen und Verdienen fühlt sich unüberwindbar an.'], solutionTitle: 'Das funktioniert wirklich.', solutionSub: 'Marcus Vance gibt dir bewährte Einkommens-Frameworks — vom ersten €1K bis zum ersten €10K.', finalH1: 'Deine ersten €10K sind einen Download entfernt.', finalSub: '50.000+ Lernende. Echte Ergebnisse.' },
    pt: { meta: { title: 'Seus Primeiros €10K Online — Marcus Vance', desc: 'Os frameworks que realmente geram renda.' }, badge: 'RENDA', eyebrow: 'CONSTRUA RENDA ONLINE', h1: ['SEUS PRIMEIROS', '€10K ONLINE', 'COMEÇAM AQUI.'], h1em: 1, sub: 'Pare de consumir. Comece a ganhar. As estratégias exatas para gerar renda real online.', ctaPrimary: 'Começar a Ganhar →', painTitle: 'Você trabalha duro. Mas o dinheiro não se move.', painPoints: ['Tentou tudo — dropshipping, afiliados, freelance. Nada consistente.', 'Gastando em cursos que ensinam teoria mas não execução.', 'A lacuna entre saber e ganhar parece impossível de fechar.'], solutionTitle: 'Aqui está o que realmente funciona.', solutionSub: 'Marcus Vance te dá frameworks de renda comprovados — do primeiro €1K ao primeiro €10K.', finalH1: 'Seus primeiros €10K estão a um download.', finalSub: '50.000+ alunos. Resultados reais.' },
    ar: { meta: { title: 'أول €10K على الإنترنت — ماركوس فانس', desc: 'الأطر التي تولد دخلاً حقيقياً.' }, badge: 'الدخل', eyebrow: 'ابنِ دخلاً على الإنترنت', h1: ['أول', '€10K لك', 'يبدأ هنا.'], h1em: 1, sub: 'توقف عن الاستهلاك. ابدأ الكسب. الاستراتيجيات الدقيقة لتوليد دخل حقيقي عبر الإنترنت.', ctaPrimary: 'ابدأ الكسب →', painTitle: 'أنت تعمل بجد. لكن المال لا يتحرك.', painPoints: ['جربت كل شيء — دروبشيبينغ، تسويق بالعمولة، عمل حر. لا شيء ثابت.', 'تنفق على دورات تعلم النظرية لكن ليس التنفيذ.', 'الفجوة بين المعرفة والكسب تبدو مستحيلة.'], solutionTitle: 'هذا ما يعمل فعلاً.', solutionSub: 'ماركوس فانس يمنحك أطر دخل مجربة — من أول €1K إلى أول €10K.', finalH1: 'أول €10K لك على بُعد تنزيل واحد.', finalSub: '+٥٠,٠٠٠ متعلم. نتائج حقيقية.' },
    zh: { meta: { title: '你的第一个€10K — Marcus Vance', desc: '真正能产生收入的框架。' }, badge: '收入', eyebrow: '建立网络收入', h1: ['你的第一个', '€10K网络收入', '从这里开始。'], h1em: 1, sub: '停止消费。开始赚钱。产生真实网络收入的精确策略。', ctaPrimary: '开始赚钱 →', painTitle: '你努力工作，但钱却不动。', painPoints: ['尝试了一切——代购、联盟营销、自由职业。依然没有稳定收入。', '花钱买课程，却只学到理论而不是执行。', '知道和赚到之间的差距似乎无法弥合。'], solutionTitle: '这才是真正有效的。', solutionSub: 'Marcus Vance为你提供经过验证的收入框架——从第一个€1K到第一个€10K。', finalH1: '你的第一个€10K只需一次下载。', finalSub: '50,000+学员，真实成果。' },
    ru: { meta: { title: 'Первые €10K в Интернете — Marcus Vance', desc: 'Фреймворки, которые реально генерируют доход.' }, badge: 'ДОХОД', eyebrow: 'ЗАРАБАТЫВАЙ ОНЛАЙН', h1: ['ТВОИ ПЕРВЫЕ', '€10K ОНЛАЙН', 'НАЧИНАЮТСЯ ЗДЕСЬ.'], h1em: 1, sub: 'Перестань потреблять. Начни зарабатывать. Точные стратегии для реального онлайн-дохода.', ctaPrimary: 'Начать Зарабатывать →', painTitle: 'Ты упорно работаешь. Но деньги не двигаются.', painPoints: ['Пробовал всё — дропшиппинг, партнёрки, фриланс. Ничего стабильного.', 'Тратишь деньги на курсы, которые учат теории, но не исполнению.', 'Разрыв между знанием и заработком кажется непреодолимым.'], solutionTitle: 'Вот что реально работает.', solutionSub: 'Marcus Vance даёт тебе проверенные фреймворки дохода — от первых €1K до первых €10K.', finalH1: 'Твои первые €10K — в одном загрузке.', finalSub: '50 000+ учеников. Реальные результаты.' },
  },

  creator: {
    en: {
      meta: { title: 'Grow Your Audience 10x — Marcus Vance', desc: 'Content creation, audience growth, monetization. 877 courses and AI tools. Free on Android.' },
      badge: 'CREATOR',
      eyebrow: 'FOR CONTENT CREATORS',
      h1: ['GROW YOUR', 'AUDIENCE', '10×.'],
      h1em: 2,
      sub: 'From zero to authority. The exact content frameworks, growth systems, and monetization strategies used by creators who built 6-figure audiences.',
      ctaPrimary: 'Grow Now →',
      painTitle: 'You\'re creating. But the algorithm is winning.',
      painPoints: [
        'Posting consistently. Getting 200 views. Watching others go viral.',
        'Great content, no strategy. Working hard, not smart.',
        'Monetization feels like a dream reserved for someone else.'
      ],
      solutionTitle: 'The system they\'re not telling you about.',
      solutionSub: 'Marcus Vance gives you the content playbooks, growth frameworks, and monetization blueprints that top creators actually use. Learn. Execute. Grow.',
      finalH1: '10× your audience. Download now.',
      finalSub: 'The frameworks. The tools. The community.'
    },
    fr: {
      meta: { title: 'Multiplie Ton Audience par 10 — Marcus Vance', desc: 'Création de contenu, croissance, monétisation. 877 cours et outils IA.' },
      badge: 'CRÉATEUR',
      eyebrow: 'POUR LES CRÉATEURS DE CONTENU',
      h1: ['MULTIPLIE TON', 'AUDIENCE', 'PAR 10.'],
      h1em: 2,
      sub: 'De zéro à autorité. Les frameworks de contenu exact, systèmes de croissance et stratégies de monétisation utilisés par les créateurs à 6 chiffres.',
      ctaPrimary: 'Grandir Maintenant →',
      painTitle: 'Tu crées. Mais l\'algorithme gagne.',
      painPoints: [
        'Tu postes régulièrement. Tu obtiens 200 vues. Tu regardes les autres devenir viraux.',
        'Super contenu, pas de stratégie. Tu travailles dur, pas intelligemment.',
        'La monétisation semble un rêve réservé à quelqu\'un d\'autre.'
      ],
      solutionTitle: 'Le système qu\'ils ne te disent pas.',
      solutionSub: 'Marcus Vance te donne les playbooks de contenu, frameworks de croissance et blueprints de monétisation que les top créateurs utilisent vraiment.',
      finalH1: '10× ton audience. Télécharge maintenant.',
      finalSub: 'Les frameworks. Les outils. La communauté.'
    },
    es: { meta: { title: 'Multiplica Tu Audiencia 10× — Marcus Vance', desc: 'Creación de contenido, crecimiento, monetización.' }, badge: 'CREADOR', eyebrow: 'PARA CREADORES', h1: ['HAZ CRECER TU', 'AUDIENCIA', '10×.'], h1em: 2, sub: 'De cero a autoridad. Los frameworks exactos de contenido y monetización.', ctaPrimary: 'Crecer Ahora →', painTitle: 'Estás creando. Pero el algoritmo gana.', painPoints: ['Publicas constantemente. 200 vistas. Otros se vuelven virales.', 'Gran contenido, sin estrategia. Trabajas duro, no inteligente.', 'La monetización parece un sueño para otro.'], solutionTitle: 'El sistema que no te cuentan.', solutionSub: 'Marcus Vance te da los playbooks que los top creadores realmente usan.', finalH1: '10× tu audiencia. Descarga ahora.', finalSub: 'Los frameworks. Las herramientas. La comunidad.' },
    de: { meta: { title: 'Deine Reichweite 10× Steigern — Marcus Vance', desc: 'Content-Creation, Wachstum, Monetarisierung.' }, badge: 'CREATOR', eyebrow: 'FÜR CONTENT-CREATOR', h1: ['STEIGERE DEINE', 'REICHWEITE', 'UM 10×.'], h1em: 2, sub: 'Von null zur Autorität. Die exakten Content-Frameworks und Monetarisierungsstrategien.', ctaPrimary: 'Jetzt Wachsen →', painTitle: 'Du erstellst Inhalte. Aber der Algorithmus gewinnt.', painPoints: ['Regelmäßige Posts. 200 Aufrufe. Andere werden viral.', 'Großartiger Inhalt, keine Strategie.', 'Monetarisierung fühlt sich wie ein Traum an.'], solutionTitle: 'Das System, das sie dir nicht verraten.', solutionSub: 'Marcus Vance gibt dir die Playbooks, die Top-Creator wirklich nutzen.', finalH1: '10× deine Reichweite. Jetzt herunterladen.', finalSub: 'Die Frameworks. Die Tools. Die Community.' },
    pt: { meta: { title: 'Multiplique Sua Audiência 10× — Marcus Vance', desc: 'Criação de conteúdo, crescimento, monetização.' }, badge: 'CRIADOR', eyebrow: 'PARA CRIADORES', h1: ['MULTIPLIQUE SUA', 'AUDIÊNCIA', 'POR 10.'], h1em: 2, sub: 'De zero à autoridade. Os frameworks exatos de conteúdo e monetização.', ctaPrimary: 'Crescer Agora →', painTitle: 'Você está criando. Mas o algoritmo está vencendo.', painPoints: ['Postando consistentemente. 200 visualizações. Outros viralizam.', 'Ótimo conteúdo, sem estratégia.', 'Monetização parece um sonho para outro.'], solutionTitle: 'O sistema que não te contam.', solutionSub: 'Marcus Vance te dá os playbooks que os top criadores realmente usam.', finalH1: '10× sua audiência. Baixe agora.', finalSub: 'Os frameworks. As ferramentas. A comunidade.' },
    ar: { meta: { title: 'ضاعف جمهورك 10 أضعاف — ماركوس فانس', desc: 'إنشاء المحتوى، النمو، التحقيق.' }, badge: 'منشئ محتوى', eyebrow: 'لمنشئي المحتوى', h1: ['ضاعف', 'جمهورك', '١٠ أضعاف.'], h1em: 2, sub: 'من الصفر إلى السلطة. أطر المحتوى وأنظمة النمو المستخدمة من قبل المنشئين الكبار.', ctaPrimary: 'انمُ الآن →', painTitle: 'أنت تنشئ المحتوى. لكن الخوارزمية تفوز.', painPoints: ['تنشر بانتظام. 200 مشاهدة. الآخرون ينتشرون.', 'محتوى رائع بلا استراتيجية.', 'التحقيق يبدو حلماً للآخرين.'], solutionTitle: 'النظام الذي لا يخبرونك به.', solutionSub: 'ماركوس فانس يمنحك كتيبات اللعب التي يستخدمها أفضل المنشئين فعلاً.', finalH1: 'ضاعف جمهورك. حمّل الآن.', finalSub: 'الأطر. الأدوات. المجتمع.' },
    zh: { meta: { title: '让你的受众增长10倍 — Marcus Vance', desc: '内容创作、受众增长、变现。' }, badge: '创作者', eyebrow: '面向内容创作者', h1: ['让你的', '受众', '增长10倍。'], h1em: 2, sub: '从零到权威。顶级创作者使用的精确内容框架和变现策略。', ctaPrimary: '立即增长 →', painTitle: '你在创作。但算法在赢。', painPoints: ['持续发布内容，只有200次观看，看着别人爆红。', '优质内容，没有策略。努力工作，不是聪明工作。', '变现感觉像是别人的梦想。'], solutionTitle: '他们不告诉你的系统。', solutionSub: 'Marcus Vance为你提供顶级创作者真正使用的内容手册和变现蓝图。', finalH1: '10倍受众增长。立即下载。', finalSub: '框架、工具、社区——一切俱备。' },
    ru: { meta: { title: 'Увеличь Аудиторию в 10 Раз — Marcus Vance', desc: 'Создание контента, рост, монетизация.' }, badge: 'СОЗДАТЕЛЬ', eyebrow: 'ДЛЯ АВТОРОВ КОНТЕНТА', h1: ['УВЕЛИЧЬ СВОЮ', 'АУДИТОРИЮ', 'В 10 РАЗ.'], h1em: 2, sub: 'От нуля до авторитета. Точные контентные фреймворки и стратегии монетизации топ-создателей.', ctaPrimary: 'Расти Сейчас →', painTitle: 'Ты создаёшь контент. Но алгоритм выигрывает.', painPoints: ['Постишь регулярно. 200 просмотров. Другие вирусятся.', 'Отличный контент, нет стратегии.', 'Монетизация кажется чужой мечтой.'], solutionTitle: 'Система, о которой не рассказывают.', solutionSub: 'Marcus Vance даёт тебе плейбуки, которые реально используют топ-создатели.', finalH1: 'Аудитория × 10. Скачай сейчас.', finalSub: 'Фреймворки. Инструменты. Сообщество.' },
  },

  marketer: {
    en: {
      meta: { title: 'Master Marketing in 30 Days — Marcus Vance', desc: 'Marketing, funnels, conversion, ads. 877 courses. The system that generates revenue.' },
      badge: 'MARKETER',
      eyebrow: 'FOR MARKETERS & FUNNEL BUILDERS',
      h1: ['MASTER', 'MARKETING', 'IN 30 DAYS.'],
      h1em: 1,
      sub: 'Funnels that convert. Ads that scale. Copy that sells. Every marketing framework you need to generate predictable revenue — taught by operators, not academics.',
      ctaPrimary: 'Master Marketing →',
      painTitle: 'Your funnels aren\'t converting. Here\'s why.',
      painPoints: [
        'Running ads at a loss. No idea why the funnel is leaking.',
        'Copying what "gurus" teach without understanding the mechanics.',
        'Traffic is there. Conversions aren\'t. Revenue is stagnant.'
      ],
      solutionTitle: 'Marketing is a science. Learn the equation.',
      solutionSub: 'Marcus Vance breaks down every marketing system — paid, organic, email, funnel — into frameworks you can deploy immediately and see results within days.',
      finalH1: 'The marketing playbook. Download now.',
      finalSub: 'Funnels. Ads. Copy. Email. All in one app.'
    },
    fr: {
      meta: { title: 'Maîtrise le Marketing en 30 Jours — Marcus Vance', desc: 'Marketing, funnels, conversion, publicités. 877 cours.' },
      badge: 'MARKETEUR',
      eyebrow: 'POUR LES MARKETEURS & BUILDERS DE FUNNEL',
      h1: ['MAÎTRISE LE', 'MARKETING', 'EN 30 JOURS.'],
      h1em: 1,
      sub: 'Funnels qui convertissent. Pubs qui scalent. Copy qui vend. Chaque framework marketing pour générer des revenus prévisibles.',
      ctaPrimary: 'Maîtriser le Marketing →',
      painTitle: 'Tes funnels ne convertissent pas. Voici pourquoi.',
      painPoints: [
        'Tu fais des pubs à perte. Aucune idée où le funnel fuit.',
        'Tu copies ce que les "gurus" enseignent sans comprendre la mécanique.',
        'Le trafic est là. Les conversions non. Le revenu stagne.'
      ],
      solutionTitle: 'Le marketing est une science. Apprends l\'équation.',
      solutionSub: 'Marcus Vance décompose chaque système marketing — paid, organique, email, funnel — en frameworks déployables immédiatement.',
      finalH1: 'Le playbook marketing. Télécharge maintenant.',
      finalSub: 'Funnels. Pubs. Copy. Email. Tout dans une app.'
    },
    es: { meta: { title: 'Domina el Marketing en 30 Días — Marcus Vance', desc: 'Marketing, funnels, conversión. 877 cursos.' }, badge: 'MARKETER', eyebrow: 'PARA MARKETERS', h1: ['DOMINA', 'EL MARKETING', 'EN 30 DÍAS.'], h1em: 1, sub: 'Funnels que convierten. Anuncios que escalan. Copy que vende.', ctaPrimary: 'Dominar Marketing →', painTitle: 'Tus funnels no convierten. Aquí está el porqué.', painPoints: ['Corriendo anuncios con pérdidas. Sin idea de dónde fuga el funnel.', 'Copiando a "gurús" sin entender la mecánica.', 'El tráfico está. Las conversiones no.'], solutionTitle: 'El marketing es ciencia. Aprende la ecuación.', solutionSub: 'Marcus Vance descompone cada sistema de marketing en frameworks desplegables de inmediato.', finalH1: 'El playbook de marketing. Descarga ahora.', finalSub: 'Funnels. Anuncios. Copy. Email. En una app.' },
    de: { meta: { title: 'Marketing in 30 Tagen Meistern — Marcus Vance', desc: 'Marketing, Funnels, Conversions. 877 Kurse.' }, badge: 'MARKETER', eyebrow: 'FÜR MARKETER', h1: ['MARKETING', 'MEISTERN IN', '30 TAGEN.'], h1em: 0, sub: 'Funnels, die konvertieren. Ads, die skalieren. Copy, die verkauft.', ctaPrimary: 'Marketing Meistern →', painTitle: 'Deine Funnels konvertieren nicht. Hier ist der Grund.', painPoints: ['Ads mit Verlust schalten. Keine Ahnung, wo der Funnel leckt.', '"Gurus" kopieren ohne die Mechanik zu verstehen.', 'Traffic ist da. Conversions nicht.'], solutionTitle: 'Marketing ist Wissenschaft. Lerne die Gleichung.', solutionSub: 'Marcus Vance zerlegt jedes Marketing-System in sofort einsetzbare Frameworks.', finalH1: 'Das Marketing-Playbook. Jetzt herunterladen.', finalSub: 'Funnels. Ads. Copy. Email. Alles in einer App.' },
    pt: { meta: { title: 'Domine o Marketing em 30 Dias — Marcus Vance', desc: 'Marketing, funnels, conversão. 877 cursos.' }, badge: 'MARKETER', eyebrow: 'PARA PROFISSIONAIS DE MARKETING', h1: ['DOMINE O', 'MARKETING', 'EM 30 DIAS.'], h1em: 1, sub: 'Funnels que convertem. Anúncios que escalam. Copy que vende.', ctaPrimary: 'Dominar Marketing →', painTitle: 'Seus funnels não convertem. Aqui está o porquê.', painPoints: ['Rodando anúncios com prejuízo. Sem ideia onde o funnel está vazando.', 'Copiando "gurus" sem entender a mecânica.', 'O tráfego está lá. As conversões não.'], solutionTitle: 'Marketing é ciência. Aprenda a equação.', solutionSub: 'Marcus Vance decompõe cada sistema de marketing em frameworks aplicáveis imediatamente.', finalH1: 'O playbook de marketing. Baixe agora.', finalSub: 'Funnels. Anúncios. Copy. Email. Em um app.' },
    ar: { meta: { title: 'أتقن التسويق في ٣٠ يوماً — ماركوس فانس', desc: 'التسويق، قمع المبيعات، التحويل.' }, badge: 'مسوّق', eyebrow: 'للمسوّقين وبناة القمع', h1: ['أتقن', 'التسويق', 'في ٣٠ يوماً.'], h1em: 1, sub: 'قمع تحويل. إعلانات تتوسع. نسخ يبيع. كل إطار تسويق لتوليد إيرادات منتظمة.', ctaPrimary: 'إتقان التسويق →', painTitle: 'قمعك لا يحوّل. إليك السبب.', painPoints: ['تشغيل إعلانات بخسارة. لا فكرة أين يتسرب القمع.', 'نسخ "الخبراء" دون فهم الآليات.', 'حركة المرور موجودة. التحويلات غائبة.'], solutionTitle: 'التسويق علم. تعلّم المعادلة.', solutionSub: 'ماركوس فانس يفكك كل نظام تسويق إلى أطر قابلة للتطبيق فوراً.', finalH1: 'كتيب التسويق. حمّل الآن.', finalSub: 'القمع. الإعلانات. النسخ. البريد. في تطبيق واحد.' },
    zh: { meta: { title: '30天掌握营销 — Marcus Vance', desc: '营销、漏斗、转化。877门课程。' }, badge: '营销人', eyebrow: '面向营销人员', h1: ['30天内', '掌握', '营销。'], h1em: 1, sub: '能转化的漏斗。能扩展的广告。能卖货的文案。产生可预测收入所需的每一个营销框架。', ctaPrimary: '掌握营销 →', painTitle: '你的漏斗没有在转化。原因如下。', painPoints: ['广告亏本投放，不知道漏斗哪里在漏。', '模仿"大师"而不理解其机制。', '流量在那里，但转化不在。'], solutionTitle: '营销是科学。学习公式。', solutionSub: 'Marcus Vance将每个营销系统分解为可立即部署的框架。', finalH1: '营销手册。立即下载。', finalSub: '漏斗、广告、文案、邮件——全在一个应用。' },
    ru: { meta: { title: 'Освой Маркетинг за 30 Дней — Marcus Vance', desc: 'Маркетинг, воронки, конверсия.' }, badge: 'МАРКЕТОЛОГ', eyebrow: 'ДЛЯ МАРКЕТОЛОГОВ', h1: ['ОСВОЙ', 'МАРКЕТИНГ', 'ЗА 30 ДНЕЙ.'], h1em: 1, sub: 'Воронки, которые конвертируют. Реклама, которая масштабируется. Копирайтинг, который продаёт.', ctaPrimary: 'Освоить Маркетинг →', painTitle: 'Твои воронки не конвертируют. Вот почему.', painPoints: ['Запускаешь рекламу в минус. Не знаешь, где воронка течёт.', 'Копируешь "гуру" без понимания механики.', 'Трафик есть. Конверсий нет.'], solutionTitle: 'Маркетинг — это наука. Изучи уравнение.', solutionSub: 'Marcus Vance разбивает каждую маркетинговую систему на фреймворки, которые ты можешь применить немедленно.', finalH1: 'Маркетинговый плейбук. Скачай сейчас.', finalSub: 'Воронки. Реклама. Копирайтинг. Email. В одном приложении.' },
  },

  career: {
    en: { meta: { title: 'Fast-Track Your Career — Marcus Vance', desc: 'Skills that employers pay for. 877 courses. Accelerate your career growth.' }, badge: 'CAREER', eyebrow: 'LEVEL UP YOUR CAREER', h1: ['FAST-TRACK', 'YOUR', 'CAREER.'], h1em: 1, sub: 'The skills the market actually pays for. Marketing, strategy, digital — learn what MBAs charge $60K for, and apply it tomorrow.', ctaPrimary: 'Level Up Now →', painTitle: 'Working hard. Getting nowhere fast.', painPoints: ['Promotions going to people who know the right frameworks, not just the hard workers.', 'Your degree opened the door. But it\'s not helping you climb anymore.', 'The market is changing. The skills that mattered 5 years ago don\'t cut it.'], solutionTitle: 'The career edge everyone\'s missing.', solutionSub: 'Marcus Vance gives you the practical skills that top performers actually use — not theory from academics who\'ve never built anything.', finalH1: 'Accelerate your career. Download now.', finalSub: 'The skills. The strategy. The edge.' },
    fr: { meta: { title: 'Accélère Ta Carrière — Marcus Vance', desc: 'Les compétences que les employeurs paient. 877 cours.' }, badge: 'CARRIÈRE', eyebrow: 'MONTE EN NIVEAU', h1: ['ACCÉLÈRE', 'TA', 'CARRIÈRE.'], h1em: 1, sub: 'Les compétences que le marché paye vraiment. Marketing, stratégie, digital — apprends ce que les MBAs facturent 60K€, et applique-le demain.', ctaPrimary: 'Monter en Niveau →', painTitle: 'Tu travailles dur. Mais ça n\'avance pas.', painPoints: ['Les promotions vont aux gens qui connaissent les bons frameworks.', 'Ton diplôme a ouvert la porte. Mais il ne t\'aide plus à grimper.', 'Le marché change. Les compétences d\'il y a 5 ans ne suffisent plus.'], solutionTitle: 'L\'avantage carrière que tout le monde manque.', solutionSub: 'Marcus Vance te donne les compétences pratiques que les top performers utilisent vraiment — pas de théorie d\'académiciens.', finalH1: 'Accélère ta carrière. Télécharge maintenant.', finalSub: 'Les compétences. La stratégie. L\'avantage.' },
    es: { meta: { title: 'Acelera Tu Carrera — Marcus Vance', desc: 'Las habilidades que los empleadores pagan.' }, badge: 'CARRERA', eyebrow: 'SUBE DE NIVEL', h1: ['ACELERA', 'TU', 'CARRERA.'], h1em: 1, sub: 'Las habilidades que el mercado realmente paga. Aprende lo que los MBAs cobran $60K.', ctaPrimary: 'Subir de Nivel →', painTitle: 'Trabajando duro. Sin avanzar rápido.', painPoints: ['Los ascensos van a quienes conocen los frameworks correctos.', 'Tu título abrió la puerta. Pero ya no te ayuda a subir.', 'El mercado cambia. Las habilidades de hace 5 años no bastan.'], solutionTitle: 'La ventaja que todos se pierden.', solutionSub: 'Marcus Vance te da las habilidades prácticas que los mejores realmente usan.', finalH1: 'Acelera tu carrera. Descarga ahora.', finalSub: 'Las habilidades. La estrategia. La ventaja.' },
    de: { meta: { title: 'Deine Karriere Beschleunigen — Marcus Vance', desc: 'Die Fähigkeiten, für die Arbeitgeber zahlen.' }, badge: 'KARRIERE', eyebrow: 'NÄCHSTES LEVEL', h1: ['BESCHLEUNIGE', 'DEINE', 'KARRIERE.'], h1em: 1, sub: 'Die Fähigkeiten, die der Markt wirklich bezahlt. Lerne, was MBAs 60K€ kosten.', ctaPrimary: 'Jetzt Aufsteigen →', painTitle: 'Hart arbeiten. Langsam vorankommen.', painPoints: ['Beförderungen gehen an die, die die richtigen Frameworks kennen.', 'Dein Abschluss hat die Tür geöffnet. Aber er hilft dir nicht mehr beim Aufstieg.', 'Der Markt verändert sich. Skills von vor 5 Jahren reichen nicht mehr.'], solutionTitle: 'Der Karrierevorteil, den alle verpassen.', solutionSub: 'Marcus Vance gibt dir die praktischen Fähigkeiten, die Top-Performer wirklich nutzen.', finalH1: 'Deine Karriere beschleunigen. Jetzt herunterladen.', finalSub: 'Die Skills. Die Strategie. Der Vorteil.' },
    pt: { meta: { title: 'Acelere Sua Carreira — Marcus Vance', desc: 'As habilidades pelas quais os empregadores pagam.' }, badge: 'CARREIRA', eyebrow: 'SUBA DE NÍVEL', h1: ['ACELERE', 'SUA', 'CARREIRA.'], h1em: 1, sub: 'As habilidades que o mercado realmente paga. Aprenda o que MBAs cobram $60K.', ctaPrimary: 'Subir de Nível →', painTitle: 'Trabalhando duro. Sem avançar rápido.', painPoints: ['As promoções vão para quem conhece os frameworks certos.', 'Seu diploma abriu a porta. Mas não ajuda mais a subir.', 'O mercado muda. As habilidades de 5 anos atrás não bastam.'], solutionTitle: 'A vantagem que todos perdem.', solutionSub: 'Marcus Vance te dá as habilidades práticas que os top performers realmente usam.', finalH1: 'Acelere sua carreira. Baixe agora.', finalSub: 'As habilidades. A estratégia. A vantagem.' },
    ar: { meta: { title: 'سرّع مسيرتك المهنية — ماركوس فانس', desc: 'المهارات التي يدفع لها أصحاب العمل.' }, badge: 'مسيرة مهنية', eyebrow: 'ارتقِ بمستواك', h1: ['سرّع', 'مسيرتك', 'المهنية.'], h1em: 1, sub: 'المهارات التي يدفع لها السوق فعلاً. تعلّم ما تكلفه درجات الماجستير ٦٠ ألف دولار.', ctaPrimary: 'ارتقِ الآن →', painTitle: 'تعمل بجد. لكن التقدم بطيء.', painPoints: ['الترقيات تذهب لمن يعرف الأطر الصحيحة.', 'شهادتك فتحت الباب. لكنها لم تعد تساعدك في الصعود.', 'السوق يتغير. مهارات ٥ سنوات لا تكفي.'], solutionTitle: 'الميزة التنافسية التي يفوّتها الجميع.', solutionSub: 'ماركوس فانس يمنحك المهارات العملية التي يستخدمها كبار المنجزين فعلاً.', finalH1: 'سرّع مسيرتك. حمّل الآن.', finalSub: 'المهارات. الاستراتيجية. الميزة.' },
    zh: { meta: { title: '快速推进你的职业发展 — Marcus Vance', desc: '雇主愿意支付的技能。877门课程。' }, badge: '职业发展', eyebrow: '提升职业水平', h1: ['快速推进', '你的', '职业发展。'], h1em: 1, sub: '市场真正付费的技能。学习MBA花费6万美元学的内容，明天就能应用。', ctaPrimary: '立即升级 →', painTitle: '努力工作，却进展缓慢。', painPoints: ['晋升机会给了懂得正确框架的人，而不只是努力工作的人。', '你的学位打开了门，但不再帮你往上爬。', '市场在变化，5年前的技能已经不够用了。'], solutionTitle: '每个人都在错过的职业优势。', solutionSub: 'Marcus Vance为你提供顶级人才真正使用的实用技能——而不是从未构建过任何东西的学者的理论。', finalH1: '加速你的职业发展。立即下载。', finalSub: '技能、策略、优势——一切俱备。' },
    ru: { meta: { title: 'Ускорь Карьеру — Marcus Vance', desc: 'Навыки, за которые платят работодатели.' }, badge: 'КАРЬЕРА', eyebrow: 'СЛЕДУЮЩИЙ УРОВЕНЬ', h1: ['УСКОРЬ', 'СВОЮ', 'КАРЬЕРУ.'], h1em: 1, sub: 'Навыки, за которые рынок реально платит. Учись тому, за что MBA берут $60K.', ctaPrimary: 'Повысить Уровень →', painTitle: 'Работаешь усердно. Продвигаешься медленно.', painPoints: ['Повышения достаются тем, кто знает правильные фреймворки.', 'Твой диплом открыл дверь. Но больше не помогает подниматься.', 'Рынок меняется. Навыки 5-летней давности уже не работают.'], solutionTitle: 'Карьерное преимущество, которое все упускают.', solutionSub: 'Marcus Vance даёт тебе практические навыки, которые реально используют лучшие профессионалы.', finalH1: 'Ускорь карьеру. Скачай сейчас.', finalSub: 'Навыки. Стратегия. Преимущество.' },
  },

  freedom: {
    en: { meta: { title: 'Design Your Freedom — Marcus Vance', desc: 'Work from anywhere. Own your time. Financial and location freedom.' }, badge: 'FREEDOM', eyebrow: 'DESIGN YOUR LIFE', h1: ['DESIGN YOUR', 'FREEDOM.', 'NOW.'], h1em: 1, sub: 'The roadmap from 9-to-5 to owning your time. Remote income. Location freedom. Business that works while you sleep.', ctaPrimary: 'Claim Your Freedom →', painTitle: 'You\'re trading time for money. Time is losing.', painPoints: ['Working 40 hours a week for someone else\'s dream.', 'Can\'t take a vacation without checking your email every hour.', 'More income = more hours. The trap is tight.'], solutionTitle: 'The escape route exists. Here it is.', solutionSub: 'Marcus Vance maps the exact path — from employee to operator, from location-dependent to free. Real frameworks, not lifestyle porn.', finalH1: 'Your freedom. One download.', finalSub: 'The map. The system. The execution.' },
    fr: { meta: { title: 'Conçois Ta Liberté — Marcus Vance', desc: 'Travaille de n\'importe où. Possède ton temps.' }, badge: 'LIBERTÉ', eyebrow: 'CONÇOIS TA VIE', h1: ['CONÇOIS', 'TA LIBERTÉ.', 'MAINTENANT.'], h1em: 1, sub: 'La feuille de route du 9-to-5 vers la propriété de ton temps. Revenus à distance. Liberté géographique.', ctaPrimary: 'Réclamer ta Liberté →', painTitle: 'Tu échanges ton temps contre de l\'argent. Le temps perd.', painPoints: ['40 heures par semaine pour le rêve de quelqu\'un d\'autre.', 'Tu ne peux pas partir en vacances sans checker tes mails toutes les heures.', 'Plus de revenus = plus d\'heures. Le piège est serré.'], solutionTitle: 'La voie d\'évasion existe. La voici.', solutionSub: 'Marcus Vance trace le chemin exact — d\'employé à opérateur, de dépendant géographiquement à libre.', finalH1: 'Ta liberté. Un téléchargement.', finalSub: 'La carte. Le système. L\'exécution.' },
    es: { meta: { title: 'Diseña Tu Libertad — Marcus Vance', desc: 'Trabaja desde cualquier lugar. Sé dueño de tu tiempo.' }, badge: 'LIBERTAD', eyebrow: 'DISEÑA TU VIDA', h1: ['DISEÑA TU', 'LIBERTAD.', 'AHORA.'], h1em: 1, sub: 'El mapa del 9-to-5 a ser dueño de tu tiempo. Ingresos remotos. Libertad de ubicación.', ctaPrimary: 'Reclamar Libertad →', painTitle: 'Cambias tiempo por dinero. El tiempo pierde.', painPoints: ['40 horas semanales para el sueño de otro.', 'No puedes irte de vacaciones sin revisar el email cada hora.', 'Más ingresos = más horas. La trampa es firme.'], solutionTitle: 'La ruta de escape existe. Aquí está.', solutionSub: 'Marcus Vance mapea el camino exacto — de empleado a operador, de dependiente a libre.', finalH1: 'Tu libertad. Una descarga.', finalSub: 'El mapa. El sistema. La ejecución.' },
    de: { meta: { title: 'Deine Freiheit Gestalten — Marcus Vance', desc: 'Arbeite von überall. Besitze deine Zeit.' }, badge: 'FREIHEIT', eyebrow: 'GESTALTE DEIN LEBEN', h1: ['GESTALTE DEINE', 'FREIHEIT.', 'JETZT.'], h1em: 1, sub: 'Der Weg vom 9-to-5 zur Eigenverantwortung. Remote-Einkommen. Standortfreiheit.', ctaPrimary: 'Freiheit Beanspruchen →', painTitle: 'Du tauschst Zeit gegen Geld. Die Zeit verliert.', painPoints: ['40 Stunden pro Woche für den Traum eines anderen.', 'Kein Urlaub ohne stündliche E-Mail-Kontrolle.', 'Mehr Einkommen = mehr Stunden. Die Falle ist eng.'], solutionTitle: 'Der Ausweg existiert. Hier ist er.', solutionSub: 'Marcus Vance zeigt dir den genauen Weg — vom Angestellten zum Operator, von standortabhängig zu frei.', finalH1: 'Deine Freiheit. Ein Download.', finalSub: 'Die Karte. Das System. Die Umsetzung.' },
    pt: { meta: { title: 'Projete Sua Liberdade — Marcus Vance', desc: 'Trabalhe de qualquer lugar. Seja dono do seu tempo.' }, badge: 'LIBERDADE', eyebrow: 'PROJETE SUA VIDA', h1: ['PROJETE SUA', 'LIBERDADE.', 'AGORA.'], h1em: 1, sub: 'O roteiro do 9-to-5 para ser dono do seu tempo. Renda remota. Liberdade de localização.', ctaPrimary: 'Reivindicar Liberdade →', painTitle: 'Você troca tempo por dinheiro. O tempo está perdendo.', painPoints: ['40 horas por semana para o sonho de outro.', 'Não pode tirar férias sem verificar emails a cada hora.', 'Mais renda = mais horas. A armadilha é apertada.'], solutionTitle: 'A rota de fuga existe. Aqui está.', solutionSub: 'Marcus Vance mapeia o caminho exato — de funcionário a operador, de dependente a livre.', finalH1: 'Sua liberdade. Um download.', finalSub: 'O mapa. O sistema. A execução.' },
    ar: { meta: { title: 'صمّم حريتك — ماركوس فانس', desc: 'اعمل من أي مكان. امتلك وقتك.' }, badge: 'الحرية', eyebrow: 'صمّم حياتك', h1: ['صمّم', 'حريتك.', 'الآن.'], h1em: 1, sub: 'خارطة الطريق من ٩ إلى ٥ إلى امتلاك وقتك. دخل عن بُعد. حرية الموقع.', ctaPrimary: 'استردَّ حريتك →', painTitle: 'أنت تبادل وقتك بالمال. الوقت يخسر.', painPoints: ['٤٠ ساعة أسبوعياً في سبيل حلم شخص آخر.', 'لا تستطيع أخذ إجازة دون التحقق من بريدك الإلكتروني كل ساعة.', 'دخل أكبر = ساعات أكثر. الفخ محكم.'], solutionTitle: 'طريق الهروب موجود. ها هو.', solutionSub: 'ماركوس فانس يرسم المسار الدقيق — من موظف إلى مشغل، من مقيّد جغرافياً إلى حر.', finalH1: 'حريتك. تنزيل واحد.', finalSub: 'الخريطة. النظام. التنفيذ.' },
    zh: { meta: { title: '设计你的自由 — Marcus Vance', desc: '在任何地方工作。拥有自己的时间。' }, badge: '自由', eyebrow: '设计你的生活', h1: ['设计你的', '自由。', '现在。'], h1em: 1, sub: '从朝九晚五到拥有自己时间的路线图。远程收入。地点自由。', ctaPrimary: '获得自由 →', painTitle: '你用时间换钱。时间在输。', painPoints: ['每周40小时为别人的梦想工作。', '无法不每小时查看邮件地去度假。', '收入更多=工作更多小时。这个陷阱很紧。'], solutionTitle: '逃出路线存在。就在这里。', solutionSub: 'Marcus Vance为你规划精确路径——从员工到运营者，从地点依赖到自由。', finalH1: '你的自由。一次下载。', finalSub: '地图、系统、执行——全在这里。' },
    ru: { meta: { title: 'Построй Свою Свободу — Marcus Vance', desc: 'Работай откуда угодно. Владей своим временем.' }, badge: 'СВОБОДА', eyebrow: 'ПРОЕКТИРУЙ СВОЮ ЖИЗНЬ', h1: ['ПОСТРОЙ СВОЮ', 'СВОБОДУ.', 'СЕЙЧАС.'], h1em: 1, sub: 'Маршрут от 9-to-5 к владению своим временем. Удалённый доход. Свобода от места.', ctaPrimary: 'Получить Свободу →', painTitle: 'Ты меняешь время на деньги. Время проигрывает.', painPoints: ['40 часов в неделю ради чужой мечты.', 'Не можешь уйти в отпуск без ежечасной проверки почты.', 'Больше дохода = больше часов. Ловушка захлопнулась.'], solutionTitle: 'Выход существует. Вот он.', solutionSub: 'Marcus Vance прокладывает точный маршрут — от сотрудника к оператору, от зависимости от места к свободе.', finalH1: 'Твоя свобода. Один загрузке.', finalSub: 'Карта. Система. Исполнение.' },
  },

  network: {
    en: { meta: { title: 'Join the Centurion Network — Marcus Vance', desc: 'P2P intelligence network. 50,000+ operators. ELISE AI. The network that learns together.' }, badge: 'NETWORK', eyebrow: 'JOIN THE CENTURION NETWORK', h1: ['JOIN THE', 'NETWORK.', 'BECOME A NODE.'], h1em: 1, sub: 'Distributed. Decentralized. Unstoppable. 50,000+ operators connected through P2P intelligence powered by ELISE — your device is the network.', ctaPrimary: 'Join the Network →', painTitle: 'Learning alone is the slowest path.', painPoints: ['No peers who understand what you\'re building.', 'Isolated execution with no feedback loop.', 'The network effect of others\' success isn\'t reaching you.'], solutionTitle: 'The network is the advantage.', solutionSub: 'Marcus Vance\'s P2P system connects you to 50,000+ operators. Your device becomes a node. ELISE intelligence distributes across the network. You win together.', finalH1: 'The network awaits. Download now.', finalSub: '50,000+ operators. One network. Infinite leverage.' },
    fr: { meta: { title: 'Rejoins le Réseau Centurion — Marcus Vance', desc: 'Réseau d\'intelligence P2P. 50 000+ opérateurs.' }, badge: 'RÉSEAU', eyebrow: 'REJOINS LE RÉSEAU CENTURION', h1: ['REJOINS LE', 'RÉSEAU.', 'DEVIENS UN NŒUD.'], h1em: 1, sub: 'Distribué. Décentralisé. Inarrêtable. 50 000+ opérateurs connectés via l\'intelligence P2P propulsée par ELISE.', ctaPrimary: 'Rejoindre le Réseau →', painTitle: 'Apprendre seul est la voie la plus lente.', painPoints: ['Aucun pair qui comprend ce que tu construis.', 'Exécution isolée sans boucle de feedback.', 'L\'effet de réseau des succès des autres ne t\'atteint pas.'], solutionTitle: 'Le réseau est l\'avantage.', solutionSub: 'Le système P2P de Marcus Vance te connecte à 50 000+ opérateurs. Ton appareil devient un nœud. L\'intelligence ELISE se distribue.', finalH1: 'Le réseau t\'attend. Télécharge maintenant.', finalSub: '50 000+ opérateurs. Un réseau. Un levier infini.' },
    es: { meta: { title: 'Únete a la Red Centurión — Marcus Vance', desc: 'Red de inteligencia P2P. 50,000+ operadores.' }, badge: 'RED', eyebrow: 'ÚNETE A LA RED', h1: ['ÚNETE A LA', 'RED.', 'CONVIÉRTETE EN NODO.'], h1em: 1, sub: 'Distribuido. Descentralizado. Imparable. 50,000+ operadores conectados vía inteligencia P2P de ELISE.', ctaPrimary: 'Unirse a la Red →', painTitle: 'Aprender solo es el camino más lento.', painPoints: ['Sin pares que entiendan lo que estás construyendo.', 'Ejecución aislada sin bucle de retroalimentación.', 'El efecto de red del éxito de otros no te alcanza.'], solutionTitle: 'La red es la ventaja.', solutionSub: 'El sistema P2P de Marcus Vance te conecta a 50,000+ operadores. Tu dispositivo se convierte en un nodo.', finalH1: 'La red espera. Descarga ahora.', finalSub: '50,000+ operadores. Una red. Apalancamiento infinito.' },
    de: { meta: { title: 'Tritt dem Centurion-Netzwerk bei — Marcus Vance', desc: 'P2P-Intelligenznetzwerk. 50.000+ Operatoren.' }, badge: 'NETZWERK', eyebrow: 'TRITT DEM NETZWERK BEI', h1: ['TRITT DEM', 'NETZWERK BEI.', 'WERDE EIN KNOTEN.'], h1em: 1, sub: 'Verteilt. Dezentralisiert. Unaufhaltsam. 50.000+ Operatoren verbunden über ELISE P2P-Intelligenz.', ctaPrimary: 'Dem Netzwerk Beitreten →', painTitle: 'Alleine lernen ist der langsamste Weg.', painPoints: ['Keine Gleichgesinnten, die verstehen, was du aufbaust.', 'Isolierte Ausführung ohne Feedback-Schleife.', 'Der Netzwerkeffekt der Erfolge anderer erreicht dich nicht.'], solutionTitle: 'Das Netzwerk ist der Vorteil.', solutionSub: 'Marcus Vance\'s P2P-System verbindet dich mit 50.000+ Operatoren. Dein Gerät wird ein Knoten.', finalH1: 'Das Netzwerk wartet. Jetzt herunterladen.', finalSub: '50.000+ Operatoren. Ein Netzwerk. Unbegrenzter Hebel.' },
    pt: { meta: { title: 'Junte-se à Rede Centurion — Marcus Vance', desc: 'Rede de inteligência P2P. 50.000+ operadores.' }, badge: 'REDE', eyebrow: 'JUNTE-SE À REDE', h1: ['JUNTE-SE À', 'REDE.', 'TORNE-SE UM NÓ.'], h1em: 1, sub: 'Distribuído. Descentralizado. Imparável. 50.000+ operadores conectados via inteligência P2P ELISE.', ctaPrimary: 'Entrar na Rede →', painTitle: 'Aprender sozinho é o caminho mais lento.', painPoints: ['Sem pares que entendam o que você está construindo.', 'Execução isolada sem loop de feedback.', 'O efeito de rede do sucesso dos outros não chega até você.'], solutionTitle: 'A rede é a vantagem.', solutionSub: 'O sistema P2P da Marcus Vance conecta você a 50.000+ operadores. Seu dispositivo se torna um nó.', finalH1: 'A rede aguarda. Baixe agora.', finalSub: '50.000+ operadores. Uma rede. Alavancagem infinita.' },
    ar: { meta: { title: 'انضم إلى شبكة سينتوريون — ماركوس فانس', desc: 'شبكة ذكاء P2P. أكثر من ٥٠,٠٠٠ مشغّل.' }, badge: 'الشبكة', eyebrow: 'انضم إلى الشبكة', h1: ['انضم إلى', 'الشبكة.', 'كن عقدة.'], h1em: 1, sub: 'موزعة. لامركزية. لا يمكن إيقافها. أكثر من ٥٠,٠٠٠ مشغّل متصلون عبر ذكاء P2P من ELISE.', ctaPrimary: 'انضم إلى الشبكة →', painTitle: 'التعلم وحدك هو أبطأ طريق.', painPoints: ['لا أقران يفهمون ما تبنيه.', 'تنفيذ معزول بلا حلقة تغذية راجعة.', 'تأثير شبكة نجاح الآخرين لا يصلك.'], solutionTitle: 'الشبكة هي الميزة.', solutionSub: 'نظام P2P في ماركوس فانس يربطك بأكثر من ٥٠,٠٠٠ مشغّل. جهازك يصبح عقدة.', finalH1: 'الشبكة في انتظارك. حمّل الآن.', finalSub: '+٥٠,٠٠٠ مشغّل. شبكة واحدة. رافعة لا حدود لها.' },
    zh: { meta: { title: '加入百夫长网络 — Marcus Vance', desc: 'P2P智能网络。50,000+运营者。' }, badge: '网络', eyebrow: '加入百夫长网络', h1: ['加入', '网络。', '成为节点。'], h1em: 1, sub: '分布式。去中心化。势不可挡。50,000+运营者通过ELISE P2P智能连接。', ctaPrimary: '加入网络 →', painTitle: '独自学习是最慢的路径。', painPoints: ['没有理解你正在构建什么的同伴。', '孤立执行，没有反馈循环。', '他人成功的网络效应没有到达你这里。'], solutionTitle: '网络就是优势。', solutionSub: 'Marcus Vance的P2P系统将你与50,000+运营者连接。你的设备成为一个节点。ELISE智能在网络中分发。', finalH1: '网络在等待。立即下载。', finalSub: '50,000+运营者。一个网络。无限杠杆。' },
    ru: { meta: { title: 'Присоединись к Сети Centurion — Marcus Vance', desc: 'P2P сеть интеллекта. 50 000+ операторов.' }, badge: 'СЕТЬ', eyebrow: 'ПРИСОЕДИНИСЬ К СЕТИ', h1: ['ВСТУПИ В', 'СЕТЬ.', 'СТАНЬ УЗЛОМ.'], h1em: 1, sub: 'Распределённая. Децентрализованная. Неостановимая. 50 000+ операторов связаны через P2P интеллект ELISE.', ctaPrimary: 'Вступить в Сеть →', painTitle: 'Учиться в одиночку — самый медленный путь.', painPoints: ['Нет единомышленников, понимающих что ты строишь.', 'Изолированное исполнение без обратной связи.', 'Сетевой эффект чужих успехов тебя не достигает.'], solutionTitle: 'Сеть — это преимущество.', solutionSub: 'P2P система Marcus Vance связывает тебя с 50 000+ операторами. Твоё устройство становится узлом.', finalH1: 'Сеть ждёт. Скачай сейчас.', finalSub: '50 000+ операторов. Одна сеть. Безграничный рычаг.' },
  },

  ai: {
    en: { meta: { title: 'AI × Business = Leverage — Marcus Vance', desc: '18 AI agents. Business-trained. ELISE intelligence. The AI system that works for you.' }, badge: 'AI × BUSINESS', eyebrow: 'AI-POWERED LEARNING', h1: ['AI ×', 'BUSINESS =', 'LEVERAGE.'], h1em: 2, sub: '18 ELISE-powered AI agents that learn, adapt, and execute on your behalf. Not just chatbots — autonomous intelligence built for business outcomes.', ctaPrimary: 'Unlock AI Now →', painTitle: 'You\'re using AI wrong. Here\'s the truth.', painPoints: ['ChatGPT prompts that give generic advice. Zero context. Zero execution.', 'Paying for 12 different AI tools that don\'t talk to each other.', 'AI is your advantage — but only if you know how to wield it.'], solutionTitle: 'AI built for execution, not conversation.', solutionSub: 'Marcus Vance\'s 18 ELISE agents are pre-trained on business frameworks. They don\'t just answer questions — they build learning paths, run analysis, and push you to execute.', finalH1: 'Your AI business system. Download now.', finalSub: '18 agents. One network. Infinite output.' },
    fr: { meta: { title: 'IA × Business = Levier — Marcus Vance', desc: '18 agents IA. Entraînés pour les affaires. Intelligence ELISE.' }, badge: 'IA × BUSINESS', eyebrow: 'APPRENTISSAGE PROPULSÉ PAR IA', h1: ['IA ×', 'BUSINESS =', 'LEVIER.'], h1em: 2, sub: '18 agents IA ELISE qui apprennent, s\'adaptent et exécutent en ton nom. Pas des chatbots — de l\'intelligence autonome pour les affaires.', ctaPrimary: 'Débloquer l\'IA →', painTitle: 'Tu utilises l\'IA de travers. La vérité.', painPoints: ['Prompts ChatGPT qui donnent des conseils génériques. Zéro contexte. Zéro exécution.', 'Payer 12 outils IA différents qui ne se parlent pas.', 'L\'IA est ton avantage — mais seulement si tu sais la manier.'], solutionTitle: 'IA conçue pour l\'exécution, pas la conversation.', solutionSub: 'Les 18 agents ELISE sont pré-entraînés sur des frameworks business. Ils ne répondent pas à des questions — ils construisent des parcours, font des analyses et te poussent à exécuter.', finalH1: 'Ton système IA business. Télécharge maintenant.', finalSub: '18 agents. Un réseau. Un output infini.' },
    es: { meta: { title: 'IA × Negocio = Apalancamiento — Marcus Vance', desc: '18 agentes IA. Entrenados para negocios.' }, badge: 'IA × NEGOCIO', eyebrow: 'APRENDIZAJE CON IA', h1: ['IA ×', 'NEGOCIO =', 'APALANCAMIENTO.'], h1em: 2, sub: '18 agentes IA ELISE que aprenden, se adaptan y ejecutan por ti. No chatbots — inteligencia autónoma para negocios.', ctaPrimary: 'Desbloquear IA →', painTitle: 'Usas la IA mal. La verdad.', painPoints: ['Prompts de ChatGPT con consejos genéricos. Cero contexto. Cero ejecución.', 'Pagando 12 herramientas IA que no se comunican entre sí.', 'La IA es tu ventaja — solo si sabes cómo usarla.'], solutionTitle: 'IA construida para ejecutar, no conversar.', solutionSub: 'Los 18 agentes ELISE están preentrenados en frameworks de negocios. No solo responden preguntas — construyen rutas de aprendizaje y te impulsan a ejecutar.', finalH1: 'Tu sistema IA de negocios. Descarga ahora.', finalSub: '18 agentes. Una red. Producción infinita.' },
    de: { meta: { title: 'KI × Business = Hebel — Marcus Vance', desc: '18 KI-Agenten. Business-trainiert. ELISE-Intelligenz.' }, badge: 'KI × BUSINESS', eyebrow: 'KI-GESTEUERTES LERNEN', h1: ['KI ×', 'BUSINESS =', 'HEBEL.'], h1em: 2, sub: '18 ELISE-KI-Agenten, die lernen, sich anpassen und in deinem Namen ausführen. Nicht Chatbots — autonome Intelligenz für Geschäftsergebnisse.', ctaPrimary: 'KI Freischalten →', painTitle: 'Du verwendest KI falsch. Die Wahrheit.', painPoints: ['ChatGPT-Prompts mit generischen Ratschlägen. Kein Kontext. Keine Ausführung.', '12 verschiedene KI-Tools bezahlen, die nicht miteinander kommunizieren.', 'KI ist dein Vorteil — aber nur wenn du weißt, wie man sie einsetzt.'], solutionTitle: 'KI für Ausführung gebaut, nicht Gespräch.', solutionSub: '18 ELISE-Agenten sind auf Business-Frameworks vortrainiert. Sie bauen Lernpfade und pushen dich zur Ausführung.', finalH1: 'Dein KI-Business-System. Jetzt herunterladen.', finalSub: '18 Agenten. Ein Netzwerk. Unendlicher Output.' },
    pt: { meta: { title: 'IA × Negócios = Alavancagem — Marcus Vance', desc: '18 agentes IA. Treinados para negócios.' }, badge: 'IA × NEGÓCIOS', eyebrow: 'APRENDIZADO COM IA', h1: ['IA ×', 'NEGÓCIOS =', 'ALAVANCAGEM.'], h1em: 2, sub: '18 agentes IA ELISE que aprendem, se adaptam e executam em seu nome. Não chatbots — inteligência autônoma para negócios.', ctaPrimary: 'Desbloquear IA →', painTitle: 'Você está usando IA errado. A verdade.', painPoints: ['Prompts do ChatGPT com conselhos genéricos. Zero contexto. Zero execução.', 'Pagando 12 ferramentas IA diferentes que não se comunicam.', 'A IA é sua vantagem — mas só se souber usá-la.'], solutionTitle: 'IA construída para execução, não conversa.', solutionSub: 'Os 18 agentes ELISE são pré-treinados em frameworks de negócios. Eles constroem caminhos de aprendizado e impulsionam você a executar.', finalH1: 'Seu sistema IA de negócios. Baixe agora.', finalSub: '18 agentes. Uma rede. Produção infinita.' },
    ar: { meta: { title: 'الذكاء الاصطناعي × الأعمال = الرافعة — ماركوس فانس', desc: '١٨ وكيل ذكاء اصطناعي. مدرّبون على الأعمال.' }, badge: 'ذكاء اصطناعي × أعمال', eyebrow: 'تعلّم مدعوم بالذكاء الاصطناعي', h1: ['الذكاء الاصطناعي ×', 'الأعمال =', 'الرافعة.'], h1em: 2, sub: '١٨ وكيل ذكاء اصطناعي من ELISE يتعلمون ويتكيفون وينفّذون نيابةً عنك. ليس مجرد روبوتات محادثة — ذكاء مستقل للأعمال.', ctaPrimary: 'فتح الذكاء الاصطناعي →', painTitle: 'أنت تستخدم الذكاء الاصطناعي بطريقة خاطئة. الحقيقة.', painPoints: ['نصائح عامة من ChatGPT. لا سياق. لا تنفيذ.', 'دفع ثمن ١٢ أداة ذكاء اصطناعي مختلفة لا تتواصل مع بعضها.', 'الذكاء الاصطناعي ميزتك — لكن فقط إذا عرفت كيف تستخدمه.'], solutionTitle: 'ذكاء اصطناعي مبني للتنفيذ لا المحادثة.', solutionSub: 'وكلاء ELISE الـ١٨ مدرّبون مسبقاً على أطر الأعمال. لا يجيبون على الأسئلة فحسب — يبنون مسارات تعلم ويدفعونك للتنفيذ.', finalH1: 'نظام ذكاءك الاصطناعي. حمّل الآن.', finalSub: '١٨ وكيلاً. شبكة واحدة. إنتاج لا نهاية له.' },
    zh: { meta: { title: 'AI × 商业 = 杠杆 — Marcus Vance', desc: '18个AI代理。针对商业训练。ELISE智能。' }, badge: 'AI × 商业', eyebrow: 'AI驱动学习', h1: ['AI ×', '商业 =', '杠杆。'], h1em: 2, sub: '18个ELISE AI代理，学习、适应并代表你执行。不仅仅是聊天机器人——为商业成果构建的自主智能。', ctaPrimary: '解锁AI →', painTitle: '你在错误地使用AI。真相如下。', painPoints: ['ChatGPT的通用建议。零上下文。零执行。', '为12个互不沟通的AI工具付费。', 'AI是你的优势——但前提是你知道如何驾驭它。'], solutionTitle: 'AI是为执行而构建的，而非对话。', solutionSub: '18个ELISE代理预先在商业框架上训练。他们不只是回答问题——他们构建学习路径并推动你执行。', finalH1: '你的AI商业系统。立即下载。', finalSub: '18个代理。一个网络。无限产出。' },
    ru: { meta: { title: 'ИИ × Бизнес = Рычаг — Marcus Vance', desc: '18 ИИ-агентов. Бизнес-обученных. Интеллект ELISE.' }, badge: 'ИИ × БИЗНЕС', eyebrow: 'ОБУЧЕНИЕ С ИИ', h1: ['ИИ ×', 'БИЗНЕС =', 'РЫЧАГ.'], h1em: 2, sub: '18 ELISE ИИ-агентов, которые учатся, адаптируются и исполняют от твоего имени. Не просто чат-боты — автономный интеллект для бизнеса.', ctaPrimary: 'Разблокировать ИИ →', painTitle: 'Ты неправильно используешь ИИ. Правда.', painPoints: ['Промпты ChatGPT с общими советами. Ноль контекста. Ноль исполнения.', 'Платишь за 12 разных ИИ-инструментов, которые не общаются между собой.', 'ИИ — твоё преимущество, но только если умеешь им пользоваться.'], solutionTitle: 'ИИ, созданный для исполнения, не разговора.', solutionSub: '18 агентов ELISE предобучены на бизнес-фреймворках. Они строят пути обучения и толкают тебя к исполнению.', finalH1: 'Твоя ИИ бизнес-система. Скачай сейчас.', finalSub: '18 агентов. Одна сеть. Бесконечный выход.' },
  },

  beginner: {
    en: { meta: { title: 'Start From Zero. Win. — Marcus Vance', desc: 'Your complete roadmap from beginner to operator. 877 courses. No experience required.' }, badge: 'BEGINNER', eyebrow: 'START FROM ZERO', h1: ['START FROM', 'ZERO.', 'WIN.'], h1em: 2, sub: 'No experience. No network. No idea where to start. That\'s exactly where we built this for. Your complete roadmap from zero to executing.', ctaPrimary: 'Start From Zero →', painTitle: 'Starting feels impossible. It\'s not.', painPoints: ['Information overload. 100 gurus. 1000 opinions. Zero clarity.', 'Fear of starting something you don\'t know how to finish.', 'Everyone around you seems to already know what to do. You don\'t.'], solutionTitle: 'The beginning is the most important step.', solutionSub: 'Marcus Vance starts you at zero — with the exact sequence, right frameworks, and AI guidance that takes you from complete beginner to confident operator.', finalH1: 'Your journey starts here. Download now.', finalSub: 'Zero experience required. Just the decision.' },
    fr: { meta: { title: 'Pars de Zéro. Gagne. — Marcus Vance', desc: 'Ta feuille de route complète de débutant à opérateur.' }, badge: 'DÉBUTANT', eyebrow: 'PARS DE ZÉRO', h1: ['PARS DE', 'ZÉRO.', 'GAGNE.'], h1em: 2, sub: 'Zéro expérience. Zéro réseau. Aucune idée par où commencer. C\'est exactement pour ça qu\'on a construit ça.', ctaPrimary: 'Partir de Zéro →', painTitle: 'Commencer semble impossible. Ça ne l\'est pas.', painPoints: ['Surcharge d\'information. 100 gurus. 1000 opinions. Zéro clarté.', 'Peur de commencer quelque chose que tu ne sais pas finir.', 'Tout le monde autour de toi semble déjà savoir quoi faire. Pas toi.'], solutionTitle: 'Le début est l\'étape la plus importante.', solutionSub: 'Marcus Vance te démarre à zéro — avec la séquence exacte, les bons frameworks et le guidage IA qui te mène de débutant complet à opérateur confiant.', finalH1: 'Ton parcours commence ici. Télécharge maintenant.', finalSub: 'Zéro expérience requise. Juste la décision.' },
    es: { meta: { title: 'Empieza Desde Cero. Gana. — Marcus Vance', desc: 'Tu hoja de ruta completa de principiante a operador.' }, badge: 'PRINCIPIANTE', eyebrow: 'EMPIEZA DESDE CERO', h1: ['EMPIEZA DESDE', 'CERO.', 'GANA.'], h1em: 2, sub: 'Sin experiencia. Sin red. Sin idea por dónde empezar. Exactamente para eso construimos esto.', ctaPrimary: 'Empezar Desde Cero →', painTitle: 'Empezar parece imposible. No lo es.', painPoints: ['Sobrecarga de información. 100 gurus. 1000 opiniones. Cero claridad.', 'Miedo de empezar algo que no sabes cómo terminar.', 'Todos a tu alrededor parecen saber qué hacer. Tú no.'], solutionTitle: 'El comienzo es el paso más importante.', solutionSub: 'Marcus Vance te inicia desde cero — con la secuencia exacta, frameworks correctos y guía de IA.', finalH1: 'Tu viaje empieza aquí. Descarga ahora.', finalSub: 'Cero experiencia requerida. Solo la decisión.' },
    de: { meta: { title: 'Von Null Anfangen. Gewinnen. — Marcus Vance', desc: 'Deine vollständige Roadmap vom Anfänger zum Operator.' }, badge: 'ANFÄNGER', eyebrow: 'VON NULL ANFANGEN', h1: ['VON NULL', 'ANFANGEN.', 'GEWINNEN.'], h1em: 2, sub: 'Keine Erfahrung. Kein Netzwerk. Keine Ahnung, wo du anfangen sollst. Genau dafür haben wir das gebaut.', ctaPrimary: 'Von Null Starten →', painTitle: 'Anzufangen scheint unmöglich. Ist es nicht.', painPoints: ['Informationsüberflutung. 100 Gurus. 1000 Meinungen. Null Klarheit.', 'Angst, etwas anzufangen, das du nicht zu Ende bringen kannst.', 'Alle um dich herum scheinen zu wissen, was zu tun ist. Du nicht.'], solutionTitle: 'Der Anfang ist der wichtigste Schritt.', solutionSub: 'Marcus Vance beginnt mit dir bei null — mit der exakten Sequenz und KI-Führung.', finalH1: 'Deine Reise beginnt hier. Jetzt herunterladen.', finalSub: 'Null Erfahrung erforderlich. Nur die Entscheidung.' },
    pt: { meta: { title: 'Comece do Zero. Ganhe. — Marcus Vance', desc: 'Seu roteiro completo de iniciante a operador.' }, badge: 'INICIANTE', eyebrow: 'COMECE DO ZERO', h1: ['COMECE DO', 'ZERO.', 'GANHE.'], h1em: 2, sub: 'Sem experiência. Sem rede. Sem ideia por onde começar. Exatamente para isso construímos isto.', ctaPrimary: 'Começar do Zero →', painTitle: 'Começar parece impossível. Não é.', painPoints: ['Sobrecarga de informação. 100 gurus. 1000 opiniões. Zero clareza.', 'Medo de começar algo que não sabe como terminar.', 'Todos ao seu redor parecem saber o que fazer. Você não.'], solutionTitle: 'O começo é o passo mais importante.', solutionSub: 'Marcus Vance começa você no zero — com a sequência exata e orientação de IA.', finalH1: 'Sua jornada começa aqui. Baixe agora.', finalSub: 'Zero experiência necessária. Apenas a decisão.' },
    ar: { meta: { title: 'ابدأ من الصفر. انتصر. — ماركوس فانس', desc: 'خارطة طريقك الكاملة من مبتدئ إلى مشغّل.' }, badge: 'مبتدئ', eyebrow: 'ابدأ من الصفر', h1: ['ابدأ من', 'الصفر.', 'انتصر.'], h1em: 2, sub: 'لا خبرة. لا شبكة. لا فكرة من أين تبدأ. تماماً لهذا بنينا هذا.', ctaPrimary: 'ابدأ من الصفر →', painTitle: 'البداية تبدو مستحيلة. إنها ليست كذلك.', painPoints: ['حمل زائد من المعلومات. ١٠٠ خبير. ١٠٠٠ رأي. صفر وضوح.', 'الخوف من بدء شيء لا تعرف كيف تنهيه.', 'كل من حولك يبدو أنه يعرف ماذا يفعل. أنت لا تعرف.'], solutionTitle: 'البداية هي الخطوة الأهم.', solutionSub: 'ماركوس فانس يبدأ معك من الصفر — مع التسلسل الدقيق وإرشاد الذكاء الاصطناعي.', finalH1: 'رحلتك تبدأ هنا. حمّل الآن.', finalSub: 'لا خبرة مطلوبة. فقط القرار.' },
    zh: { meta: { title: '从零开始。赢。 — Marcus Vance', desc: '你从初学者到运营者的完整路线图。' }, badge: '初学者', eyebrow: '从零开始', h1: ['从零', '开始。', '赢。'], h1em: 2, sub: '没有经验。没有人脉。不知道从哪里开始。这正是我们构建这个的原因。', ctaPrimary: '从零开始 →', painTitle: '开始看起来很难。其实不是。', painPoints: ['信息过载。100个导师。1000个观点。零清晰度。', '害怕开始一件不知道如何完成的事。', '你周围的每个人似乎都知道该做什么。你不知道。'], solutionTitle: '开始是最重要的一步。', solutionSub: 'Marcus Vance从零开始带领你——用精确的顺序、正确的框架和AI指导，从完全初学者变成自信的运营者。', finalH1: '你的旅程从这里开始。立即下载。', finalSub: '零经验要求。只需下定决心。' },
    ru: { meta: { title: 'Начни с Нуля. Победи. — Marcus Vance', desc: 'Полная дорожная карта от новичка до оператора.' }, badge: 'НОВИЧОК', eyebrow: 'НАЧНИ С НУЛЯ', h1: ['НАЧНИ С', 'НУЛЯ.', 'ПОБЕДИ.'], h1em: 2, sub: 'Нет опыта. Нет сети. Не знаешь, с чего начать. Именно для этого мы это создали.', ctaPrimary: 'Начать с Нуля →', painTitle: 'Начинать кажется невозможным. Это не так.', painPoints: ['Перегрузка информацией. 100 гуру. 1000 мнений. Ноль ясности.', 'Страх начать то, что не знаешь как закончить.', 'Все вокруг кажутся знающими, что делать. Ты — нет.'], solutionTitle: 'Начало — самый важный шаг.', solutionSub: 'Marcus Vance начинает тебя с нуля — с точной последовательностью и ИИ-руководством.', finalH1: 'Твой путь начинается здесь. Скачай сейчас.', finalSub: 'Ноль опыта требуется. Только решение.' },
  },

  africa: {
    en: { meta: { title: 'Africa Rises. Are You Ready? — Marcus Vance', desc: 'The same access. The same knowledge. The same tools. Built for the African hustle.' }, badge: 'AFRICA', eyebrow: 'BUILT FOR THE AFRICAN HUSTLE', h1: ['AFRICA', 'RISES.', 'ARE YOU READY?'], h1em: 1, sub: 'The same courses, tools, and AI that top operators worldwide use — now in your hands. No more information gap. No more resource gap. Just execution.', ctaPrimary: 'Rise Now →', painTitle: 'The talent is there. The access wasn\'t.', painPoints: ['Paying for European courses that cost 3 months of salary.', 'No local mentors teaching what actually works in African markets.', 'The gap between your potential and your resources is the only obstacle.'], solutionTitle: 'The gap just closed.', solutionSub: 'Marcus Vance gives you the same system, the same AI, and the same knowledge — offline-ready and built for high-growth markets.', finalH1: 'Africa rises. You lead it. Download now.', finalSub: 'The tools. The knowledge. The network. Free.' },
    fr: { meta: { title: 'L\'Afrique Se Lève. Et Toi ? — Marcus Vance', desc: 'Le même accès. La même connaissance. Les mêmes outils. Fait pour l\'Afrique.' }, badge: 'AFRIQUE', eyebrow: 'FAIT POUR L\'AMBITION AFRICAINE', h1: ['L\'AFRIQUE', 'SE LÈVE.', 'ET TOI ?'], h1em: 1, sub: 'Les mêmes cours, outils et IA que les meilleurs opérateurs mondiaux utilisent — maintenant entre tes mains. Plus de fossé informationnel. Plus de fossé de ressources.', ctaPrimary: 'Se Lever Maintenant →', painTitle: 'Le talent est là. L\'accès manquait.', painPoints: ['Payer des formations européennes qui coûtent 3 mois de salaire.', 'Aucun mentor local qui enseigne ce qui marche vraiment en Afrique.', 'L\'écart entre ton potentiel et tes ressources est le seul obstacle.'], solutionTitle: 'Le fossé vient de se refermer.', solutionSub: 'Marcus Vance te donne le même système, la même IA, la même connaissance — disponible hors ligne et fait pour les marchés à forte croissance.', finalH1: 'L\'Afrique se lève. Tu la mènes. Télécharge maintenant.', finalSub: 'Les outils. La connaissance. Le réseau. Gratuit.' },
    es: { meta: { title: 'África Se Levanta. ¿Estás Listo? — Marcus Vance', desc: 'El mismo acceso. El mismo conocimiento.' }, badge: 'ÁFRICA', eyebrow: 'HECHO PARA LA AMBICIÓN AFRICANA', h1: ['ÁFRICA', 'SE LEVANTA.', '¿ESTÁS LISTO?'], h1em: 1, sub: 'Los mismos cursos, herramientas e IA que usan los mejores operadores mundiales — ahora en tus manos.', ctaPrimary: 'Levantarse Ahora →', painTitle: 'El talento está. El acceso faltaba.', painPoints: ['Pagar cursos europeos que cuestan 3 meses de salario.', 'Sin mentores locales que enseñen lo que funciona en mercados africanos.', 'La brecha entre tu potencial y tus recursos es el único obstáculo.'], solutionTitle: 'La brecha acaba de cerrarse.', solutionSub: 'Marcus Vance te da el mismo sistema, la misma IA y el mismo conocimiento — disponible sin conexión y hecho para mercados de alto crecimiento.', finalH1: 'África se levanta. Tú la lideras. Descarga ahora.', finalSub: 'Las herramientas. El conocimiento. La red. Gratis.' },
    pt: { meta: { title: 'África Surge. Você Está Pronto? — Marcus Vance', desc: 'O mesmo acesso. O mesmo conhecimento.' }, badge: 'ÁFRICA', eyebrow: 'FEITO PARA A AMBIÇÃO AFRICANA', h1: ['ÁFRICA', 'SURGE.', 'VOCÊ ESTÁ PRONTO?'], h1em: 1, sub: 'Os mesmos cursos, ferramentas e IA que os melhores operadores mundiais usam — agora nas suas mãos.', ctaPrimary: 'Surgir Agora →', painTitle: 'O talento está lá. O acesso faltava.', painPoints: ['Pagar por cursos europeus que custam 3 meses de salário.', 'Sem mentores locais ensinando o que funciona nos mercados africanos.', 'A lacuna entre seu potencial e seus recursos é o único obstáculo.'], solutionTitle: 'A lacuna acabou de fechar.', solutionSub: 'Marcus Vance te dá o mesmo sistema, a mesma IA e o mesmo conhecimento — disponível offline.', finalH1: 'África surge. Você a lidera. Baixe agora.', finalSub: 'As ferramentas. O conhecimento. A rede. Grátis.' },
    ar: { meta: { title: 'أفريقيا تنهض. هل أنت مستعد؟ — ماركوس فانس', desc: 'نفس الوصول. نفس المعرفة. نفس الأدوات.' }, badge: 'أفريقيا', eyebrow: 'مصنوع للطموح الأفريقي', h1: ['أفريقيا', 'تنهض.', 'هل أنت مستعد؟'], h1em: 1, sub: 'نفس الدورات والأدوات والذكاء الاصطناعي الذي يستخدمه كبار المشغلين في العالم — الآن بين يديك.', ctaPrimary: 'انهض الآن →', painTitle: 'الموهبة موجودة. الوصول كان ناقصاً.', painPoints: ['دفع ثمن دورات أوروبية تكلف ٣ أشهر من الراتب.', 'لا موجّهون محليون يعلّمون ما يعمل فعلاً في الأسواق الأفريقية.', 'الفجوة بين إمكاناتك ومواردك هي العقبة الوحيدة.'], solutionTitle: 'الفجوة أُغلقت للتو.', solutionSub: 'ماركوس فانس يمنحك نفس النظام والذكاء الاصطناعي والمعرفة — متاح دون اتصال ومبني لأسواق النمو المرتفع.', finalH1: 'أفريقيا تنهض. أنت تقودها. حمّل الآن.', finalSub: 'الأدوات. المعرفة. الشبكة. مجاناً.' },
    zh: { meta: { title: '非洲崛起。你准备好了吗？ — Marcus Vance', desc: '同样的访问权。同样的知识。同样的工具。' }, badge: '非洲', eyebrow: '为非洲雄心而建', h1: ['非洲', '崛起。', '你准备好了吗？'], h1em: 1, sub: '全球顶级运营者使用的相同课程、工具和AI——现在掌握在你手中。', ctaPrimary: '立即崛起 →', painTitle: '才华在那里。访问权不在。', painPoints: ['为欧洲课程付费，那相当于3个月的工资。', '没有本地导师教授在非洲市场真正有效的内容。', '你的潜力和你的资源之间的差距是唯一的障碍。'], solutionTitle: '差距刚刚关闭。', solutionSub: 'Marcus Vance给你相同的系统、相同的AI和相同的知识——离线可用，为高增长市场构建。', finalH1: '非洲崛起。你来领导。立即下载。', finalSub: '工具、知识、网络——全部免费。' },
    ru: { meta: { title: 'Африка Поднимается. Ты Готов? — Marcus Vance', desc: 'Тот же доступ. Те же знания. Те же инструменты.' }, badge: 'АФРИКА', eyebrow: 'ДЛЯ АФРИКАНСКИХ АМБИЦИЙ', h1: ['АФРИКА', 'ПОДНИМАЕТСЯ.', 'ТЫ ГОТОВ?'], h1em: 1, sub: 'Те же курсы, инструменты и ИИ, которые используют лучшие операторы мира — теперь в твоих руках.', ctaPrimary: 'Подняться Сейчас →', painTitle: 'Талант есть. Доступа не было.', painPoints: ['Платить за европейские курсы, стоящие 3 месяца зарплаты.', 'Нет местных менторов, учащих тому, что реально работает на африканских рынках.', 'Разрыв между твоим потенциалом и ресурсами — единственное препятствие.'], solutionTitle: 'Разрыв только что закрылся.', solutionSub: 'Marcus Vance даёт тебе ту же систему, тот же ИИ и те же знания — доступно офлайн для рынков с высоким ростом.', finalH1: 'Африка поднимается. Ты ведёшь. Скачай сейчас.', finalSub: 'Инструменты. Знания. Сеть. Бесплатно.' },
  },
}

export function getVariantContent(variant: LpVariant, locale: string): LpContent {
  const v = CONTENT[variant]
  const localeContent = v[locale as keyof typeof v] as LpContent | undefined
  return localeContent || v.en
}

export const APK_URL = 'https://github.com/marvinemmy/marcus-vance-network/releases/latest/download/marcus-vance-latest.apk'

export const TESTIMONIALS = [
  { name: 'Sarah K.', badge: '+$11k/mo', role: 'Digital Marketer', quote: 'The funnel frameworks alone tripled my conversion rate in 30 days.' },
  { name: 'Amadou D.', badge: '×90 audience', role: 'Content Creator', quote: 'I went from 200 to 18,000 followers using the creator system.' },
  { name: 'Mei L.', badge: '+€8k/mo', role: 'Entrepreneur', quote: 'Launched my first online business 6 weeks after downloading the app.' },
  { name: 'Marcus R.', badge: '4.9★', role: 'Marketing Lead', quote: 'The AI coaching is unlike anything I\'ve used. It actually knows my context.' },
  { name: 'Fatou B.', badge: '+5k users', role: 'SaaS Founder', quote: 'The marketing course sequence is exactly what I needed to scale my product.' },
  { name: 'Ivan P.', badge: '×3 revenue', role: 'Freelancer', quote: 'Went from €1,500 to €4,800/month in 4 months. The system works.' },
]
