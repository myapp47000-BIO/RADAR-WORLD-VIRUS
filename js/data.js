/* Virus dataset for Radar des Virus / رادار الفيروسات.
   Figures are indicative ranges compiled from WHO / ECDC / PAHO / WHO EMRO publications
   (reviewed Dec 2026). Regions reflect the most recent reported circulation pattern. */
(function () {
  'use strict';

  function b(ar, fr) { return { ar: ar, fr: fr }; }
  function src(ar, fr, u) { return { t: b(ar, fr), u: u }; }

  var SRC = {
    whoDon: src('منظمة الصحة العالمية — أخبار تفشي الأمراض (DON)', 'OMS — Flambées épidémiques (DON)', 'https://www.who.int/emergencies/disease-outbreak-news'),
    whoCovid: src('الصحة العالمية — كوفيد-19 (صحيفة الوقائع)', 'OMS — COVID-19 (aide-mémoire)', 'https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-(covid-19)'),
    ecdcCovid: src('ECDC — كوفيد-19', 'ECDC — COVID-19', 'https://www.ecdc.europa.eu/en/covid-19'),
    whoFlu: src('الصحة العالمية — الإنفلونزا الموسمية', 'OMS — Grippe saisonnière', 'https://www.who.int/news-room/fact-sheets/detail/influenza-(seasonal)'),
    ecdcFlu: src('ECDC — الإنفلونزا الموسمية', 'ECDC — Grippe saisonnière', 'https://www.ecdc.europa.eu/en/seasonal-influenza'),
    whoAvian: src('الصحة العالمية — الإنفلونزا الحيوانية المنشأ', 'OMS — Grippe aviaire et zoonotique', 'https://www.who.int/news-room/fact-sheets/detail/influenza-(avian-and-other-zoonotic)'),
    ecdcAvian: src('ECDC — إنفلونزا الطيور', 'ECDC — Grippe aviaire', 'https://www.ecdc.europa.eu/en/avian-influenza'),
    whoRsv: src('الصحة العالمية — الفيروس المخلوي التنفسي (RSV)', 'OMS — Virus respiratoire syncytial (VRS)', 'https://www.who.int/news-room/fact-sheets/detail/respiratory-syncytial-virus-(rsv)'),
    ecdcRsv: src('ECDC — الفيروس المخلوي التنفسي', 'ECDC — VRS', 'https://www.ecdc.europa.eu/en/respiratory-syncytial-virus-rsv'),
    whoMeasles: src('الصحة العالمية — الحصبة', 'OMS — Rougeole', 'https://www.who.int/news-room/fact-sheets/detail/measles'),
    ecdcMeasles: src('ECDC — الحصبة', 'ECDC — Rougeole', 'https://www.ecdc.europa.eu/en/measles'),
    whoMpox: src('الصحة العالمية — جدري القردة (Mpox)', 'OMS — Mpox', 'https://www.who.int/news-room/fact-sheets/detail/mpox'),
    ecdcMpox: src('ECDC — جدري القردة (Mpox)', 'ECDC — Mpox', 'https://www.ecdc.europa.eu/en/mpox'),
    whoDengue: src('الصحة العالمية — حمى الضنك', 'OMS — Dengue et dengue sévère', 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue'),
    ecdcDengue: src('ECDC — حمى الضنك', 'ECDC — Dengue', 'https://www.ecdc.europa.eu/en/dengue'),
    whoChik: src('الصحة العالمية — الشيكونغونيا', 'OMS — Chikungunya', 'https://www.who.int/news-room/fact-sheets/detail/chikungunya'),
    ecdcChik: src('ECDC — الشيكونغونيا', 'ECDC — Chikungunya', 'https://www.ecdc.europa.eu/en/chikungunya'),
    whoZika: src('الصحة العالمية — فيروس زيكا', 'OMS — Virus Zika', 'https://www.who.int/news-room/fact-sheets/detail/zika-virus'),
    ecdcZika: src('ECDC — فيروس زيكا', 'ECDC — Virus Zika', 'https://www.ecdc.europa.eu/en/zika-virus-disease'),
    whoEbola: src('الصحة العالمية — مرض فيروس إيبولا', 'OMS — Maladie à virus Ebola', 'https://www.who.int/news-room/fact-sheets/detail/ebola-disease'),
    whoMarburg: src('الصحة العالمية — مرض فيروس ماربورغ', 'OMS — Maladie à virus Marburg', 'https://www.who.int/news-room/fact-sheets/detail/marburg-virus-disease'),
    ecdcMarburg: src('ECDC — مرض فيروس ماربورغ', 'ECDC — Maladie à virus Marburg', 'https://www.ecdc.europa.eu/en/marburg-virus-disease'),
    whoLassa: src('الصحة العالمية — حمى لاسا', 'OMS — Fièvre de Lassa', 'https://www.who.int/news-room/fact-sheets/detail/lassa-fever'),
    ecdcLassa: src('ECDC — حمى لاسا', 'ECDC — Fièvre de Lassa', 'https://www.ecdc.europa.eu/en/lassa-fever'),
    whoNipah: src('الصحة العالمية — فيروس نيباه', 'OMS — Virus Nipah', 'https://www.who.int/news-room/fact-sheets/detail/nipah-virus'),
    ecdcNipah: src('ECDC — فيروس نيباه', 'ECDC — Virus Nipah', 'https://www.ecdc.europa.eu/en/nipah-virus-disease'),
    emroMers: src('المكتب الإقليمي لشرق المتوسط — MERS-CoV', 'OMS EMRO — MERS-CoV', 'https://www.emro.who.int/health-topics/mers-cov/index.html'),
    whoPolio: src('الصحة العالمية — شلل الأطفال', 'OMS — Poliomyélite', 'https://www.who.int/news-room/fact-sheets/detail/poliomyelitis'),
    ecdcPolio: src('ECDC — شلل الأطفال', 'ECDC — Poliomyélite', 'https://www.ecdc.europa.eu/en/poliomyelitis'),
    whoRabies: src('الصحة العالمية — داء الكلب', 'OMS — Rage', 'https://www.who.int/news-room/fact-sheets/detail/rabies'),
    ecdcRabies: src('ECDC — داء الكلب', 'ECDC — Rage', 'https://www.ecdc.europa.eu/en/rabies'),
    ecdcNorovirus: src('ECDC — عدوى النوروفيروس', 'ECDC — Infection à norovirus', 'https://www.ecdc.europa.eu/en/norovirus-infection'),
    whoWestNile: src('الصحة العالمية — حمى غرب النيل', 'OMS — Fièvre du Nil occidental', 'https://www.who.int/health-topics/west-nile-virus'),
    ecdcWestNile: src('ECDC — حمى غرب النيل', 'ECDC — Fièvre du Nil occidental', 'https://www.ecdc.europa.eu/en/west-nile-fever'),
    pahoOropouche: src('PAHO — حمى أوروبوش', 'PAHO/OPS — Fièvre d’Oropouche', 'https://www.paho.org/en/topics/oropouche'),
    whoCchf: src('الصحة العالمية — حمى القرم-الكونغو النزفية', 'OMS — Fièvre hémorragique de Crimée-Congo', 'https://www.who.int/health-topics/crimean-congo-haemorrhagic-fever'),
    ecdcCchf: src('ECDC — حمى القرم-الكونغو النزفية', 'ECDC — Fièvre hémorragique de Crimée-Congo', 'https://www.ecdc.europa.eu/en/crimean-congo-haemorrhagic-fever')
  };

  var viruses = [
    {
      id: 'covid19',
      name: b('كوفيد-19', 'COVID-19'),
      agent: b('فيروس كورونا-2 المترافق مع المتلازمة التنفسية الحادة الوخيمة (SARS-CoV-2)', 'SARS-CoV-2'),
      family: b('فيروسات كورونا (Coronaviridae)', 'Coronaviridae'),
      category: 'resp',
      severity: 3,
      r0: { min: 2.5, max: 8, note: b('السلالة الأصلية 2.5–3؛ ارتفع مع المتحورات اللاحقة (أوميكرون وما بعده)', 'Souche initiale 2,5–3 ; plus élevé avec les variants ultérieurs (Omicron et après)') },
      cfr: { min: 0.1, max: 1, note: b('أعلى لدى كبار السن وغير المطعمين وذوي المناعة الضعيفة', 'Plus élevé chez les personnes âgées, non vaccinées ou immunodéprimées') },
      incubation: b('2–14 يوماً (الوسيط نحو 5 أيام)', '2–14 jours (médiane ~5 jours)'),
      summary: b(
        'فيروس تنفسي شديد العدوى تحوّل بعد جائحة 2020–2023 إلى نمط متوطن تتخلله موجات ومتحورات جديدة. يبقى الخطر أكبر لدى كبار السن وذوي الأمراض المزمنة وضعف المناعة، والتطعيم الدوري يقلّل احتمال المضاعفات.',
        'Virus respiratoire très contagieux devenu endémique après la pandémie 2020–2023, rythmé par des vagues et de nouveaux variants. Le risque reste plus élevé chez les personnes âgées, chroniques ou immunodéprimées ; la vaccination périodique réduit les complications.'
      ),
      symptoms: ['fever', 'cough', 'sore_throat', 'dyspnea', 'fatigue', 'myalgia', 'headache', 'loss_smell'],
      transmission: ['respiratory', 'aerosol', 'contact', 'fomites'],
      prevention: ['vaccination', 'ventilation', 'hand_hygiene', 'mask', 'stay_home'],
      regions: {
        USA: 'endemic', CAN: 'endemic', MEX: 'endemic', BRA: 'endemic', ARG: 'endemic', CHL: 'endemic', COL: 'endemic', PER: 'endemic',
        GBR: 'endemic', FRA: 'endemic', DEU: 'endemic', ESP: 'endemic', ITA: 'endemic', NLD: 'endemic', BEL: 'endemic', POL: 'endemic', ROU: 'endemic', SWE: 'endemic', RUS: 'endemic', TUR: 'endemic',
        EGY: 'endemic', SAU: 'endemic', ARE: 'endemic', ISR: 'endemic', IRN: 'endemic', IRQ: 'endemic', MAR: 'endemic', DZA: 'endemic', TUN: 'endemic',
        ZAF: 'endemic', NGA: 'endemic', KEN: 'endemic', ETH: 'endemic',
        IND: 'endemic', PAK: 'endemic', BGD: 'endemic', CHN: 'endemic', JPN: 'endemic', KOR: 'endemic', IDN: 'endemic', PHL: 'endemic', VNM: 'endemic', THA: 'endemic', MYS: 'endemic', AUS: 'endemic', NZL: 'endemic'
      },
      hotspots: [[39.9, 116.4, 0.55], [28.61, 77.21, 0.55], [40.71, -74.01, 0.55], [51.51, -0.13, 0.5], [35.68, 139.69, 0.5], [-23.55, -46.63, 0.5], [6.52, 3.38, 0.45], [30.04, 31.24, 0.45], [48.86, 2.35, 0.5], [1.35, 103.82, 0.45]],
      sources: [SRC.whoCovid, SRC.ecdcCovid]
    },
    {
      id: 'flu',
      name: b('الإنفلونزا الموسمية', 'Grippe saisonnière'),
      agent: b('فيروسات الإنفلونزا A وB', 'Virus Influenza A et B'),
      family: b('فيروسات مخاطية (Orthomyxoviridae)', 'Orthomyxoviridae'),
      category: 'resp',
      severity: 2,
      r0: { min: 1.2, max: 1.6, note: b('موسمية؛ تختلف حسب السلالة الموسمية', 'Saisonnière ; varie selon les souches') },
      cfr: { min: 0.01, max: 0.1, note: b('أقل من 0.1% لدى الشباب الأصحاء؛ أعلى بكثير لدى كبار السن', 'Moins de 0,1 % chez l’adulte sain ; bien plus élevé chez les personnes âgées') },
      incubation: b('1–4 أيام', '1–4 jours'),
      summary: b(
        'عدوى تنفسية موسمية تسبب أوبئة سنوية: نحو 3–5 ملايين حالة وخيمة و290–650 ألف وفاة سنوياً عالمياً، معظمها لدى كبار السن وذوي الأمراض المزمنة. اللقاح السنوي هو الوسيلة الوقائية الأساسية.',
        'Infection respiratoire saisonnière à l’origine d’épidémies annuelles : 3–5 millions de cas graves et 290 000–650 000 décès par an, surtout chez les personnes âgées et chroniques. La vaccination annuelle reste la prévention de référence.'
      ),
      symptoms: ['fever', 'chills', 'myalgia', 'headache', 'cough', 'sore_throat', 'fatigue'],
      transmission: ['respiratory', 'aerosol', 'contact'],
      prevention: ['vaccination', 'hand_hygiene', 'ventilation', 'stay_home'],
      regions: {
        USA: 'endemic', CAN: 'endemic', MEX: 'endemic', BRA: 'endemic', ARG: 'endemic', CHL: 'endemic', GBR: 'endemic', FRA: 'endemic', DEU: 'endemic', ESP: 'endemic', ITA: 'endemic', NLD: 'endemic', POL: 'endemic', ROU: 'endemic', SWE: 'endemic', RUS: 'endemic', TUR: 'endemic',
        EGY: 'endemic', SAU: 'endemic', IRN: 'endemic', MAR: 'endemic', DZA: 'endemic', TUN: 'endemic', ZAF: 'endemic', NGA: 'endemic', KEN: 'endemic',
        IND: 'endemic', PAK: 'endemic', BGD: 'endemic', CHN: 'endemic', JPN: 'endemic', KOR: 'endemic', IDN: 'endemic', PHL: 'endemic', VNM: 'endemic', THA: 'endemic', AUS: 'endemic', NZL: 'endemic'
      },
      hotspots: [[40.71, -74.01, 0.45], [51.51, -0.13, 0.45], [35.68, 139.69, 0.45], [39.9, 116.4, 0.45], [48.86, 2.35, 0.45], [-33.87, 151.21, 0.45], [-23.55, -46.63, 0.4], [55.76, 37.62, 0.4], [30.04, 31.24, 0.4], [28.61, 77.21, 0.4]],
      sources: [SRC.whoFlu, SRC.ecdcFlu]
    },
    {
      id: 'h5n1',
      name: b('إنفلونزا الطيور A(H5N1)', 'Grippe aviaire A(H5N1)'),
      agent: b('فيروس الإنفلونزا الطيور شديد الضراوة A(H5N1) — السلالة 2.3.4.4b', 'Virus grippal aviaire hautement pathogène A(H5N1) — clade 2.3.4.4b'),
      family: b('فيروسات مخاطية (Orthomyxoviridae)', 'Orthomyxoviridae'),
      category: 'resp',
      severity: 4,
      r0: { min: 0.1, max: 0.5, note: b('لا انتقال مستمر بين البشر؛ الانتقال البشري نادر جداً', 'Pas de transmission interhumaine soutenue ; transmission humaine très rare') },
      cfr: { min: 40, max: 55, note: b('نحو 50% بين الحالات البشرية المبلَّغ عنها منذ 2003', '~50 % parmi les cas humains notifiés depuis 2003') },
      incubation: b('2–7 أيام (حتى 10 أيام)', '2–7 jours (jusqu’à 10)'),
      summary: b(
        'فيروس شديد الضراوة ينتشر عالمياً بين الطيور البرية والدواجن، وامتد منذ 2024 إلى قطعان الأبقار الحلوب في الولايات المتحدة. الحالات البشرية نادرة لكنها بالغة الخطورة، والقلق العالمي يتمثل في احتمال اكتسابه قدرة على الانتقال المستمر بين البشر.',
        'Virus aviaire hautement pathogène largement répandu chez les oiseaux sauvages et la volaille, désormais présent chez les vaches laitières aux États-Unis depuis 2024. Les cas humains restent rares mais très graves ; la crainte mondiale est l’acquisition d’une transmission interhumaine soutenue.'
      ),
      symptoms: ['fever', 'cough', 'dyspnea', 'severe_pneumonia', 'conjunctivitis', 'myalgia', 'headache'],
      transmission: ['poultry', 'animal', 'droplets_h2h'],
      prevention: ['poultry_safe', 'avoid_sick_animals', 'ppe', 'hand_hygiene', 'food_hygiene'],
      regions: {
        EGY: 'sporadic', IDN: 'sporadic', VNM: 'sporadic', KHM: 'sporadic', CHN: 'sporadic', USA: 'sporadic', MEX: 'sporadic', GBR: 'sporadic', AUS: 'sporadic', IND: 'sporadic', BGD: 'sporadic', CHL: 'sporadic'
      },
      hotspots: [[30.8, 31.0, 0.5], [21.03, 105.85, 0.4], [-6.21, 106.85, 0.4], [39.9, 116.4, 0.4], [41.9, -88.0, 0.4], [37.3, -120.0, 0.4], [10.82, 106.63, 0.35]],
      sources: [SRC.whoAvian, SRC.ecdcAvian]
    },
    {
      id: 'rsv',
      name: b('الفيروس المخلوي التنفسي (RSV)', 'Virus respiratoire syncytial (VRS)'),
      agent: b('الفيروس المخلوي التنفسي (RSV)', 'Virus respiratoire syncytial (VRS)'),
      family: b('فيروسات رئوية (Pneumoviridae)', 'Pneumoviridae'),
      category: 'resp',
      severity: 2,
      r0: { min: 2, max: 3, note: b('تقديرات؛ يرتفع في دور الحضانة والتجمعات المغلقة', 'Estimations ; plus élevé en crèche et en collectivité') },
      cfr: { min: 0.1, max: 1, note: b('بين حالات الاستشفاء لدى الرضّع وكبار السن', 'Parmi les cas hospitalisés (nourrissons, personnes âgées)') },
      incubation: b('2–8 أيام', '2–8 jours'),
      summary: b(
        'السبب الرئيسي لالتهاب القصيبات والالتهاب الرئوي لدى الرضّع، وسبب مهم للاستشفاء والوفيات التنفسية لدى كبار السن. اللقاحات الجديدة (للحوامل وكبار السن) والأجسام المضادة الأحادية النسيلة للرضّع توفر حماية نوعية.',
        'Première cause de bronchiolite et de pneumonie chez le nourrisson, et cause majeure d’hospitalisation respiratoire chez la personne âgée. Les nouveaux vaccins (grossesse, seniors) et anticorps monoclonaux (nourrissons) offrent une protection ciblée.'
      ),
      symptoms: ['cough', 'wheeze', 'dyspnea', 'fever', 'runny_nose', 'apnea'],
      transmission: ['respiratory', 'contact', 'aerosol'],
      prevention: ['hand_hygiene', 'ventilation', 'vaccination', 'avoid_sick', 'stay_home'],
      regions: {
        USA: 'endemic', CAN: 'endemic', MEX: 'endemic', BRA: 'endemic', ARG: 'endemic', GBR: 'endemic', FRA: 'endemic', DEU: 'endemic', ESP: 'endemic', ITA: 'endemic', NLD: 'endemic', SWE: 'endemic', POL: 'endemic', RUS: 'endemic', TUR: 'endemic',
        EGY: 'endemic', SAU: 'endemic', ZAF: 'endemic', NGA: 'endemic', KEN: 'endemic', IND: 'endemic', CHN: 'endemic', JPN: 'endemic', KOR: 'endemic', AUS: 'endemic', NZL: 'endemic', DZA: 'endemic', MAR: 'endemic'
      },
      hotspots: [[40.71, -74.01, 0.4], [51.51, -0.13, 0.4], [48.86, 2.35, 0.4], [35.68, 139.69, 0.4], [-23.55, -46.63, 0.4], [28.61, 77.21, 0.4], [30.04, 31.24, 0.4], [-33.87, 151.21, 0.4], [39.9, 116.4, 0.4]],
      sources: [SRC.whoRsv, SRC.ecdcRsv]
    },
    {
      id: 'hmpv',
      name: b('الفيروس الرئوي البشري (hMPV)', 'Métapneumovirus humain (hMPV)'),
      agent: b('الفيروس الرئوي البشري (hMPV)', 'Métapneumovirus humain (hMPV)'),
      family: b('فيروسات رئوية (Pneumoviridae)', 'Pneumoviridae'),
      category: 'resp',
      severity: 2,
      r0: { min: 1.5, max: 3, note: b('تقديرات محدودة؛ نمط انتشار قريب من RSV', 'Estimations limitées ; profil proche du VRS') },
      cfr: { min: 0, max: 0.5, note: b('منخفض إجمالاً؛ يرتفع لدى الرضّع وكبار السن وناقصي المناعة', 'Faible globalement ; plus élevé chez nourrissons, personnes âgées et immunodéprimés') },
      incubation: b('3–6 أيام', '3–6 jours'),
      summary: b(
        'فيروس تنفسي شائع يسبب مرضاً خفيفاً في الغالب، لكنه قد يؤدي إلى التهاب القصيبات أو التهاب رئوي لدى الرضّع وكبار السن وناقصي المناعة. ينتشر عالمياً في موجات موسمية، وقد لفت الانتباه بعد ارتفاع الإصابات في شرق آسيا مطلع 2025.',
        'Virus respiratoire courant, le plus souvent bénin, mais pouvant causer bronchiolite ou pneumonie chez le nourrisson, la personne âgée ou immunodéprimée. Circulation mondiale saisonnière, médiatisée après une hausse des cas en Asie de l’Est début 2025.'
      ),
      symptoms: ['cough', 'fever', 'runny_nose', 'sore_throat', 'dyspnea', 'wheeze'],
      transmission: ['respiratory', 'contact', 'aerosol'],
      prevention: ['hand_hygiene', 'ventilation', 'avoid_sick', 'stay_home'],
      regions: {
        USA: 'endemic', CAN: 'endemic', MEX: 'endemic', BRA: 'endemic', ARG: 'endemic', GBR: 'endemic', FRA: 'endemic', DEU: 'endemic', ESP: 'endemic', ITA: 'endemic', NLD: 'endemic', SWE: 'endemic', RUS: 'endemic', TUR: 'endemic',
        EGY: 'endemic', SAU: 'endemic', IND: 'endemic', CHN: 'endemic', JPN: 'endemic', KOR: 'endemic', AUS: 'endemic', ZAF: 'endemic', NGA: 'endemic', KEN: 'endemic', DZA: 'endemic', MAR: 'endemic'
      },
      hotspots: [[39.9, 116.4, 0.5], [31.23, 121.47, 0.45], [28.61, 77.21, 0.45], [35.68, 139.69, 0.4], [51.51, -0.13, 0.4], [40.71, -74.01, 0.45], [48.86, 2.35, 0.4], [-23.55, -46.63, 0.4], [-33.87, 151.21, 0.4], [30.04, 31.24, 0.35]],
      sources: [SRC.whoDon]
    },
    {
      id: 'measles',
      name: b('الحصبة', 'Rougeole'),
      agent: b('فيروس الحصبة', 'Virus de la rougeole'),
      family: b('فيروسات مخاطية (Paramyxoviridae)', 'Paramyxoviridae'),
      category: 'resp',
      severity: 3,
      r0: { min: 12, max: 18, note: b('من أعلى معدلات العدوى بين الأمراض البشرية المعروفة', 'Parmi les R0 les plus élevés des maladies humaines connues') },
      cfr: { min: 0.05, max: 3, note: b('نحو 0.1% مع تغطية لقاحية جيدة؛ حتى 3% وأكثر مع سوء التغذية', '~0,1 % avec bonne couverture vaccinale ; jusqu’à 3 % et plus en cas de malnutrition') },
      incubation: b('10–14 يوماً حتى ظهور الطفح', '10–14 jours jusqu’à l’éruption'),
      summary: b(
        'من أشد الأمراض البشرية عدوى؛ ينتقل عبر الهواء ويبقى في الأماكن المغلقة مدة ساعتين. لقاح MMR (جرعتان) يوفر حماية نحو 97%، وعودة التفشيات عالمياً مرتبطة بتراجع التغطية اللقاحية.',
        'L’une des maladies humaines les plus contagieuses ; transmission aérienne, le virus persiste jusqu’à 2 h dans l’air. Le vaccin ROR (2 doses) protège à ~97 % ; la résurgence mondiale des flambées reflète le recul de la couverture vaccinale.'
      ),
      symptoms: ['high_fever', 'rash', 'cough', 'coryza', 'conjunctivitis', 'koplik', 'fatigue'],
      transmission: ['aerosol', 'respiratory', 'contact'],
      prevention: ['vaccination', 'vitamin_a', 'isolate', 'hand_hygiene'],
      regions: {
        COD: 'outbreak', YEM: 'outbreak', AFG: 'outbreak', PAK: 'outbreak', USA: 'outbreak', GBR: 'outbreak', ROU: 'outbreak', MAR: 'outbreak', NER: 'outbreak',
        IND: 'endemic', BGD: 'endemic', NGA: 'endemic', ETH: 'endemic', SOM: 'endemic', EGY: 'endemic', IRQ: 'endemic', SYR: 'endemic', IDN: 'endemic', PHL: 'endemic', VNM: 'endemic', KEN: 'endemic', TZA: 'endemic', CMR: 'endemic', ZMB: 'endemic', MDG: 'endemic', VEN: 'endemic', BRA: 'endemic', COL: 'endemic', PER: 'endemic',
        ZAF: 'active', GHA: 'active', LKA: 'active', NPL: 'active', MMR: 'active', KHM: 'active'
      },
      hotspots: [[28.61, 77.21, 0.55], [33.68, 73.05, 0.5], [15.37, 44.19, 0.5], [-4.32, 15.31, 0.5], [32.9, -96.8, 0.5], [51.51, -0.13, 0.45], [44.43, 26.1, 0.45], [33.57, -7.59, 0.45], [13.51, 2.11, 0.45], [19.08, 72.88, 0.4]],
      sources: [SRC.whoMeasles, SRC.ecdcMeasles]
    },
    {
      id: 'mpox',
      name: b('جدري القردة (Mpox)', 'Mpox (variole du singe)'),
      agent: b('فيروس جدري القردة (Orthopoxvirus) — السلالتان I وII', 'Virus mpox (Orthopoxvirus) — clades I et II'),
      family: b('فيروسات الجدري (Poxviridae)', 'Poxviridae'),
      category: 'skin',
      severity: 3,
      r0: { min: 1.0, max: 2.2, note: b('يختلف حسب السلالة وشبكات المخالطة', 'Variable selon le clade et les réseaux de contact') },
      cfr: { min: 0.1, max: 10, note: b('السلالة II نحو 0.1–1%؛ السلالة I أعلى (حتى نحو 10% لدى الأطفال)', 'Clade II ~0,1–1 % ; clade I plus élevé (jusqu’à ~10 % chez l’enfant)') },
      incubation: b('5–21 يوماً (الوسيط 6–13)', '5–21 jours (médiane 6–13)'),
      summary: b(
        'فيروس حيواني المنشأ مستوطن في وسط وغرب أفريقيا، أعلنت منظمة الصحة العالمية تفشيه طارئاً صحياً عالمياً مرتين (2022 و2024). يتميز بطفح جلدي وحويصلات مؤلمة مع تضخم العقد اللمفية، وينتقل بالتماس المباشر الوثيق.',
        'Zoonose endémique en Afrique centrale et de l’Ouest, déclarée deux fois urgence de santé publique de portée internationale (2022 et 2024). Caractérisée par une éruption vésiculeuse douloureuse et des adénopathies ; transmission par contact étroit prolongé.'
      ),
      symptoms: ['lesions', 'fever', 'lymphadenopathy', 'myalgia', 'headache', 'sore_throat', 'proctitis'],
      transmission: ['contact', 'sexual', 'body_fluids', 'animal', 'vertical', 'fomites'],
      prevention: ['vaccination', 'avoid_lesions', 'isolate', 'hand_hygiene', 'condom'],
      regions: {
        COD: 'outbreak', UGA: 'outbreak', BDI: 'outbreak', RWA: 'outbreak', COG: 'outbreak', CAF: 'outbreak', CMR: 'outbreak', KEN: 'outbreak', TZA: 'outbreak',
        NGA: 'active', LBR: 'active', SLE: 'active', CIV: 'active', GHA: 'active', USA: 'active', BRA: 'active', ESP: 'active', FRA: 'active', GBR: 'active', DEU: 'active', CAN: 'active', MEX: 'active', ARG: 'active', PER: 'active', COL: 'active', AUS: 'active', IND: 'active', THA: 'active'
      },
      hotspots: [[-4.32, 15.31, 0.55], [0.35, 32.6, 0.5], [-3.38, 29.36, 0.45], [-1.68, 29.23, 0.45], [3.85, 11.5, 0.45], [6.52, 3.38, 0.4], [-1.29, 36.82, 0.4], [40.42, -3.7, 0.4], [40.71, -74.01, 0.45], [-23.55, -46.63, 0.45], [51.51, -0.13, 0.4], [48.86, 2.35, 0.4]],
      sources: [SRC.whoMpox, SRC.ecdcMpox]
    },
    {
      id: 'dengue',
      name: b('حمى الضنك', 'Dengue'),
      agent: b('فيروس الضنك (DENV 1–4)', 'Virus de la dengue (DENV 1–4)'),
      family: b('فيروسات مصفرة (Flaviviridae)', 'Flaviviridae'),
      category: 'vector',
      severity: 2,
      r0: { min: 2, max: 8, note: b('يعتمد على كثافة الزاعجة والمناخ المحلي', 'Dépend de la densité d’Aedes et du climat local') },
      cfr: { min: 0.01, max: 1, note: b('أقل من 1% مع العلاج المبكر؛ الضنك الشديد دون رعاية قد يتجاوز 10%', 'Moins de 1 % avec prise en charge précoce ; dengue sévère non traitée >10 %') },
      incubation: b('4–10 أيام', '4–10 jours'),
      summary: b(
        'أسرع الأمراض المنقولة بالمفصليات انتشاراً عالمياً؛ تضاعف عدد الحالات نحو عشر مرات خلال عقدين، وسجلت الأمريكتان أرقاماً قياسية منذ 2023 مع توسع الزاعجة إلى مناطق جديدة بفعل الاحترار. غالبية الإصابات خفيفة لكن الضنك الشديد قد يكون قاتلاً.',
        'Arbovirose la plus rapidement propagée au monde : cas multipliés par ~10 en vingt ans, records dans les Amériques depuis 2023 et expansion d’Aedes favorisée par le réchauffement. La majorité des cas sont bénins, mais la dengue sévère peut être mortelle.'
      ),
      symptoms: ['high_fever', 'headache', 'retro_orbital', 'myalgia', 'joint_pain', 'rash', 'nausea', 'warning_signs'],
      transmission: ['mosquito', 'vertical', 'blood'],
      prevention: ['mosquito_control', 'repellent', 'long_clothing', 'vaccination'],
      regions: {
        BRA: 'outbreak', ARG: 'outbreak', PER: 'outbreak', COL: 'outbreak', MEX: 'outbreak', HND: 'outbreak', GTM: 'outbreak', BGD: 'outbreak', IND: 'outbreak', PHL: 'outbreak', THA: 'outbreak', VNM: 'outbreak', IDN: 'outbreak', MYS: 'outbreak', LKA: 'outbreak', PAK: 'outbreak', BFA: 'outbreak', MLI: 'outbreak', SDN: 'outbreak',
        VEN: 'endemic', BOL: 'endemic', ECU: 'endemic', PRY: 'endemic', SLV: 'endemic', NIC: 'endemic', CRI: 'endemic', PAN: 'endemic', CUB: 'endemic', DOM: 'endemic', HTI: 'endemic', KEN: 'endemic', TZA: 'endemic', NGA: 'endemic', BEN: 'endemic', CIV: 'endemic', SEN: 'endemic', SAU: 'endemic', EGY: 'endemic', MMR: 'endemic', KHM: 'endemic', LAO: 'endemic', TWN: 'endemic', AUS: 'endemic',
        USA: 'active', FRA: 'active', ITA: 'active', ESP: 'active'
      },
      hotspots: [[-23.55, -46.63, 0.6], [-12.05, -77.04, 0.5], [6.2, -75.6, 0.5], [19.43, -99.13, 0.55], [28.61, 77.21, 0.55], [13.76, 100.5, 0.5], [-6.21, 106.85, 0.55], [14.6, 120.98, 0.5], [23.81, 90.41, 0.5], [12.37, -1.52, 0.45], [15.6, 32.53, 0.4], [21.49, 39.19, 0.4], [25.76, -80.19, 0.4], [-34.6, -58.38, 0.45]],
      sources: [SRC.whoDengue, SRC.ecdcDengue]
    },
    {
      id: 'chikungunya',
      name: b('حمى الشيكونغونيا', 'Chikungunya'),
      agent: b('فيروس الشيكونغونيا (CHIKV)', 'Virus du chikungunya (CHIKV)'),
      family: b('فيروسات طخائية (Togaviridae)', 'Togaviridae'),
      category: 'vector',
      severity: 2,
      r0: { min: 1.5, max: 5, note: b('يرتفع في الأوبئة بالمناطق ذات الزاعجة الكثيفة', 'Élevé lors des épidémies en zone à Aedes dense') },
      cfr: { min: 0, max: 0.1, note: b('نادر؛ أعلى لدى كبار السن والرضّع', 'Rare ; plus élevé chez le sujet âgé et le nourrisson') },
      incubation: b('3–7 أيام (2–12)', '3–7 jours (2–12)'),
      summary: b(
        'فيروس منقول بالزاعجة يسبب حمى وألماً مفصلياً شديداً قد يستمر أشهراً أو سنوات. شهد 2024–2025 تفشيات واسعة في الأمريكتين والمحيط الهندي (لا ريونيون)، مع خطر خاص على كبار السن.',
        'Arbovirose transmise par Aedes associant fièvre et arthralgies intenses pouvant persister des mois. Flambées majeures en 2024–2025 dans les Amériques et l’océan Indien (La Réunion), avec un risque particulier chez le sujet âgé.'
      ),
      symptoms: ['fever', 'severe_joint_pain', 'myalgia', 'headache', 'rash', 'fatigue', 'nausea'],
      transmission: ['mosquito', 'vertical', 'blood'],
      prevention: ['mosquito_control', 'repellent', 'long_clothing'],
      regions: {
        BRA: 'outbreak', BOL: 'outbreak', PRY: 'outbreak', ARG: 'outbreak', PER: 'outbreak', FRA: 'outbreak', MDG: 'outbreak', IND: 'outbreak',
        COL: 'active', VEN: 'active', MEX: 'active', GTM: 'active', HND: 'active', THA: 'active', IDN: 'active', PHL: 'active', MYS: 'active', VNM: 'active', KEN: 'active', TZA: 'active', SEN: 'active', CIV: 'active', NGA: 'active',
        SLV: 'endemic', NIC: 'endemic', CRI: 'endemic', PAN: 'endemic', ECU: 'endemic', KHM: 'endemic', LKA: 'endemic', BGD: 'endemic', MMR: 'endemic',
        ITA: 'sporadic'
      },
      hotspots: [[-21.11, 55.53, 0.5], [-23.55, -46.63, 0.5], [-16.5, -68.13, 0.45], [-25.29, -57.61, 0.45], [-12.05, -77.04, 0.45], [19.08, 72.88, 0.45], [14.72, -17.47, 0.4], [-6.21, 106.85, 0.45], [14.6, 120.98, 0.4], [13.76, 100.5, 0.4], [6.2, -75.6, 0.45]],
      sources: [SRC.whoChik, SRC.ecdcChik]
    },
    {
      id: 'zika',
      name: b('عدوى فيروس زيكا', 'Maladie à virus Zika'),
      agent: b('فيروس زيكا (ZIKV)', 'Virus Zika (ZIKV)'),
      family: b('فيروسات مصفرة (Flaviviridae)', 'Flaviviridae'),
      category: 'vector',
      severity: 2,
      r0: { min: 2, max: 6, note: b('تقديرات متفاوتة حسب الكثافة السكانية وتوفر الزاعجة', 'Estimations variables selon la population et Aedes') },
      cfr: { min: 0, max: 0.1, note: b('الوفيات نادرة؛ الخطر الأكبر هو متلازمة زيكا الخلقية (صغر الرأس) لدى الأجنة', 'Mortalité rare ; le risque majeur est le syndrome congénital (microcéphalie)') },
      incubation: b('3–14 يوماً', '3–14 jours'),
      summary: b(
        'فيروس منقول بالزاعجة يسبب مرضاً خفيفاً في نحو 80% من الحالات، لكنه يسبب تشوهات جنينية خطيرة عند إصابة الحامل، وقد ينتقل جنسياً. أُعلن طارئاً صحياً عالمياً عام 2016 بعد تفشيات الأمريكتين.',
        'Arbovirose bénigne dans ~80 % des cas, mais responsable d’anomalies congénitales graves en cas d’infection pendant la grossesse ; transmission sexuelle possible. Urgence de santé publique mondiale déclarée en 2016 lors des flambées des Amériques.'
      ),
      symptoms: ['low_fever', 'rash', 'conjunctivitis', 'joint_pain', 'headache', 'malaise', 'microcephaly'],
      transmission: ['mosquito', 'sexual', 'vertical', 'blood'],
      prevention: ['mosquito_control', 'repellent', 'pregnancy_caution', 'condom'],
      regions: {
        BRA: 'active', COL: 'active', MEX: 'active', GTM: 'active', HND: 'active', SLV: 'active', VEN: 'active', PER: 'active', BOL: 'active', ECU: 'active', PRY: 'active', ARG: 'active',
        IND: 'active', THA: 'active', VNM: 'active', IDN: 'active', PHL: 'active', MYS: 'active', BGD: 'active', NGA: 'active', SEN: 'active', CIV: 'active', KEN: 'active', UGA: 'active', AGO: 'active', FJI: 'active',
        USA: 'sporadic'
      },
      hotspots: [[-8.05, -34.9, 0.5], [-23.55, -46.63, 0.45], [6.2, -75.6, 0.45], [19.43, -99.13, 0.45], [28.61, 77.21, 0.4], [13.76, 100.5, 0.4], [-6.21, 106.85, 0.4], [6.52, 3.38, 0.35], [14.72, -17.47, 0.35], [18.0, -76.8, 0.35], [-12.05, -77.04, 0.4]],
      sources: [SRC.whoZika, SRC.ecdcZika]
    },
    {
      id: 'ebola',
      name: b('مرض فيروس إيبولا', 'Maladie à virus Ebola'),
      agent: b('فيروس إيبولا (زائير، السودان، بونديبوغيو)', 'Ebolavirus (Zaïre, Soudan, Bundibugyo)'),
      family: b('فيروسات خيطية (Filoviridae)', 'Filoviridae'),
      category: 'hemo',
      severity: 4,
      r0: { min: 1.5, max: 2.5, note: b('يتضخم بالتماس الوثيق دون احتياطات الوقاية', 'Amplifié par les contacts étroits sans précautions') },
      cfr: { min: 25, max: 90, note: b('متوسط نحو 50%؛ يتراوح حسب السلالة وجودة الرعاية', 'Moyenne ~50 % ; varie selon le virus et la qualité des soins') },
      incubation: b('2–21 يوماً', '2–21 jours'),
      summary: b(
        'حمى نزفية شديدة الوفيات تنتقل بملامسة سوائل جسم المصاب أو المتوفى، وليس عبر الهواء. مكافحة التفشي تعتمد على العزل المبكر وتتبع المخالطين والدفن الآمن والتطعيم الحلقي (Ervebo لسلالة زائير).',
        'Fièvre hémorragique très létale transmise par contact avec les liquides biologiques d’un malade ou d’un défunt, jamais par voie aérienne. Le contrôle repose sur l’isolement précoce, le traçage des contacts, l’inhumation sécurisée et la vaccination en anneau (Ervebo, souche Zaïre).'
      ),
      symptoms: ['fever', 'fatigue', 'myalgia', 'headache', 'sore_throat', 'vomiting', 'diarrhea', 'bleeding'],
      transmission: ['body_fluids', 'contact', 'fomites', 'sexual'],
      prevention: ['vaccination', 'ipc', 'safe_burial', 'contact_tracing', 'ppe'],
      regions: {
        COD: 'active', UGA: 'active', COG: 'sporadic', GAB: 'sporadic', SLE: 'sporadic', LBR: 'sporadic', GIN: 'sporadic', CIV: 'sporadic', SSD: 'sporadic'
      },
      hotspots: [[0.05, 18.26, 0.5], [0.5, 29.47, 0.45], [0.35, 32.6, 0.45], [-1.68, 29.23, 0.4]],
      sources: [SRC.whoEbola, SRC.whoDon]
    },
    {
      id: 'marburg',
      name: b('مرض فيروس ماربورغ', 'Maladie à virus Marburg'),
      agent: b('فيروس ماربورغ', 'Marburgvirus'),
      family: b('فيروسات خيطية (Filoviridae)', 'Filoviridae'),
      category: 'hemo',
      severity: 4,
      r0: { min: 1.3, max: 2.3, note: b('انتقال وثيق عبر السوائل؛ الخفافيش مستودع الفيروس', 'Transmission par liquides biologiques ; chauves-souris réservoir') },
      cfr: { min: 24, max: 88, note: b('متوسط نحو 50%', 'Moyenne ~50 %') },
      incubation: b('2–21 يوماً', '2–21 jours'),
      summary: b(
        'شبيه بإيبولا سريرياً؛ ظهوره المفاجئ في رواندا عام 2024 أظهر أهمية الاستعداد الوبائي في مناطق غير معتادة. لا يوجد لقاح مرخّص، والعلاج داعم مع مضادات فيروسية تجريبية.',
        'Cliniquement proche d’Ebola ; son émergence inattendue au Rwanda en 2024 illustre l’importance de la préparation épidémique. Pas de vaccin homologué ; traitement symptomatique et antiviraux expérimentaux.'
      ),
      symptoms: ['fever', 'chills', 'severe_headache', 'myalgia', 'vomiting', 'diarrhea', 'bleeding', 'rash'],
      transmission: ['body_fluids', 'contact', 'fomites', 'bat'],
      prevention: ['ipc', 'safe_burial', 'contact_tracing', 'ppe', 'avoid_caves'],
      regions: {
        RWA: 'active', GNQ: 'sporadic', TZA: 'sporadic', GHA: 'sporadic', GIN: 'sporadic', UGA: 'sporadic', KEN: 'sporadic', COD: 'sporadic'
      },
      hotspots: [[-1.94, 30.06, 0.5], [1.86, 9.77, 0.4], [-1.0, 31.81, 0.35], [5.56, -0.2, 0.35], [9.51, -13.7, 0.35], [0.35, 32.6, 0.4], [-4.32, 15.31, 0.4], [-1.29, 36.82, 0.35]],
      sources: [SRC.whoMarburg, SRC.ecdcMarburg]
    },
    {
      id: 'lassa',
      name: b('حمى لاسا', 'Fièvre de Lassa'),
      agent: b('فيروس لاسا (Lassa mammarenavirus)', 'Virus Lassa (Mammarenavirus)'),
      family: b('فيروسات رملية (Arenaviridae)', 'Arenaviridae'),
      category: 'hemo',
      severity: 3,
      r0: { min: 1.0, max: 2.0, note: b('انتقال محدود بين البشر عبر السوائل', 'Transmission interhumaine limitée (liquides biologiques)') },
      cfr: { min: 1, max: 15, note: b('نحو 1% إجمالاً؛ 15–20% لدى الحالات المستشفاة', '~1 % globalement ; 15–20 % chez les cas hospitalisés') },
      incubation: b('6–21 يوماً', '6–21 jours'),
      summary: b(
        'حمى نزفية متوطنة في غرب أفريقيا ينتقلها فأر متعدد الثدي (Mastomys) عبر الطعام والماء الملوثين؛ يُقدَّر عدد الإصابات السنوية بنحو 100–300 ألف ونحو 5 آلاف وفاة. الصمم من المضاعفات الشائعة.',
        'Fièvre hémorragique endémique en Afrique de l’Ouest, transmise par le rat Mastomys via les aliments et l’eau souillés ; environ 100 000 à 300 000 cas par an et près de 5 000 décès. La surdité est une séquelle fréquente.'
      ),
      symptoms: ['fever', 'headache', 'malaise', 'sore_throat', 'vomiting', 'diarrhea', 'chest_pain', 'bleeding', 'deafness'],
      transmission: ['rodent', 'body_fluids', 'fomites', 'vertical'],
      prevention: ['rodent_control', 'food_hygiene', 'hand_hygiene', 'ipc'],
      regions: {
        NGA: 'active', SLE: 'active', LBR: 'active', GIN: 'active', BEN: 'sporadic', TGO: 'sporadic', CMR: 'sporadic', MLI: 'sporadic', SEN: 'sporadic'
      },
      hotspots: [[6.34, 5.62, 0.55], [6.45, 3.39, 0.5], [9.08, 7.49, 0.45], [7.8, 6.74, 0.4], [8.48, -13.23, 0.5], [6.3, -10.8, 0.5], [9.51, -13.7, 0.45]],
      sources: [SRC.whoLassa, SRC.ecdcLassa]
    },
    {
      id: 'nipah',
      name: b('عدوى فيروس نيباه', 'Infection à virus Nipah'),
      agent: b('فيروس نيباه (Henipavirus)', 'Virus Nipah (Henipavirus)'),
      family: b('فيروسات مخاطية (Paramyxoviridae)', 'Paramyxoviridae'),
      category: 'neuro',
      severity: 4,
      r0: { min: 0.2, max: 0.6, note: b('أقل من 1؛ الانتقال بين البشر محدود', 'Inférieur à 1 ; transmission interhumaine limitée') },
      cfr: { min: 40, max: 75, note: b('يرتفع حسب سرعة الرعاية الداعمة', 'Variable selon la prise en charge de support') },
      incubation: b('4–14 يوماً (قد تصل إلى 45)', '4–14 jours (jusqu’à 45)'),
      summary: b(
        'فيروس خفاشي المنشأ يسبب التهاب دماغ والتهاباً تنفسياً شديداً؛ الخفاش الثمري هو المستودع وعصارة النخيل الخام أبرز طرق الانتقال إلى البشر في جنوب آسيا. تفشيات متكررة في ولاية كيرالا الهندية، ولا يوجد لقاح أو علاج نوعي.',
        'Virus de chauve-souris (Pteropus) causant encéphalite et détresse respiratoire ; la sève crue de palmier est le principal véhicule vers l’humain en Asie du Sud. Flambées récurrentes au Kerala (Inde) ; ni vaccin ni traitement spécifique.'
      ),
      symptoms: ['fever', 'headache', 'drowsiness', 'encephalitis', 'dyspnea', 'myalgia', 'vomiting'],
      transmission: ['bat', 'animal', 'body_fluids', 'contact'],
      prevention: ['raw_sap', 'fruit_wash', 'avoid_sick_animals', 'ipc', 'ppe'],
      regions: { IND: 'active', BGD: 'sporadic', MYS: 'sporadic', PHL: 'sporadic' },
      hotspots: [[10.53, 76.21, 0.55], [23.81, 90.41, 0.45], [3.14, 101.69, 0.4]],
      sources: [SRC.whoNipah, SRC.ecdcNipah]
    },
    {
      id: 'mers',
      name: b('متلازمة الشرق الأوسط التنفسية (MERS)', 'Syndrome respiratoire du Moyen-Orient (MERS)'),
      agent: b('فيروس كورونا المسبب لمتلازمة الشرق الأوسط التنفسية (MERS-CoV)', 'MERS-CoV (coronavirus)'),
      family: b('فيروسات كورونا (Coronaviridae)', 'Coronaviridae'),
      category: 'resp',
      severity: 3,
      r0: { min: 0.5, max: 1.0, note: b('انتقال محدود بين البشر؛ تفشيات مستشفوية', 'Transmission interhumaine limitée ; flambées nosocomiales') },
      cfr: { min: 34, max: 36, note: b('نحو 35% بين الحالات المبلَّغ عنها', '~35 % parmi les cas notifiés') },
      incubation: b('2–14 يوماً', '2–14 jours'),
      summary: b(
        'فيروس حيواني المنشأ مستودعه الإبل العربية، يسبب منذ 2012 حالات متفرقة وموجات مستشفوية في الشرق الأوسط وأفريقيا وجنوب آسيا. الحالات شديدة غالباً لدى كبار السن وذوي الأمراض المزمنة (السكري، الفشل الكلوي).',
        'Zoonose dont le réservoir est le dromadaire ; depuis 2012, cas sporadiques et flambées nosocomiales au Moyen-Orient, en Afrique et en Asie du Sud. Formes souvent sévères chez les sujets âgés ou atteints de comorbidités (diabète, insuffisance rénale).'
      ),
      symptoms: ['fever', 'cough', 'dyspnea', 'severe_pneumonia', 'diarrhea', 'myalgia', 'headache'],
      transmission: ['camel', 'droplets_h2h', 'nosocomial', 'respiratory'],
      prevention: ['camel_safe', 'ppe', 'ipc', 'hand_hygiene', 'avoid_sick_animals'],
      regions: {
        SAU: 'active', ARE: 'active', OMN: 'active', QAT: 'active', KWT: 'active',
        YEM: 'sporadic', IRN: 'sporadic', JOR: 'sporadic', LBN: 'sporadic', TUN: 'sporadic', KOR: 'sporadic', FRA: 'sporadic', GBR: 'sporadic', USA: 'sporadic'
      },
      hotspots: [[24.71, 46.68, 0.55], [21.49, 39.19, 0.5], [24.47, 39.61, 0.45], [23.59, 58.41, 0.4], [25.29, 51.53, 0.4], [29.38, 47.99, 0.4]],
      sources: [SRC.emroMers, SRC.whoDon]
    },
    {
      id: 'polio',
      name: b('شلل الأطفال', 'Poliomyélite'),
      agent: b('فيروس شلل الأطفال (الأنماط 1–3) — البري والمشتق من اللقاح', 'Poliovirus (types 1–3) — sauvage et dérivé du vaccin'),
      family: b('فيروسات بيكورنا (Picornaviridae)', 'Picornaviridae'),
      category: 'neuro',
      severity: 3,
      r0: { min: 4, max: 7, note: b('مرتفع جداً في غياب التغطية اللقاحية', 'Très élevé sans couverture vaccinale') },
      cfr: { min: 5, max: 10, note: b('بين حالات الشلل (شلل عضلات التنفس)', 'Parmi les formes paralytiques (paralysie respiratoire)') },
      incubation: b('7–21 يوماً (3–35)', '7–21 jours (3–35)'),
      summary: b(
        'فيروس معوي شديد العدوى ينتقل بالطعام والماء الملوثين وقد يغزو الجهاز العصبي مسبباً شللاً رخواً دائماً. الفيروس البري ما زال متوطناً في أفغانستان وباكستان، بينما تنتشر سلالات مشتقة من اللقاح في أفريقيا واليمن.',
        'Entérovirus très contagieux (voie féco-orale) pouvant envahir le système nerveux et causer une paralysie flasque définitive. Le poliovirus sauvage persiste en Afghanistan et au Pakistan ; des souches dérivées du vaccin circulent en Afrique et au Yémen.'
      ),
      symptoms: ['fever', 'sore_throat', 'headache', 'vomiting', 'meningitis', 'paralysis'],
      transmission: ['fecal_oral', 'food', 'water', 'contact'],
      prevention: ['vaccination', 'sanit', 'hand_hygiene', 'contact_tracing'],
      regions: {
        AFG: 'endemic', PAK: 'endemic',
        YEM: 'outbreak', SOM: 'outbreak', NGA: 'outbreak', COD: 'outbreak', ETH: 'outbreak', SSD: 'outbreak', SDN: 'outbreak', TCD: 'outbreak', NER: 'outbreak', MLI: 'outbreak', BFA: 'outbreak', CMR: 'outbreak', CAF: 'outbreak', AGO: 'outbreak', ZMB: 'outbreak', MOZ: 'outbreak', MDG: 'outbreak', BEN: 'outbreak', CIV: 'outbreak', GIN: 'outbreak', SLE: 'outbreak', LBR: 'outbreak', PSE: 'outbreak'
      },
      hotspots: [[34.53, 69.17, 0.55], [31.55, 74.34, 0.55], [33.68, 73.05, 0.5], [15.37, 44.19, 0.5], [2.05, 45.32, 0.45], [12.13, 15.06, 0.45], [13.51, 2.11, 0.45], [4.39, 18.56, 0.4], [6.45, 3.39, 0.45], [-4.32, 15.31, 0.45], [9.03, 38.74, 0.4], [-18.88, 47.51, 0.4], [31.5, 34.47, 0.4]],
      sources: [SRC.whoPolio, SRC.ecdcPolio]
    },
    {
      id: 'rabies',
      name: b('داء الكلب', 'Rage'),
      agent: b('فيروس الكلب (Lyssavirus)', 'Virus de la rage (Lyssavirus)'),
      family: b('فيروسات كلبية (Rhabdoviridae)', 'Rhabdoviridae'),
      category: 'neuro',
      severity: 4,
      r0: { na: true, note: b('لا ينتقل بين البشر؛ يُكتسب بعضّة أو خدش حيوان مصاب', 'Pas de transmission interhumaine ; acquis par morsure ou griffure d’un animal infecté') },
      cfr: { min: 99, max: 100, note: b('نحو 100% بعد بدء الأعراض؛ الوقاية شبه كاملة إذا بدأ التطعيم مبكراً بعد التعرض', '~100 % dès l’apparition des symptômes ; prévention quasi totale si la prophylaxie post-exposition est précoce') },
      incubation: b('1–3 أشهر (من أسبوع إلى سنة)', '1–3 mois (d’une semaine à un an)'),
      summary: b(
        'مرض فيروسي عصبي مميت دائماً بعد ظهور الأعراض، لكنه قابل للوقاية بنسبة تقارب 100% بغسل الجرح فوراً وإعطاء اللقاح (مع الغلوبولين المناعي عند اللزوم). الكلاب مسؤولة عن أكثر من 99% من وفيات البشر، معظمها في آسيا وأفريقيا.',
        'Encéphalite virale toujours mortelle une fois déclarée, mais évitable à près de 100 % par le lavage immédiat de la plaie et la vaccination (avec immunoglobulines si indiquées). Les chiens causent plus de 99 % des décès humains, surtout en Asie et en Afrique.'
      ),
      symptoms: ['fever', 'paresthesia', 'hydrophobia', 'drowsiness', 'paralysis', 'headache', 'malaise'],
      transmission: ['bite', 'animal', 'body_fluids'],
      prevention: ['wound_wash', 'pep', 'dog_vaccination', 'vaccination'],
      regions: {
        IND: 'endemic', PAK: 'endemic', BGD: 'endemic', AFG: 'endemic', NPL: 'endemic', MMR: 'endemic', CHN: 'endemic', IDN: 'endemic', PHL: 'endemic', VNM: 'endemic', KHM: 'endemic', LAO: 'endemic', THA: 'endemic', IRN: 'endemic', IRQ: 'endemic', EGY: 'endemic', SDN: 'endemic', ETH: 'endemic', NGA: 'endemic', KEN: 'endemic', TZA: 'endemic', UGA: 'endemic', COD: 'endemic', ZAF: 'endemic', ZWE: 'endemic', ZMB: 'endemic', MOZ: 'endemic', CMR: 'endemic', GHA: 'endemic', CIV: 'endemic', SEN: 'endemic', MLI: 'endemic', NER: 'endemic', TCD: 'endemic', SOM: 'endemic', AGO: 'endemic', MAR: 'endemic', DZA: 'endemic', TUN: 'endemic', LBY: 'endemic',
        BRA: 'endemic', BOL: 'endemic', PER: 'endemic', HTI: 'endemic', DOM: 'endemic', GTM: 'endemic', HND: 'endemic', SLV: 'endemic', MEX: 'endemic', COL: 'endemic', VEN: 'endemic', ECU: 'endemic', PRY: 'endemic', SAU: 'endemic', YEM: 'endemic',
        ARE: 'sporadic', QAT: 'sporadic', KWT: 'sporadic', JOR: 'sporadic', LBN: 'sporadic', TUR: 'sporadic', RUS: 'sporadic'
      },
      hotspots: [[28.61, 77.21, 0.55], [24.86, 67.01, 0.5], [23.81, 90.41, 0.5], [-6.21, 106.85, 0.5], [14.6, 120.98, 0.5], [21.03, 105.85, 0.45], [9.03, 38.74, 0.45], [6.52, 3.38, 0.45], [30.04, 31.24, 0.45], [-1.29, 36.82, 0.4], [-16.5, -68.13, 0.4], [18.54, -72.34, 0.4], [33.57, -7.59, 0.4]],
      sources: [SRC.whoRabies, SRC.ecdcRabies]
    },
    {
      id: 'norovirus',
      name: b('نوروفيروس', 'Norovirus'),
      agent: b('نوروفيروس (Caliciviridae)', 'Norovirus (Caliciviridae)'),
      family: b('فيروسات كأسية (Caliciviridae)', 'Caliciviridae'),
      category: 'enteric',
      severity: 1,
      r0: { min: 2, max: 3, note: b('مرتفع في الأماكن المغلقة المكتظة', 'Élevé en collectivité fermée') },
      cfr: { min: 0, max: 0.01, note: b('ضئيل جداً؛ الخطر من الجفاف لدى الضعفاء', 'Infime ; risque de déshydratation chez les personnes fragiles') },
      incubation: b('12–48 ساعة', '12–48 heures'),
      summary: b(
        'السبب الأول لالتهاب المعدة والأمعاء الحاد عالمياً (القيء الشتوي)؛ شديد العدوى ومقاوم للكحول، ينتشر في المدارس والمستشفيات ودور الرعاية والسفن السياحية. يشفى عادة خلال 1–3 أيام.',
        'Première cause de gastro-entérite aiguë dans le monde (« vomissements de l’hiver ») ; très contagieux et résistant à l’alcool, il sévit en écoles, hôpitaux, EHPAD et navires de croisière. Guérison habituelle en 1–3 jours.'
      ),
      symptoms: ['vomiting', 'watery_diarrhea', 'nausea', 'stomach_cramps', 'low_fever', 'myalgia', 'headache'],
      transmission: ['fecal_oral', 'food', 'water', 'fomites', 'contact'],
      prevention: ['hand_hygiene', 'bleach', 'food_hygiene', 'stay_home', 'safe_food_water'],
      regions: {
        USA: 'endemic', CAN: 'endemic', MEX: 'endemic', BRA: 'endemic', ARG: 'endemic', GBR: 'endemic', FRA: 'endemic', DEU: 'endemic', ESP: 'endemic', ITA: 'endemic', NLD: 'endemic', POL: 'endemic', SWE: 'endemic', RUS: 'endemic', TUR: 'endemic',
        EGY: 'endemic', SAU: 'endemic', ZAF: 'endemic', NGA: 'endemic', KEN: 'endemic', IND: 'endemic', BGD: 'endemic', CHN: 'endemic', JPN: 'endemic', KOR: 'endemic', IDN: 'endemic', PHL: 'endemic', VNM: 'endemic', THA: 'endemic', AUS: 'endemic', NZL: 'endemic', DZA: 'endemic', MAR: 'endemic', TUN: 'endemic'
      },
      hotspots: [[51.51, -0.13, 0.45], [40.71, -74.01, 0.45], [35.68, 139.69, 0.45], [48.86, 2.35, 0.45], [-33.87, 151.21, 0.4], [43.65, -79.38, 0.4], [1.35, 103.82, 0.4], [31.23, 121.47, 0.4], [30.04, 31.24, 0.35]],
      sources: [SRC.ecdcNorovirus, SRC.whoDon]
    },
    {
      id: 'westnile',
      name: b('حمى غرب النيل', 'Fièvre du Nil occidental'),
      agent: b('فيروس غرب النيل (WNV)', 'Virus du Nil occidental (WNV)'),
      family: b('فيروسات مصفرة (Flaviviridae)', 'Flaviviridae'),
      category: 'vector',
      severity: 2,
      r0: { min: 1.5, max: 4, note: b('تقديرات؛ يعتمد على كثافة الكيولكس والطيور المستودعة', 'Estimations ; dépend de Culex et des oiseaux réservoirs') },
      cfr: { min: 0, max: 10, note: b('أقل من 1% إجمالاً؛ نحو 10% في الأشكال العصبية الغازية', 'Moins de 1 % globalement ; ~10 % dans les formes neuro-invasives') },
      incubation: b('3–14 يوماً', '3–14 jours'),
      summary: b(
        'فيروس ينتقل من الطيور إلى الإنسان بلدغ بعوض الكيولكس؛ 80% من الإصابات بلا أعراض، ونحو 1% تتطور إلى التهاب سحايا أو دماغ أو شلل رخو. شهدت أوروبا وأمريكا الشمالية مواسم مرتفعة النشاط مؤخراً.',
        'Arbovirose transmise par les moustiques Culex à partir des oiseaux ; 80 % des infections asymptomatiques, ~1 % évoluent en méningo-encéphalite ou paralysie flasque. Saisons récentes très actives en Europe et en Amérique du Nord.'
      ),
      symptoms: ['fever', 'headache', 'fatigue', 'myalgia', 'rash', 'lymphadenopathy', 'meningitis', 'encephalitis'],
      transmission: ['culex', 'blood', 'vertical'],
      prevention: ['mosquito_control', 'repellent', 'long_clothing'],
      regions: {
        ITA: 'active', ESP: 'active', GRC: 'active', FRA: 'active', ROU: 'active', HUN: 'active', SRB: 'active', ISR: 'active', USA: 'active', CAN: 'active', DEU: 'active',
        EGY: 'endemic', SEN: 'endemic', NGA: 'endemic', ZAF: 'endemic', TUN: 'endemic', DZA: 'endemic', MAR: 'endemic', IND: 'endemic', PAK: 'endemic', IRN: 'endemic', IRQ: 'endemic', TUR: 'endemic', MEX: 'endemic', COL: 'endemic', VEN: 'endemic', BRA: 'endemic', ARG: 'endemic', RUS: 'endemic', KAZ: 'endemic'
      },
      hotspots: [[41.9, 12.5, 0.5], [37.39, -5.98, 0.45], [40.42, -3.7, 0.45], [37.98, 23.73, 0.45], [44.43, 26.1, 0.45], [40.71, -74.01, 0.45], [38.58, -121.49, 0.4], [34.05, -118.24, 0.4], [30.04, 31.24, 0.4], [28.61, 77.21, 0.35], [-26.2, 28.05, 0.35]],
      sources: [SRC.whoWestNile, SRC.ecdcWestNile]
    },
    {
      id: 'oropouche',
      name: b('حمى أوروبوش', 'Fièvre d’Oropouche'),
      agent: b('فيروس أوروبوش (Orthobunyavirus oropoucheense)', 'Virus Oropouche (Orthobunyavirus)'),
      family: b('فيروسات بونيا (Peribunyaviridae)', 'Peribunyaviridae'),
      category: 'vector',
      severity: 2,
      r0: { min: 1.5, max: 3, note: b('تقديرات أولية؛ ينتقل بلدغ الحشرات القارضة الدقيقة', 'Estimations préliminaires ; vecteur : moucherons Culicoides') },
      cfr: { min: 0, max: 1, note: b('منخفض جداً؛ سُجّلت أولى الوفيات المؤكدة عام 2024', 'Très faible ; premiers décès confirmés en 2024') },
      incubation: b('3–8 أيام', '3–8 jours'),
      summary: b(
        'فيروس مستوطن في غابات الأمازون ينتقل بحشرات الكوليكويدات الدقيقة؛ تفشى بقوة في البراز وبوليفيا وكوبا عام 2024، مع أول وفيات مؤكدة وإمكانية انتقال عمودي من الأم إلى الجنين.',
        'Virus endémique des forêts amazoniennes transmis par de minuscules moucherons (Culicoides) ; forte flambée au Brésil, en Bolivie et à Cuba en 2024, avec premiers décès confirmés et transmission verticale possible.'
      ),
      symptoms: ['fever', 'severe_headache', 'myalgia', 'severe_joint_pain', 'chills', 'nausea', 'vomiting', 'meningitis'],
      transmission: ['midge', 'mosquito', 'vertical'],
      prevention: ['repellent', 'long_clothing', 'mosquito_control'],
      regions: {
        BRA: 'outbreak', PER: 'outbreak', BOL: 'outbreak', CUB: 'outbreak', COL: 'active', ECU: 'active', ESP: 'sporadic', ITA: 'sporadic', DEU: 'sporadic'
      },
      hotspots: [[-3.1, -60.0, 0.5], [-9.97, -67.8, 0.45], [-12.05, -77.04, 0.45], [-16.5, -68.13, 0.45], [23.11, -82.37, 0.45], [4.71, -74.07, 0.4]],
      sources: [SRC.pahoOropouche, SRC.whoDon]
    },
    {
      id: 'cchf',
      name: b('حمى القرم-الكونغو النزفية', 'Fièvre hémorragique de Crimée-Congo'),
      agent: b('فيروس حمى القرم-الكونغو النزفية (CCHFV)', 'Virus CCHF (Nairovirus)'),
      family: b('فيروسات نايرو (Nairoviridae)', 'Nairoviridae'),
      category: 'hemo',
      severity: 3,
      r0: { min: 1.0, max: 2.0, note: b('محدود؛ عبر الدم والسوائل في المستشفيات والذبح', 'Limité ; via le sang et les liquides (soins, abattage)') },
      cfr: { min: 10, max: 40, note: b('10–40% حسب سرعة التشخيص والرعاية الداعمة', '10–40 % selon la précocité du diagnostic et du support') },
      incubation: b('1–3 أيام بعد لدغة القراد؛ 5–6 أيام بعد ملامسة الدم', '1–3 jours après piqûre de tique ; 5–6 jours après contact sanguin'),
      summary: b(
        'حمى نزفية منقولة بالقراد (Hyalomma) مستوطنة في إفريقيا والبلقان والشرق الأوسط وآسيا، تزداد مع الاحترار وتغيّر استخدام الأراضي. الذبح المنزلي والانتقالات المستشفوية أبرز مصادرها.',
        'Fièvre hémorragique transmise par les tiques Hyalomma, endémique en Afrique, dans les Balkans, au Moyen-Orient et en Asie, en expansion avec le réchauffement. L’abattage domestique et les transmissions nosocomiales en sont les principales sources.'
      ),
      symptoms: ['fever', 'myalgia', 'headache', 'vomiting', 'diarrhea', 'abdominal_pain', 'petechiae', 'bleeding'],
      transmission: ['tick', 'animal', 'body_fluids', 'nosocomial'],
      prevention: ['tick_check', 'long_clothing', 'repellent', 'ppe', 'ipc'],
      regions: {
        TUR: 'active', IRN: 'active', IRQ: 'active', AFG: 'active', PAK: 'active', KAZ: 'active',
        RUS: 'endemic', UZB: 'endemic', TJK: 'endemic', TKM: 'endemic', CHN: 'endemic', OMN: 'endemic', SAU: 'endemic', ZAF: 'endemic', UGA: 'endemic', TZA: 'endemic', SDN: 'endemic', NGA: 'endemic', BGR: 'endemic', IND: 'endemic',
        ESP: 'sporadic', GRC: 'sporadic'
      },
      hotspots: [[34.53, 69.17, 0.5], [29.61, 52.53, 0.45], [33.31, 44.36, 0.45], [39.93, 32.86, 0.45], [33.68, 73.05, 0.45], [43.24, 76.9, 0.4], [30.28, 59.0, 0.35], [40.41, 49.87, 0.35]],
      sources: [SRC.whoCchf, SRC.ecdcCchf]
    }
  ];

  /* Destination hubs of the illustrative transmission simulation: [lat, lon] */
  var hubs = [
    [51.51, -0.13], [48.86, 2.35], [40.42, -3.70], [52.52, 13.40], [41.90, 12.50], [41.01, 28.98], [55.76, 37.62], [59.33, 18.07],
    [33.57, -7.59], [36.75, 3.06], [36.81, 10.18], [30.04, 31.24], [24.71, 46.68], [25.20, 55.27], [25.29, 51.53], [35.69, 51.39],
    [14.72, -17.47], [6.52, 3.38], [9.03, 38.74], [-1.29, 36.82], [-4.32, 15.31], [-26.20, 28.05],
    [28.61, 77.21], [19.08, 72.88], [24.86, 67.01], [23.81, 90.41], [13.76, 100.50], [1.35, 103.82], [-6.21, 106.85], [14.60, 120.98], [39.90, 116.41], [31.23, 121.47], [22.32, 114.17], [37.57, 126.98], [35.68, 139.69],
    [-33.87, 151.21], [-36.85, 174.76],
    [43.65, -79.38], [40.71, -74.01], [25.76, -80.19], [19.43, -99.13], [4.71, -74.07], [-12.05, -77.04], [-23.55, -46.63], [-34.60, -58.38], [-33.45, -70.67]
  ];

  window.VIRUS_DATA = { viruses: viruses, hubs: hubs };
})();
