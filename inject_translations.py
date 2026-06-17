"""
inject_translations.py — Injecte les 47 clés manquantes directement
dans les 17 fichiers messages/*.json (pas de call API nécessaire).
"""
import json
import sys
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

MESSAGES_DIR = Path(__file__).parent / "messages"

# ---------------------------------------------------------------------------
# Translations de référence par langue
# ---------------------------------------------------------------------------
TRANSLATIONS = {
    "ar": {
        "meta": {"siteTitle": "ماركوس فانس — اكتسب مهارات تولّد دخلاً", "siteDesc": "أكثر من 12,400 رائد أعمال متدرب. 75 دورة متميزة في التسويق الرقمي والأنظمة والأعمال."},
        "results": {
            "heroLabel": "النتائج — شهادات الطلاب",
            "heroTitle": "حياة",
            "heroTitleSuffix": "تغيّرت.",
            "heroSub": "نتائج قابلة للقياس. رواد أعمال ينجحون. ليس تسويقاً — إنها الحقيقة.",
            "statStudents": "الطلاب النشطون",
            "statSatisfaction": "نسبة الرضا",
            "statRating": "متوسط التقييم",
            "statResults": "نتائج في أقل من 90 يوماً",
            "filterAll": "الكل",
            "filterMarketing": "التسويق",
            "filterFunnels": "القنوات",
            "filterBusiness": "الأعمال",
            "filterContent": "المحتوى",
            "filterMindset": "العقلية",
            "yourStory": "قصة نجاحك تبدأ هنا.",
            "yourStorySub": "انضم إلى أكثر من 12,400 رائد أعمال اختاروا البناء.",
            "ctaPrimary": "احصل على الوصول →",
            "ctaSecondary": "عرض الأسعار"
        },
        "about": {
            "heroLabel": "عن — ماركوس فانس",
            "heroTitle": "المنهجية",
            "heroTitleEm": "الفريدة.",
            "heroSub": "إطار مبني على 15 عاماً من التسويق الرقمي، مختبر مع أكثر من 12,400 رائد أعمال.",
            "missionLabel": "الرسالة",
            "missionTitle": "المعرفة التي تولّد الدخل.",
            "missionBody": "معظم التعليم التجاري يعلّم النظرية. نحن نعلّم الأنظمة — أطر مجربة تولّد إيرادات حقيقية قابلة للقياس. كل دورة مبنية على خبرة ميدانية، لا بحث أكاديمي."
        },
        "podcast": {
            "heroLabel": "البودكاست — ماركوس فانس",
            "heroTitle": "الذكاء",
            "heroTitleEm": "التجاري.",
            "heroSub": "حلقات حصرية حول الاستراتيجية والذكاء وشبكة ماركوس فانس — متاحة في التطبيق.",
            "listenOn": "استمع على",
            "latestEpisode": "آخر حلقة",
            "allEpisodes": "كل الحلقات →",
            "minutes": "د",
            "episode": "حلقة",
            "save": "حفظ",
            "saved": "محفوظ",
            "noEpisodes": "لا توجد حلقات بعد — تفقّد قريباً."
        },
        "faq": {"cat1": "الدورات والوصول", "cat2": "الدفع والأسعار", "cat3": "الضمانات", "cat4": "النتائج"},
        "contact": {
            "info1Title": "الخدمة الذاتية أولاً",
            "info1Desc": "معظم المشكلات — المبالغ المستردة، الفوترة، الوصول — تُحل في أقل من 60 ثانية. بدون انتظار.",
            "info2Title": "استجابة الذكاء الاصطناعي",
            "info2Desc": "إذا فتحت تذكرة، فإن Marcus AI يراجعها في غضون دقائق ويقدم إجابة شخصية.",
            "info3Title": "متابعة بشرية",
            "info3Desc": "يراجع وكيل بشري كل تذكرة مفتوحة. المشكلات المعقدة تُصعَّد خلال 24 ساعة."
        },
        "footer": {"tagline": "دورات. بودكاست. ذكاء موزع. تطبيق واحد."}
    },
    "hi": {
        "meta": {"siteTitle": "Marcus Vance — आय उत्पन्न करने वाली स्किल्स सीखें", "siteDesc": "12,400+ उद्यमी प्रशिक्षित। डिजिटल मार्केटिंग, फनल, ऑनलाइन बिज़नेस में 75 प्रीमियम कोर्स।"},
        "results": {
            "heroLabel": "परिणाम — छात्र प्रशंसापत्र",
            "heroTitle": "जीवन",
            "heroTitleSuffix": "बदले।",
            "heroSub": "मापने योग्य परिणाम। सफल उद्यमी। मार्केटिंग नहीं — वास्तविकता।",
            "statStudents": "सक्रिय छात्र",
            "statSatisfaction": "संतुष्टि",
            "statRating": "औसत रेटिंग",
            "statResults": "90 दिनों में परिणाम",
            "filterAll": "सभी",
            "filterMarketing": "मार्केटिंग",
            "filterFunnels": "फनल",
            "filterBusiness": "व्यवसाय",
            "filterContent": "सामग्री",
            "filterMindset": "मानसिकता",
            "yourStory": "आपकी सफलता की कहानी यहाँ शुरू होती है।",
            "yourStorySub": "12,400+ उद्यमियों से जुड़ें जिन्होंने निर्माण करना चुना।",
            "ctaPrimary": "एक्सेस पाएं →",
            "ctaSecondary": "मूल्य देखें"
        },
        "about": {
            "heroLabel": "के बारे में — MARCUS VANCE",
            "heroTitle": "यह",
            "heroTitleEm": "पद्धति।",
            "heroSub": "15 साल के डिजिटल मार्केटिंग अनुभव पर बना ढांचा, 12,400+ उद्यमियों पर परीक्षित।",
            "missionLabel": "मिशन",
            "missionTitle": "आय उत्पन्न करने वाला ज्ञान।",
            "missionBody": "अधिकांश व्यावसायिक शिक्षा सिद्धांत सिखाती है। हम सिस्टम सिखाते हैं — परीक्षित ढांचे जो वास्तविक, मापने योग्य राजस्व उत्पन्न करते हैं।"
        },
        "podcast": {
            "heroLabel": "पॉडकास्ट — MARCUS VANCE",
            "heroTitle": "व्यावसायिक",
            "heroTitleEm": "बुद्धिमत्ता।",
            "heroSub": "रणनीति और Marcus Vance नेटवर्क पर विशेष एपिसोड — ऐप में उपलब्ध।",
            "listenOn": "सुनें",
            "latestEpisode": "नवीनतम एपिसोड",
            "allEpisodes": "सभी एपिसोड →",
            "minutes": "मिनट",
            "episode": "एपि.",
            "save": "सहेजें",
            "saved": "सहेजा गया",
            "noEpisodes": "अभी कोई एपिसोड नहीं — जल्द वापस देखें।"
        },
        "faq": {"cat1": "कोर्स और एक्सेस", "cat2": "भुगतान और मूल्य", "cat3": "गारंटी", "cat4": "परिणाम"},
        "contact": {
            "info1Title": "स्व-सेवा पहले",
            "info1Desc": "अधिकांश समस्याएं — रिफंड, बिलिंग, एक्सेस — 60 सेकंड में हल। कोई प्रतीक्षा नहीं।",
            "info2Title": "AI प्रतिक्रिया",
            "info2Desc": "टिकट खोलने पर Marcus AI मिनटों में समीक्षा करता है और व्यक्तिगत उत्तर देता है।",
            "info3Title": "मानव अनुवर्ती",
            "info3Desc": "एक मानव एजेंट प्रत्येक टिकट की समीक्षा करता है। जटिल समस्याएं 24 घंटों में बढ़ाई जाती हैं।"
        },
        "footer": {"tagline": "कोर्स। पॉडकास्ट। वितरित बुद्धिमत्ता। एक ऐप।"}
    },
    "es": {
        "results": {
            "heroLabel": "RESULTADOS — TESTIMONIOS",
            "heroTitle": "vidas",
            "heroTitleSuffix": "transformadas.",
            "heroSub": "Resultados medibles. Emprendedores que triunfan. No es marketing — es realidad.",
            "statStudents": "Estudiantes activos",
            "statSatisfaction": "Satisfacción",
            "statRating": "Valoración media",
            "statResults": "Resultados en <90 días",
            "filterAll": "Todos",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnels",
            "filterBusiness": "Negocio",
            "filterContent": "Contenido",
            "filterMindset": "Mentalidad",
            "yourStory": "Tu historia de éxito comienza aquí.",
            "yourStorySub": "Únete a más de 12,400 emprendedores que eligieron construir.",
            "ctaPrimary": "Obtener acceso →",
            "ctaSecondary": "Ver precios"
        },
        "about": {
            "heroLabel": "ACERCA DE — MARCUS VANCE",
            "heroTitle": "El",
            "heroTitleEm": "Método.",
            "heroSub": "Un sistema construido sobre 15 años de marketing digital, probado con más de 12,400 emprendedores.",
            "missionLabel": "MISIÓN",
            "missionTitle": "El conocimiento que genera ingresos.",
            "missionBody": "La mayoría de la educación empresarial enseña teoría. Nosotros enseñamos sistemas — marcos probados que generan ingresos reales y medibles. Cada curso está construido desde la experiencia de campo, no desde la investigación académica."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Inteligencia",
            "heroTitleEm": "de negocios.",
            "heroSub": "Episodios exclusivos sobre estrategia, inteligencia y la red de Marcus Vance — disponibles en la app.",
            "listenOn": "ESCUCHAR EN",
            "latestEpisode": "Último episodio",
            "allEpisodes": "Todos los episodios →",
            "minutes": "min",
            "episode": "EP.",
            "save": "Guardar",
            "saved": "Guardado",
            "noEpisodes": "Aún no hay episodios — vuelve pronto."
        },
        "faq": {"cat1": "Cursos y Acceso", "cat2": "Pago y Precios", "cat3": "Garantías", "cat4": "Resultados"},
        "contact": {
            "info1Title": "Autoservicio primero",
            "info1Desc": "La mayoría de los problemas — reembolsos, facturación, acceso — se resuelven en menos de 60 segundos con la base de conocimientos. Sin espera.",
            "info2Title": "Respuesta con IA",
            "info2Desc": "Si abres un ticket, Marcus AI lo revisa en minutos y proporciona una respuesta personalizada.",
            "info3Title": "Seguimiento humano",
            "info3Desc": "Un agente humano revisa cada ticket abierto. Los problemas complejos se escalan en 24h."
        }
    },
    "pt": {
        "results": {
            "heroLabel": "RESULTADOS — DEPOIMENTOS",
            "heroTitle": "vidas",
            "heroTitleSuffix": "transformadas.",
            "heroSub": "Resultados mensuráveis. Empreendedores que têm sucesso. Não é marketing — é realidade.",
            "statStudents": "Alunos ativos",
            "statSatisfaction": "Satisfação",
            "statRating": "Avaliação média",
            "statResults": "Resultados em <90 dias",
            "filterAll": "Todos",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funis",
            "filterBusiness": "Negócios",
            "filterContent": "Conteúdo",
            "filterMindset": "Mentalidade",
            "yourStory": "A sua história de sucesso começa aqui.",
            "yourStorySub": "Junte-se a mais de 12.400 empreendedores que escolheram construir.",
            "ctaPrimary": "Obter acesso →",
            "ctaSecondary": "Ver preços"
        },
        "about": {
            "heroLabel": "SOBRE — MARCUS VANCE",
            "heroTitle": "O",
            "heroTitleEm": "Método.",
            "heroSub": "Um sistema construído em 15 anos de marketing digital, testado com mais de 12.400 empreendedores.",
            "missionLabel": "MISSÃO",
            "missionTitle": "Conhecimento que gera renda.",
            "missionBody": "A maioria dos cursos de negócios ensina teoria. Nós ensinamos sistemas — frameworks testados que geram receita real e mensurável. Cada curso é construído a partir da experiência de campo, não de pesquisa académica."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Inteligência",
            "heroTitleEm": "de negócios.",
            "heroSub": "Episódios exclusivos sobre estratégia, inteligência e a rede Marcus Vance — disponíveis na app.",
            "listenOn": "OUÇA EM",
            "latestEpisode": "Último episódio",
            "allEpisodes": "Todos os episódios →",
            "minutes": "min",
            "episode": "EP.",
            "save": "Guardar",
            "saved": "Guardado",
            "noEpisodes": "Ainda sem episódios — volte em breve."
        },
        "faq": {"cat1": "Cursos e Acesso", "cat2": "Pagamento e Preços", "cat3": "Garantias", "cat4": "Resultados"},
        "contact": {
            "info1Title": "Autoatendimento primeiro",
            "info1Desc": "A maioria dos problemas — reembolsos, faturamento, acesso — resolve-se em menos de 60 segundos com a base de conhecimento. Sem espera.",
            "info2Title": "Resposta por IA",
            "info2Desc": "Se abrir um ticket, o Marcus AI revisa em minutos e fornece uma resposta personalizada.",
            "info3Title": "Acompanhamento humano",
            "info3Desc": "Um agente humano revisa cada ticket aberto. Problemas complexos são escalados em 24h."
        }
    },
    "de": {
        "results": {
            "heroLabel": "ERGEBNISSE — TESTIMONIALS",
            "heroTitle": "Leben",
            "heroTitleSuffix": "verändert.",
            "heroSub": "Messbare Ergebnisse. Unternehmer, die erfolgreich sind. Kein Marketing — Realität.",
            "statStudents": "Aktive Studenten",
            "statSatisfaction": "Zufriedenheit",
            "statRating": "Ø Bewertung",
            "statResults": "Ergebnisse in <90 Tagen",
            "filterAll": "Alle",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnels",
            "filterBusiness": "Business",
            "filterContent": "Content",
            "filterMindset": "Mindset",
            "yourStory": "Deine Erfolgsgeschichte beginnt hier.",
            "yourStorySub": "Schließ dich 12.400+ Unternehmern an, die gebaut haben.",
            "ctaPrimary": "Zugang erhalten →",
            "ctaSecondary": "Preise ansehen"
        },
        "about": {
            "heroLabel": "ÜBER — MARCUS VANCE",
            "heroTitle": "Die",
            "heroTitleEm": "Methode.",
            "heroSub": "Ein System, das auf 15 Jahren digitalen Marketings basiert, getestet mit 12.400+ Unternehmern.",
            "missionLabel": "MISSION",
            "missionTitle": "Wissen, das Einnahmen generiert.",
            "missionBody": "Die meiste Business-Ausbildung lehrt Theorie. Wir lehren Systeme — bewährte Frameworks, die echte, messbare Einnahmen generieren. Jeder Kurs basiert auf Felderfahrung, nicht auf akademischer Forschung."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Business-",
            "heroTitleEm": "Intelligenz.",
            "heroSub": "Exklusive Folgen über Strategie, Intelligenz und das Marcus Vance-Netzwerk — in der App verfügbar.",
            "listenOn": "ANHÖREN AUF",
            "latestEpisode": "Neueste Folge",
            "allEpisodes": "Alle Folgen →",
            "minutes": "Min",
            "episode": "EP.",
            "save": "Speichern",
            "saved": "Gespeichert",
            "noEpisodes": "Noch keine Folgen — schau bald wieder rein."
        },
        "faq": {"cat1": "Kurse & Zugang", "cat2": "Zahlung & Preise", "cat3": "Garantien", "cat4": "Ergebnisse"},
        "contact": {
            "info1Title": "Selbsthilfe zuerst",
            "info1Desc": "Die meisten Probleme — Rückerstattungen, Abrechnung, Zugang — lösen sich in unter 60 Sekunden mit der Wissensdatenbank. Keine Wartezeit.",
            "info2Title": "KI-Antwort",
            "info2Desc": "Wenn du ein Ticket öffnest, prüft Marcus AI es innerhalb von Minuten und gibt eine personalisierte Antwort.",
            "info3Title": "Menschliche Nachverfolgung",
            "info3Desc": "Ein menschlicher Agent prüft jedes offene Ticket. Komplexe Probleme werden innerhalb von 24h eskaliert."
        }
    },
    "ja": {
        "results": {
            "heroLabel": "実績 — 受講生の声",
            "heroTitle": "人生を",
            "heroTitleSuffix": "変えた。",
            "heroSub": "測定可能な成果。成功する起業家。マーケティングではなく——現実。",
            "statStudents": "アクティブ受講生",
            "statSatisfaction": "満足度",
            "statRating": "平均評価",
            "statResults": "90日以内に成果",
            "filterAll": "すべて",
            "filterMarketing": "マーケティング",
            "filterFunnels": "ファネル",
            "filterBusiness": "ビジネス",
            "filterContent": "コンテンツ",
            "filterMindset": "マインドセット",
            "yourStory": "あなたの成功ストーリーはここから始まる。",
            "yourStorySub": "12,400+人の構築を選んだ起業家に加わろう。",
            "ctaPrimary": "アクセスを取得 →",
            "ctaSecondary": "料金を見る"
        },
        "about": {
            "heroLabel": "について — MARCUS VANCE",
            "heroTitle": "この",
            "heroTitleEm": "メソッド。",
            "heroSub": "15年のデジタルマーケティング経験に基づき、12,400+人の起業家でテストされたフレームワーク。",
            "missionLabel": "ミッション",
            "missionTitle": "収入を生み出す知識。",
            "missionBody": "ほとんどのビジネス教育は理論を教える。私たちはシステムを教える——実際の収益を生み出す、実証済みのフレームワーク。すべてのコースは現場経験から構築されている。"
        },
        "podcast": {
            "heroLabel": "ポッドキャスト — MARCUS VANCE",
            "heroTitle": "ビジネス",
            "heroTitleEm": "インテリジェンス。",
            "heroSub": "戦略とMarcus Vanceネットワークに関する独占エピソード——アプリで視聴可能。",
            "listenOn": "で聴く",
            "latestEpisode": "最新エピソード",
            "allEpisodes": "全エピソード →",
            "minutes": "分",
            "episode": "EP.",
            "save": "保存",
            "saved": "保存済み",
            "noEpisodes": "まだエピソードはありません——またご確認ください。"
        },
        "faq": {"cat1": "コースとアクセス", "cat2": "支払いと料金", "cat3": "保証", "cat4": "実績"},
        "contact": {
            "info1Title": "セルフサービス優先",
            "info1Desc": "ほとんどの問題——返金、請求、アクセス——はナレッジベースで60秒以内に解決。待ち時間なし。",
            "info2Title": "AI対応",
            "info2Desc": "チケットを開くと、Marcus AIが数分以内に確認し、個別の回答を提供します。",
            "info3Title": "人間によるフォローアップ",
            "info3Desc": "すべてのオープンチケットを人間のエージェントが確認します。複雑な問題は24時間以内にエスカレーションされます。"
        },
        "footer": {"tagline": "コース。ポッドキャスト。分散型インテリジェンス。一つのアプリ。"}
    },
    "ko": {
        "results": {
            "heroLabel": "성과 — 수강생 후기",
            "heroTitle": "삶을",
            "heroTitleSuffix": "바꿨습니다.",
            "heroSub": "측정 가능한 성과. 성공하는 기업가. 마케팅이 아닌 — 현실.",
            "statStudents": "활성 수강생",
            "statSatisfaction": "만족도",
            "statRating": "평균 평점",
            "statResults": "90일 이내 성과",
            "filterAll": "전체",
            "filterMarketing": "마케팅",
            "filterFunnels": "퍼널",
            "filterBusiness": "비즈니스",
            "filterContent": "콘텐츠",
            "filterMindset": "마인드셋",
            "yourStory": "당신의 성공 스토리는 여기서 시작됩니다.",
            "yourStorySub": "구축을 선택한 12,400+명의 기업가와 함께하세요.",
            "ctaPrimary": "액세스 얻기 →",
            "ctaSecondary": "가격 보기"
        },
        "about": {
            "heroLabel": "소개 — MARCUS VANCE",
            "heroTitle": "이",
            "heroTitleEm": "메서드.",
            "heroSub": "15년의 디지털 마케팅을 기반으로 12,400+명의 기업가에게 검증된 프레임워크.",
            "missionLabel": "미션",
            "missionTitle": "수입을 창출하는 지식.",
            "missionBody": "대부분의 비즈니스 교육은 이론을 가르칩니다. 우리는 시스템을 가르칩니다 — 실질적이고 측정 가능한 수익을 창출하는 검증된 프레임워크."
        },
        "podcast": {
            "heroLabel": "팟캐스트 — MARCUS VANCE",
            "heroTitle": "비즈니스",
            "heroTitleEm": "인텔리전스.",
            "heroSub": "전략과 Marcus Vance 네트워크에 관한 독점 에피소드 — 앱에서 이용 가능.",
            "listenOn": "듣기",
            "latestEpisode": "최신 에피소드",
            "allEpisodes": "모든 에피소드 →",
            "minutes": "분",
            "episode": "EP.",
            "save": "저장",
            "saved": "저장됨",
            "noEpisodes": "아직 에피소드가 없습니다 — 곧 다시 확인하세요."
        },
        "faq": {"cat1": "코스 및 액세스", "cat2": "결제 및 가격", "cat3": "보증", "cat4": "성과"},
        "contact": {
            "info1Title": "셀프 서비스 우선",
            "info1Desc": "대부분의 문제 — 환불, 청구, 액세스 — 는 60초 이내에 해결됩니다. 대기 없음.",
            "info2Title": "AI 응답",
            "info2Desc": "티켓을 열면 Marcus AI가 몇 분 내에 검토하고 개인화된 답변을 제공합니다.",
            "info3Title": "인간 팔로업",
            "info3Desc": "모든 열린 티켓을 인간 상담원이 검토합니다. 복잡한 문제는 24시간 내에 에스컬레이션됩니다."
        }
    },
    "ru": {
        "results": {
            "heroLabel": "РЕЗУЛЬТАТЫ — ОТЗЫВЫ",
            "heroTitle": "жизни",
            "heroTitleSuffix": "изменились.",
            "heroSub": "Измеримые результаты. Предприниматели, которые добиваются успеха. Не маркетинг — реальность.",
            "statStudents": "Активных студентов",
            "statSatisfaction": "Удовлетворённость",
            "statRating": "Средний рейтинг",
            "statResults": "Результаты за <90 дней",
            "filterAll": "Все",
            "filterMarketing": "Маркетинг",
            "filterFunnels": "Воронки",
            "filterBusiness": "Бизнес",
            "filterContent": "Контент",
            "filterMindset": "Мышление",
            "yourStory": "Ваша история успеха начинается здесь.",
            "yourStorySub": "Присоединяйтесь к 12 400+ предпринимателям, выбравшим создавать.",
            "ctaPrimary": "Получить доступ →",
            "ctaSecondary": "Посмотреть цены"
        },
        "about": {
            "heroLabel": "О НАС — MARCUS VANCE",
            "heroTitle": "Эта",
            "heroTitleEm": "методология.",
            "heroSub": "Система, созданная на основе 15 лет цифрового маркетинга и протестированная на 12 400+ предпринимателях.",
            "missionLabel": "МИССИЯ",
            "missionTitle": "Знания, генерирующие доход.",
            "missionBody": "Большинство бизнес-образования учит теории. Мы учим системам — проверенным фреймворкам, создающим реальный, измеримый доход. Каждый курс основан на практическом опыте."
        },
        "podcast": {
            "heroLabel": "ПОДКАСТ — MARCUS VANCE",
            "heroTitle": "Бизнес-",
            "heroTitleEm": "интеллект.",
            "heroSub": "Эксклюзивные выпуски о стратегии, интеллекте и сети Marcus Vance — доступны в приложении.",
            "listenOn": "СЛУШАТЬ НА",
            "latestEpisode": "Последний выпуск",
            "allEpisodes": "Все выпуски →",
            "minutes": "мин",
            "episode": "ВЫП.",
            "save": "Сохранить",
            "saved": "Сохранено",
            "noEpisodes": "Выпусков пока нет — заходите позже."
        },
        "faq": {"cat1": "Курсы и Доступ", "cat2": "Оплата и Тарифы", "cat3": "Гарантии", "cat4": "Результаты"},
        "contact": {
            "info1Title": "Самообслуживание прежде всего",
            "info1Desc": "Большинство проблем — возвраты, счета, доступ — решаются за 60 секунд с помощью базы знаний. Без ожидания.",
            "info2Title": "Ответ ИИ",
            "info2Desc": "Открыв тикет, Marcus AI рассмотрит его за несколько минут и даст персонализированный ответ.",
            "info3Title": "Подключение человека",
            "info3Desc": "Каждый тикет проверяется живым агентом. Сложные проблемы эскалируются в течение 24ч."
        }
    },
    "it": {
        "results": {
            "heroLabel": "RISULTATI — TESTIMONIANZE",
            "heroTitle": "vite",
            "heroTitleSuffix": "trasformate.",
            "heroSub": "Risultati misurabili. Imprenditori che hanno successo. Non marketing — realtà.",
            "statStudents": "Studenti attivi",
            "statSatisfaction": "Soddisfazione",
            "statRating": "Valutazione media",
            "statResults": "Risultati in <90 giorni",
            "filterAll": "Tutti",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnel",
            "filterBusiness": "Business",
            "filterContent": "Contenuto",
            "filterMindset": "Mentalità",
            "yourStory": "La tua storia di successo inizia qui.",
            "yourStorySub": "Unisciti a 12.400+ imprenditori che hanno scelto di costruire.",
            "ctaPrimary": "Ottieni accesso →",
            "ctaSecondary": "Vedi prezzi"
        },
        "about": {
            "heroLabel": "ABOUT — MARCUS VANCE",
            "heroTitle": "Il",
            "heroTitleEm": "Metodo.",
            "heroSub": "Un sistema costruito su 15 anni di marketing digitale, testato con 12.400+ imprenditori.",
            "missionLabel": "MISSIONE",
            "missionTitle": "La conoscenza che genera reddito.",
            "missionBody": "La maggior parte della formazione imprenditoriale insegna teoria. Noi insegniamo sistemi — framework testati che generano ricavi reali e misurabili."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Intelligenza",
            "heroTitleEm": "di business.",
            "heroSub": "Episodi esclusivi su strategia, intelligenza e la rete Marcus Vance — disponibili nell'app.",
            "listenOn": "ASCOLTA SU",
            "latestEpisode": "Ultimo episodio",
            "allEpisodes": "Tutti gli episodi →",
            "minutes": "min",
            "episode": "EP.",
            "save": "Salva",
            "saved": "Salvato",
            "noEpisodes": "Nessun episodio ancora — ricontrolla presto."
        },
        "faq": {"cat1": "Corsi e Accesso", "cat2": "Pagamento e Prezzi", "cat3": "Garanzie", "cat4": "Risultati"},
        "contact": {
            "info1Title": "Prima il self-service",
            "info1Desc": "La maggior parte dei problemi — rimborsi, fatturazione, accesso — si risolve in meno di 60 secondi. Nessuna attesa.",
            "info2Title": "Risposta IA",
            "info2Desc": "Se apri un ticket, Marcus AI lo esamina in pochi minuti e fornisce una risposta personalizzata.",
            "info3Title": "Followup umano",
            "info3Desc": "Un agente umano esamina ogni ticket aperto. I problemi complessi vengono escalati entro 24h."
        }
    },
    "nl": {
        "results": {
            "heroLabel": "RESULTATEN — GETUIGENISSEN",
            "heroTitle": "levens",
            "heroTitleSuffix": "getransformeerd.",
            "heroSub": "Meetbare resultaten. Ondernemers die slagen. Geen marketing — werkelijkheid.",
            "statStudents": "Actieve studenten",
            "statSatisfaction": "Tevredenheid",
            "statRating": "Gem. beoordeling",
            "statResults": "Resultaten in <90 dagen",
            "filterAll": "Alle",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnels",
            "filterBusiness": "Zakelijk",
            "filterContent": "Content",
            "filterMindset": "Mindset",
            "yourStory": "Jouw succesverhaal begint hier.",
            "yourStorySub": "Sluit je aan bij 12.400+ ondernemers die kozen voor bouwen.",
            "ctaPrimary": "Toegang verkrijgen →",
            "ctaSecondary": "Prijzen bekijken"
        },
        "about": {
            "heroLabel": "OVER — MARCUS VANCE",
            "heroTitle": "De",
            "heroTitleEm": "Methode.",
            "heroSub": "Een systeem gebouwd op 15 jaar digitale marketing, getest op 12.400+ ondernemers.",
            "missionLabel": "MISSIE",
            "missionTitle": "Kennis die inkomen genereert.",
            "missionBody": "De meeste bedrijfseducatie leert theorie. Wij leren systemen — bewezen frameworks die echte, meetbare omzet genereren."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Business-",
            "heroTitleEm": "intelligentie.",
            "heroSub": "Exclusieve afleveringen over strategie, intelligentie en het Marcus Vance-netwerk — beschikbaar in de app.",
            "listenOn": "LUISTER OP",
            "latestEpisode": "Nieuwste aflevering",
            "allEpisodes": "Alle afleveringen →",
            "minutes": "min",
            "episode": "AFl.",
            "save": "Opslaan",
            "saved": "Opgeslagen",
            "noEpisodes": "Nog geen afleveringen — kom binnenkort terug."
        },
        "faq": {"cat1": "Cursussen en Toegang", "cat2": "Betaling en Prijzen", "cat3": "Garanties", "cat4": "Resultaten"},
        "contact": {
            "info1Title": "Zelfservice eerst",
            "info1Desc": "De meeste problemen — terugbetalingen, facturering, toegang — worden in minder dan 60 seconden opgelost. Geen wachttijd.",
            "info2Title": "AI-antwoord",
            "info2Desc": "Als je een ticket opent, bekijkt Marcus AI het binnen minuten en geeft een gepersonaliseerd antwoord.",
            "info3Title": "Menselijke opvolging",
            "info3Desc": "Een menselijke agent beoordeelt elk open ticket. Complexe problemen worden binnen 24u geëscaleerd."
        }
    },
    "pl": {
        "results": {
            "heroLabel": "WYNIKI — OPINIE",
            "heroTitle": "życia",
            "heroTitleSuffix": "zmienione.",
            "heroSub": "Mierzalne wyniki. Przedsiębiorcy, którzy odnoszą sukces. Nie marketing — rzeczywistość.",
            "statStudents": "Aktywnych studentów",
            "statSatisfaction": "Zadowolenie",
            "statRating": "Śr. ocena",
            "statResults": "Wyniki w <90 dni",
            "filterAll": "Wszystkie",
            "filterMarketing": "Marketing",
            "filterFunnels": "Lejki",
            "filterBusiness": "Biznes",
            "filterContent": "Treści",
            "filterMindset": "Mentalność",
            "yourStory": "Twoja historia sukcesu zaczyna się tutaj.",
            "yourStorySub": "Dołącz do ponad 12 400 przedsiębiorców, którzy wybrali budowanie.",
            "ctaPrimary": "Uzyskaj dostęp →",
            "ctaSecondary": "Zobacz ceny"
        },
        "about": {
            "heroLabel": "O NAS — MARCUS VANCE",
            "heroTitle": "Ta",
            "heroTitleEm": "metoda.",
            "heroSub": "System zbudowany na 15 latach marketingu cyfrowego, przetestowany na ponad 12 400 przedsiębiorców.",
            "missionLabel": "MISJA",
            "missionTitle": "Wiedza, która generuje dochód.",
            "missionBody": "Większość edukacji biznesowej uczy teorii. My uczymy systemów — sprawdzonych frameworków, które generują prawdziwe, mierzalne przychody."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Inteligencja",
            "heroTitleEm": "biznesowa.",
            "heroSub": "Ekskluzywne odcinki o strategii, inteligencji i sieci Marcus Vance — dostępne w aplikacji.",
            "listenOn": "SŁUCHAJ NA",
            "latestEpisode": "Najnowszy odcinek",
            "allEpisodes": "Wszystkie odcinki →",
            "minutes": "min",
            "episode": "ODC.",
            "save": "Zapisz",
            "saved": "Zapisano",
            "noEpisodes": "Brak odcinków — wróć wkrótce."
        },
        "faq": {"cat1": "Kursy i Dostęp", "cat2": "Płatność i Ceny", "cat3": "Gwarancje", "cat4": "Wyniki"},
        "contact": {
            "info1Title": "Najpierw samoobsługa",
            "info1Desc": "Większość problemów — zwroty, rozliczenia, dostęp — rozwiązuje się w mniej niż 60 sekund. Bez czekania.",
            "info2Title": "Odpowiedź AI",
            "info2Desc": "Po otwarciu zgłoszenia Marcus AI przegląda je w ciągu minut i udziela spersonalizowanej odpowiedzi.",
            "info3Title": "Ludzkie wsparcie",
            "info3Desc": "Każde otwarte zgłoszenie sprawdza ludzki agent. Złożone problemy są eskalowane w ciągu 24h."
        }
    },
    "tr": {
        "results": {
            "heroLabel": "SONUÇLAR — REFERANSLAR",
            "heroTitle": "hayatlar",
            "heroTitleSuffix": "dönüştü.",
            "heroSub": "Ölçülebilir sonuçlar. Başaran girişimciler. Pazarlama değil — gerçek.",
            "statStudents": "Aktif öğrenciler",
            "statSatisfaction": "Memnuniyet",
            "statRating": "Ort. puan",
            "statResults": "<90 günde sonuç",
            "filterAll": "Tümü",
            "filterMarketing": "Pazarlama",
            "filterFunnels": "Huniler",
            "filterBusiness": "İş",
            "filterContent": "İçerik",
            "filterMindset": "Zihniyet",
            "yourStory": "Başarı hikayen buradan başlıyor.",
            "yourStorySub": "İnşa etmeyi seçen 12.400+ girişimciye katıl.",
            "ctaPrimary": "Erişim Edin →",
            "ctaSecondary": "Fiyatları Gör"
        },
        "about": {
            "heroLabel": "HAKKINDA — MARCUS VANCE",
            "heroTitle": "Bu",
            "heroTitleEm": "Metot.",
            "heroSub": "15 yıllık dijital pazarlama üzerine kurulu, 12.400+ girişimcide test edilmiş çerçeve.",
            "missionLabel": "MİSYON",
            "missionTitle": "Gelir üreten bilgi.",
            "missionBody": "Çoğu iş eğitimi teori öğretir. Biz sistemler öğretiyoruz — gerçek, ölçülebilir gelir üreten kanıtlanmış çerçeveler."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "İş",
            "heroTitleEm": "Zekâsı.",
            "heroSub": "Strateji ve Marcus Vance ağı hakkında özel bölümler — uygulamada mevcut.",
            "listenOn": "DİNLE",
            "latestEpisode": "Son bölüm",
            "allEpisodes": "Tüm bölümler →",
            "minutes": "dk",
            "episode": "BÖL.",
            "save": "Kaydet",
            "saved": "Kaydedildi",
            "noEpisodes": "Henüz bölüm yok — yakında tekrar kontrol edin."
        },
        "faq": {"cat1": "Kurslar ve Erişim", "cat2": "Ödeme ve Fiyatlar", "cat3": "Garantiler", "cat4": "Sonuçlar"},
        "contact": {
            "info1Title": "Önce self-servis",
            "info1Desc": "Çoğu sorun — geri ödemeler, faturalama, erişim — bilgi tabanıyla 60 saniyede çözülür. Bekleme yok.",
            "info2Title": "AI yanıtı",
            "info2Desc": "Bir bilet açarsanız, Marcus AI dakikalar içinde inceler ve kişiselleştirilmiş yanıt verir.",
            "info3Title": "İnsan takibi",
            "info3Desc": "Her açık bileti bir insan temsilci inceler. Karmaşık sorunlar 24 saat içinde eskalasyon yapılır."
        }
    },
    "vi": {
        "results": {
            "heroLabel": "KẾT QUẢ — CHỨNG NHẬN",
            "heroTitle": "cuộc sống",
            "heroTitleSuffix": "thay đổi.",
            "heroSub": "Kết quả đo lường được. Doanh nhân thành công. Không phải marketing — là thực tế.",
            "statStudents": "Học viên tích cực",
            "statSatisfaction": "Sự hài lòng",
            "statRating": "Đánh giá TB",
            "statResults": "Kết quả trong <90 ngày",
            "filterAll": "Tất cả",
            "filterMarketing": "Marketing",
            "filterFunnels": "Phễu bán hàng",
            "filterBusiness": "Kinh doanh",
            "filterContent": "Nội dung",
            "filterMindset": "Tư duy",
            "yourStory": "Câu chuyện thành công của bạn bắt đầu từ đây.",
            "yourStorySub": "Tham gia cùng 12.400+ doanh nhân đã chọn xây dựng.",
            "ctaPrimary": "Nhận quyền truy cập →",
            "ctaSecondary": "Xem giá"
        },
        "about": {
            "heroLabel": "VỀ — MARCUS VANCE",
            "heroTitle": "Phương pháp",
            "heroTitleEm": "này.",
            "heroSub": "Hệ thống được xây dựng trên 15 năm marketing kỹ thuật số, được kiểm nghiệm với 12.400+ doanh nhân.",
            "missionLabel": "SỨ MỆNH",
            "missionTitle": "Kiến thức tạo ra thu nhập.",
            "missionBody": "Hầu hết giáo dục kinh doanh dạy lý thuyết. Chúng tôi dạy hệ thống — các framework đã được kiểm nghiệm tạo ra doanh thu thực sự, có thể đo lường được."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Trí tuệ",
            "heroTitleEm": "kinh doanh.",
            "heroSub": "Các tập độc quyền về chiến lược và mạng lưới Marcus Vance — có sẵn trong ứng dụng.",
            "listenOn": "NGHE TRÊN",
            "latestEpisode": "Tập mới nhất",
            "allEpisodes": "Tất cả tập →",
            "minutes": "phút",
            "episode": "TẬP",
            "save": "Lưu",
            "saved": "Đã lưu",
            "noEpisodes": "Chưa có tập nào — hãy quay lại sớm."
        },
        "faq": {"cat1": "Khóa học và Truy cập", "cat2": "Thanh toán và Giá", "cat3": "Bảo đảm", "cat4": "Kết quả"},
        "contact": {
            "info1Title": "Tự phục vụ trước",
            "info1Desc": "Hầu hết vấn đề — hoàn tiền, thanh toán, truy cập — giải quyết trong 60 giây. Không chờ đợi.",
            "info2Title": "Phản hồi AI",
            "info2Desc": "Nếu mở ticket, Marcus AI xem xét trong vài phút và cung cấp câu trả lời cá nhân hóa.",
            "info3Title": "Theo dõi từ người thật",
            "info3Desc": "Mỗi ticket được một nhân viên xem xét. Vấn đề phức tạp được leo thang trong 24h."
        }
    },
    "id": {
        "results": {
            "heroLabel": "HASIL — TESTIMONI",
            "heroTitle": "kehidupan",
            "heroTitleSuffix": "berubah.",
            "heroSub": "Hasil yang terukur. Wirausahawan yang berhasil. Bukan pemasaran — kenyataan.",
            "statStudents": "Siswa aktif",
            "statSatisfaction": "Kepuasan",
            "statRating": "Rating rata-rata",
            "statResults": "Hasil dalam <90 hari",
            "filterAll": "Semua",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnel",
            "filterBusiness": "Bisnis",
            "filterContent": "Konten",
            "filterMindset": "Mindset",
            "yourStory": "Kisah sukses Anda dimulai di sini.",
            "yourStorySub": "Bergabunglah dengan 12.400+ wirausahawan yang memilih untuk membangun.",
            "ctaPrimary": "Dapatkan akses →",
            "ctaSecondary": "Lihat harga"
        },
        "about": {
            "heroLabel": "TENTANG — MARCUS VANCE",
            "heroTitle": "Metode",
            "heroTitleEm": "ini.",
            "heroSub": "Sistem yang dibangun dari 15 tahun pemasaran digital, diuji pada 12.400+ wirausahawan.",
            "missionLabel": "MISI",
            "missionTitle": "Pengetahuan yang menghasilkan pendapatan.",
            "missionBody": "Sebagian besar pendidikan bisnis mengajarkan teori. Kami mengajarkan sistem — kerangka yang telah terbukti menghasilkan pendapatan nyata dan terukur."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Intelijen",
            "heroTitleEm": "bisnis.",
            "heroSub": "Episode eksklusif tentang strategi dan jaringan Marcus Vance — tersedia di aplikasi.",
            "listenOn": "DENGARKAN DI",
            "latestEpisode": "Episode terbaru",
            "allEpisodes": "Semua episode →",
            "minutes": "mnt",
            "episode": "EP.",
            "save": "Simpan",
            "saved": "Tersimpan",
            "noEpisodes": "Belum ada episode — periksa kembali segera."
        },
        "faq": {"cat1": "Kursus dan Akses", "cat2": "Pembayaran dan Harga", "cat3": "Jaminan", "cat4": "Hasil"},
        "contact": {
            "info1Title": "Layanan mandiri dulu",
            "info1Desc": "Sebagian besar masalah — pengembalian dana, penagihan, akses — diselesaikan dalam 60 detik. Tanpa menunggu.",
            "info2Title": "Respons AI",
            "info2Desc": "Jika Anda membuka tiket, Marcus AI meninjaunya dalam beberapa menit dan memberikan jawaban personal.",
            "info3Title": "Tindak lanjut manusia",
            "info3Desc": "Agen manusia meninjau setiap tiket yang terbuka. Masalah kompleks dieskalasi dalam 24 jam."
        }
    },
    "sv": {
        "results": {
            "heroLabel": "RESULTAT — VITTNESMÅL",
            "heroTitle": "liv",
            "heroTitleSuffix": "förändrade.",
            "heroSub": "Mätbara resultat. Företagare som lyckas. Inte marknadsföring — verklighet.",
            "statStudents": "Aktiva studenter",
            "statSatisfaction": "Nöjdhet",
            "statRating": "Medelbetyg",
            "statResults": "Resultat på <90 dagar",
            "filterAll": "Alla",
            "filterMarketing": "Marknadsföring",
            "filterFunnels": "Funnels",
            "filterBusiness": "Affärer",
            "filterContent": "Innehåll",
            "filterMindset": "Mindset",
            "yourStory": "Din framgångssaga börjar här.",
            "yourStorySub": "Gå med 12 400+ företagare som valde att bygga.",
            "ctaPrimary": "Få tillgång →",
            "ctaSecondary": "Se priser"
        },
        "about": {
            "heroLabel": "OM — MARCUS VANCE",
            "heroTitle": "Denna",
            "heroTitleEm": "metod.",
            "heroSub": "Ett system byggt på 15 år av digital marknadsföring, testat på 12 400+ företagare.",
            "missionLabel": "UPPDRAG",
            "missionTitle": "Kunskap som genererar inkomst.",
            "missionBody": "De flesta affärsutbildningar lär ut teori. Vi lär ut system — beprövade ramverk som genererar verklig, mätbar intäkt."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Affärs-",
            "heroTitleEm": "intelligens.",
            "heroSub": "Exklusiva avsnitt om strategi och Marcus Vance-nätverket — tillgängliga i appen.",
            "listenOn": "LYSSNA PÅ",
            "latestEpisode": "Senaste avsnittet",
            "allEpisodes": "Alla avsnitt →",
            "minutes": "min",
            "episode": "AVS.",
            "save": "Spara",
            "saved": "Sparat",
            "noEpisodes": "Inga avsnitt ännu — kom tillbaka snart."
        },
        "faq": {"cat1": "Kurser och Åtkomst", "cat2": "Betalning och Priser", "cat3": "Garantier", "cat4": "Resultat"},
        "contact": {
            "info1Title": "Självbetjäning först",
            "info1Desc": "De flesta problem — återbetalningar, fakturering, åtkomst — löses på under 60 sekunder. Ingen väntan.",
            "info2Title": "AI-svar",
            "info2Desc": "Om du öppnar ett ärende granskar Marcus AI det inom minuter och ger ett personligt svar.",
            "info3Title": "Mänsklig uppföljning",
            "info3Desc": "En mänsklig agent granskar varje öppet ärende. Komplexa problem eskaleras inom 24h."
        }
    },
    "da": {
        "results": {
            "heroLabel": "RESULTATER — VIDNESBYRD",
            "heroTitle": "liv",
            "heroTitleSuffix": "forvandlet.",
            "heroSub": "Målbare resultater. Iværksættere der lykkes. Ikke markedsføring — virkelighed.",
            "statStudents": "Aktive studerende",
            "statSatisfaction": "Tilfredshed",
            "statRating": "Gns. vurdering",
            "statResults": "Resultater på <90 dage",
            "filterAll": "Alle",
            "filterMarketing": "Marketing",
            "filterFunnels": "Funnels",
            "filterBusiness": "Forretning",
            "filterContent": "Indhold",
            "filterMindset": "Mindset",
            "yourStory": "Din succeshistorie starter her.",
            "yourStorySub": "Bliv en del af 12.400+ iværksættere der valgte at bygge.",
            "ctaPrimary": "Få adgang →",
            "ctaSecondary": "Se priser"
        },
        "about": {
            "heroLabel": "OM — MARCUS VANCE",
            "heroTitle": "Denne",
            "heroTitleEm": "metode.",
            "heroSub": "Et system bygget på 15 års digital markedsføring, testet på 12.400+ iværksættere.",
            "missionLabel": "MISSION",
            "missionTitle": "Viden der genererer indkomst.",
            "missionBody": "De fleste virksomhedsuddannelser underviser i teori. Vi underviser i systemer — dokumenterede rammer der genererer reel, målbar omsætning."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Forretnings-",
            "heroTitleEm": "intelligens.",
            "heroSub": "Eksklusive episoder om strategi og Marcus Vance-netværket — tilgængelige i appen.",
            "listenOn": "LYTTER PÅ",
            "latestEpisode": "Nyeste episode",
            "allEpisodes": "Alle episoder →",
            "minutes": "min",
            "episode": "AFN.",
            "save": "Gem",
            "saved": "Gemt",
            "noEpisodes": "Ingen episoder endnu — kom snart igen."
        },
        "faq": {"cat1": "Kurser og Adgang", "cat2": "Betaling og Priser", "cat3": "Garantier", "cat4": "Resultater"},
        "contact": {
            "info1Title": "Selvbetjening først",
            "info1Desc": "De fleste problemer — refusioner, fakturering, adgang — løses på under 60 sekunder. Ingen ventetid.",
            "info2Title": "AI-svar",
            "info2Desc": "Hvis du åbner en sag, gennemgår Marcus AI den inden for minutter og giver et personligt svar.",
            "info3Title": "Menneskelig opfølgning",
            "info3Desc": "En menneskelig agent gennemgår hver åben sag. Komplekse problemer eskaleres inden for 24t."
        }
    },
    "nb": {
        "results": {
            "heroLabel": "RESULTATER — ATTESTER",
            "heroTitle": "liv",
            "heroTitleSuffix": "transformert.",
            "heroSub": "Målbare resultater. Gründere som lykkes. Ikke markedsføring — virkelighet.",
            "statStudents": "Aktive studenter",
            "statSatisfaction": "Tilfredshet",
            "statRating": "Gj.sn. vurdering",
            "statResults": "Resultater på <90 dager",
            "filterAll": "Alle",
            "filterMarketing": "Markedsføring",
            "filterFunnels": "Funnels",
            "filterBusiness": "Forretning",
            "filterContent": "Innhold",
            "filterMindset": "Tankesett",
            "yourStory": "Din suksesshistorie starter her.",
            "yourStorySub": "Bli med 12 400+ gründere som valgte å bygge.",
            "ctaPrimary": "Få tilgang →",
            "ctaSecondary": "Se priser"
        },
        "about": {
            "heroLabel": "OM — MARCUS VANCE",
            "heroTitle": "Denne",
            "heroTitleEm": "metoden.",
            "heroSub": "Et system bygget på 15 år med digital markedsføring, testet på 12 400+ gründere.",
            "missionLabel": "MISJON",
            "missionTitle": "Kunnskap som genererer inntekt.",
            "missionBody": "De fleste bedriftsutdanninger lærer teori. Vi lærer systemer — velprøvde rammeverk som genererer ekte, målbar inntekt."
        },
        "podcast": {
            "heroLabel": "PODCAST — MARCUS VANCE",
            "heroTitle": "Forretnings-",
            "heroTitleEm": "intelligens.",
            "heroSub": "Eksklusive episoder om strategi og Marcus Vance-nettverket — tilgjengelig i appen.",
            "listenOn": "HØRTE PÅ",
            "latestEpisode": "Siste episode",
            "allEpisodes": "Alle episoder →",
            "minutes": "min",
            "episode": "EP.",
            "save": "Lagre",
            "saved": "Lagret",
            "noEpisodes": "Ingen episoder ennå — kom tilbake snart."
        },
        "faq": {"cat1": "Kurs og Tilgang", "cat2": "Betaling og Priser", "cat3": "Garantier", "cat4": "Resultater"},
        "contact": {
            "info1Title": "Selvbetjening først",
            "info1Desc": "De fleste problemer — refusjoner, fakturering, tilgang — løses på under 60 sekunder. Ingen ventetid.",
            "info2Title": "AI-svar",
            "info2Desc": "Hvis du åpner en sak, gjennomgår Marcus AI den innen minutter og gir et personlig svar.",
            "info3Title": "Menneskelig oppfølging",
            "info3Desc": "En menneskelig agent gjennomgår hver åpen sak. Komplekse problemer eskaleres innen 24t."
        }
    },
}

# ---------------------------------------------------------------------------

def deep_merge(base: dict, override: dict) -> dict:
    result = dict(base)
    for k, v in override.items():
        if k in result and isinstance(result[k], dict) and isinstance(v, dict):
            result[k] = deep_merge(result[k], v)
        else:
            result[k] = v
    return result


def main():
    total = 0
    for lang, translations in TRANSLATIONS.items():
        path = MESSAGES_DIR / f"{lang}.json"
        if path.exists():
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        else:
            data = {}

        merged = deep_merge(data, translations)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(merged, f, ensure_ascii=False, indent=2)

        # Count injected keys
        added = sum(len(v) if isinstance(v, dict) else 1 for v in translations.values())
        total += added
        print(f"  [{lang}] OK — {added} sections injectées")

    print(f"\nTerminé — {total} insertions au total")


if __name__ == "__main__":
    main()
