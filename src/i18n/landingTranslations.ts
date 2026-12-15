export type SupportedLang =
  | 'en'
  | 'ja'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ko'
  | 'zh'
  | 'fil'
  | 'nl'
  | 'sv'
  | 'id'
  | 'vi'
  | 'th';

export interface LanguageResolution {
  lang: SupportedLang;
  locale: string;
  nativeName: string;
}

export interface LandingCopy {
  navHowItWorks: string;
  navFeatures: string;
  navBudgets: string;
  getStarted: string;
  connecting: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  getStartedGoogle: string;
  signingInGoogle: string;
  exploreMantel: string;
  snowHint: string;
  howKicker: string;
  howTitle: string;
  step1Title: string;
  step1Body: string;
  step2Title: string;
  step2Body: string;
  step3Title: string;
  step3Body: string;
  feat1Title: string;
  feat1Body: string;
  feat2Title: string;
  feat2Body: string;
  feat3Title: string;
  feat3Body: string;
  feat4Title: string;
  feat4Body: string;
  budgetLineSuffix: string;
  ctaTitle: string;
  ctaBody: string;
  connectingGoogle: string;
  footerRights: string;
  footerTagline: string;
  countdownTitle: string;
  merryChristmas: string;
  christmasDayBanner: string;
  locationSynced: string;
  localClock: string;
  allowLocation: string;
  updateLocation: string;
  locating: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  locationUnsupported: string;
  locationDenied: string;
  locationError: string;
  stockingHint: string;
  swirlSnow: string;
  naughtyOrNiceTitle: string;
  naughtyOrNiceSubtitle: string;
  totalVisitorsLabel: string;
  tryNamePlaceholder: string;
  zoomTagLabel: string;
  zoomFullLabel: string;
}

export const LANGUAGE_OPTIONS: Array<LanguageResolution> = [
  { lang: 'en', locale: 'en-US', nativeName: 'English' },
  { lang: 'ja', locale: 'ja-JP', nativeName: '日本語' },
  { lang: 'es', locale: 'es-ES', nativeName: 'Español' },
  { lang: 'fr', locale: 'fr-FR', nativeName: 'Français' },
  { lang: 'de', locale: 'de-DE', nativeName: 'Deutsch' },
  { lang: 'it', locale: 'it-IT', nativeName: 'Italiano' },
  { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  { lang: 'ko', locale: 'ko-KR', nativeName: '한국어' },
  { lang: 'zh', locale: 'zh-CN', nativeName: '中文' },
  { lang: 'fil', locale: 'fil-PH', nativeName: 'Filipino' },
  { lang: 'nl', locale: 'nl-NL', nativeName: 'Nederlands' },
  { lang: 'sv', locale: 'sv-SE', nativeName: 'Svenska' },
  { lang: 'id', locale: 'id-ID', nativeName: 'Bahasa Indonesia' },
  { lang: 'vi', locale: 'vi-VN', nativeName: 'Tiếng Việt' },
  { lang: 'th', locale: 'th-TH', nativeName: 'ไทย' },
];

const EXACT_TZ_MAP: Record<string, LanguageResolution> = {
  'Asia/Tokyo': { lang: 'ja', locale: 'ja-JP', nativeName: '日本語' },
  'Asia/Seoul': { lang: 'ko', locale: 'ko-KR', nativeName: '한국어' },
  'Asia/Shanghai': { lang: 'zh', locale: 'zh-CN', nativeName: '中文' },
  'Asia/Chongqing': { lang: 'zh', locale: 'zh-CN', nativeName: '中文' },
  'Asia/Harbin': { lang: 'zh', locale: 'zh-CN', nativeName: '中文' },
  'Asia/Urumqi': { lang: 'zh', locale: 'zh-CN', nativeName: '中文' },
  'Asia/Taipei': { lang: 'zh', locale: 'zh-TW', nativeName: '中文' },
  'Asia/Hong_Kong': { lang: 'zh', locale: 'zh-HK', nativeName: '中文' },
  'Asia/Macau': { lang: 'zh', locale: 'zh-MO', nativeName: '中文' },
  'Asia/Manila': { lang: 'fil', locale: 'fil-PH', nativeName: 'Filipino' },
  'Asia/Jakarta': { lang: 'id', locale: 'id-ID', nativeName: 'Bahasa Indonesia' },
  'Asia/Makassar': { lang: 'id', locale: 'id-ID', nativeName: 'Bahasa Indonesia' },
  'Asia/Jayapura': { lang: 'id', locale: 'id-ID', nativeName: 'Bahasa Indonesia' },
  'Asia/Ho_Chi_Minh': { lang: 'vi', locale: 'vi-VN', nativeName: 'Tiếng Việt' },
  'Asia/Saigon': { lang: 'vi', locale: 'vi-VN', nativeName: 'Tiếng Việt' },
  'Asia/Bangkok': { lang: 'th', locale: 'th-TH', nativeName: 'ไทย' },
  'Asia/Singapore': { lang: 'en', locale: 'en-SG', nativeName: 'English' },
  'America/Buenos_Aires': { lang: 'es', locale: 'es-AR', nativeName: 'Español' },
  'Europe/Paris': { lang: 'fr', locale: 'fr-FR', nativeName: 'Français' },
  'Europe/Brussels': { lang: 'nl', locale: 'nl-BE', nativeName: 'Nederlands' },
  'Europe/Luxembourg': { lang: 'fr', locale: 'fr-LU', nativeName: 'Français' },
  'Europe/Monaco': { lang: 'fr', locale: 'fr-MC', nativeName: 'Français' },
  'Europe/Berlin': { lang: 'de', locale: 'de-DE', nativeName: 'Deutsch' },
  'Europe/Vienna': { lang: 'de', locale: 'de-AT', nativeName: 'Deutsch' },
  'Europe/Zurich': { lang: 'de', locale: 'de-CH', nativeName: 'Deutsch' },
  'Europe/Madrid': { lang: 'es', locale: 'es-ES', nativeName: 'Español' },
  'Atlantic/Canary': { lang: 'es', locale: 'es-ES', nativeName: 'Español' },
  'Europe/Rome': { lang: 'it', locale: 'it-IT', nativeName: 'Italiano' },
  'Europe/Lisbon': { lang: 'pt', locale: 'pt-PT', nativeName: 'Português' },
  'Atlantic/Azores': { lang: 'pt', locale: 'pt-PT', nativeName: 'Português' },
  'Atlantic/Madeira': { lang: 'pt', locale: 'pt-PT', nativeName: 'Português' },
  'Europe/Amsterdam': { lang: 'nl', locale: 'nl-NL', nativeName: 'Nederlands' },
  'Europe/Stockholm': { lang: 'sv', locale: 'sv-SE', nativeName: 'Svenska' },
  'Europe/London': { lang: 'en', locale: 'en-GB', nativeName: 'English' },
  'Europe/Dublin': { lang: 'en', locale: 'en-IE', nativeName: 'English' },
  'America/Montreal': { lang: 'fr', locale: 'fr-CA', nativeName: 'Français' },
  'America/Toronto': { lang: 'en', locale: 'en-CA', nativeName: 'English' },
  'America/Vancouver': { lang: 'en', locale: 'en-CA', nativeName: 'English' },
  'America/Sao_Paulo': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Rio_Branco': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Manaus': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Fortaleza': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Recife': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Belem': { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' },
  'America/Mexico_City': { lang: 'es', locale: 'es-MX', nativeName: 'Español' },
  'America/Cancun': { lang: 'es', locale: 'es-MX', nativeName: 'Español' },
  'America/Monterrey': { lang: 'es', locale: 'es-MX', nativeName: 'Español' },
  'America/Tijuana': { lang: 'es', locale: 'es-MX', nativeName: 'Español' },
  'America/Bogota': { lang: 'es', locale: 'es-CO', nativeName: 'Español' },
  'America/Lima': { lang: 'es', locale: 'es-PE', nativeName: 'Español' },
  'America/Santiago': { lang: 'es', locale: 'es-CL', nativeName: 'Español' },
  'America/Caracas': { lang: 'es', locale: 'es-VE', nativeName: 'Español' },
  'America/Havana': { lang: 'es', locale: 'es-CU', nativeName: 'Español' },
  'America/Guatemala': { lang: 'es', locale: 'es-GT', nativeName: 'Español' },
  'America/Costa_Rica': { lang: 'es', locale: 'es-CR', nativeName: 'Español' },
  'America/Panama': { lang: 'es', locale: 'es-PA', nativeName: 'Español' },
  'America/Montevideo': { lang: 'es', locale: 'es-UY', nativeName: 'Español' },
  'America/Asuncion': { lang: 'es', locale: 'es-PY', nativeName: 'Español' },
  'America/La_Paz': { lang: 'es', locale: 'es-BO', nativeName: 'Español' },
  'America/Santo_Domingo': { lang: 'es', locale: 'es-DO', nativeName: 'Español' },
  'America/Puerto_Rico': { lang: 'es', locale: 'es-PR', nativeName: 'Español' },
};

export function resolveLanguageFromTimeZone(tz: string): LanguageResolution {
  if (EXACT_TZ_MAP[tz]) return EXACT_TZ_MAP[tz];

  if (tz.startsWith('America/Argentina/')) {
    return { lang: 'es', locale: 'es-AR', nativeName: 'Español' };
  }
  if (tz.startsWith('Brazil/')) {
    return { lang: 'pt', locale: 'pt-BR', nativeName: 'Português' };
  }
  if (tz.startsWith('Mexico/')) {
    return { lang: 'es', locale: 'es-MX', nativeName: 'Español' };
  }
  if (tz.startsWith('Japan')) {
    return { lang: 'ja', locale: 'ja-JP', nativeName: '日本語' };
  }
  if (tz.startsWith('Australia/')) {
    return { lang: 'en', locale: 'en-AU', nativeName: 'English' };
  }
  if (tz.startsWith('Pacific/Auckland')) {
    return { lang: 'en', locale: 'en-NZ', nativeName: 'English' };
  }
  if (tz.startsWith('America/')) {
    return { lang: 'en', locale: 'en-US', nativeName: 'English' };
  }

  return { lang: 'en', locale: 'en-US', nativeName: 'English' };
}

export const LANDING_TRANSLATIONS: Record<SupportedLang, LandingCopy> = {
  en: {
    navHowItWorks: 'How It Works',
    navFeatures: 'Features',
    navBudgets: 'Budget Tiers',
    getStarted: 'Get Started',
    connecting: 'Connecting...',
    heroKicker: 'Micro-Gifting Organizer · Flexible Custom & Quick Budget Caps',
    heroTitle: 'Thoughtful stocking stuffers, matched to every person on your mantel.',
    heroSubtitle:
      'Hang custom 3D knit stockings for family and friends, trade playful vibe prompts instead of generic wishlists, shield secret surprises, and generate non-cliché micro-gifts under budget.',
    getStartedGoogle: 'Get Started with Google',
    signingInGoogle: 'Signing in with Google...',
    exploreMantel: 'Explore the Mantel',
    snowHint: 'Move your cursor or click anywhere in the snow to swirl crystals around the hearth.',
    howKicker: 'How It Works',
    howTitle: 'Built for thoughtful, under-budget surprises.',
    step1Title: 'Sign in & Hang Your Stockings',
    step1Body:
      'Create your account with Google, customize your own knit pattern and yarn colors, and add each friend or family member to your 3D walnut mantel.',
    step2Title: 'Answer Playful Vibe Prompts',
    step2Body:
      'Capture nostalgic candies, weird tiny gadgets, and cozy rituals instead of rigid links—then match gifts directly to each recipient’s micro-budget.',
    step3Title: 'Match, Claim & Check Off',
    step3Body:
      'Let Gemini suggest 5 non-cliché ideas under your target budget, tuck secret ideas inside any stocking with Spoiler Shield on, and track purchases in My Elf Bag.',
    feat1Title: 'Procedural 3D Knit Mantel',
    feat1Body:
      'Click any stocking on the mantel to glide nearer with a warm golden highlight and browse its list right inside the scene.',
    feat2Title: 'Spoiler Shield & Secret Notes',
    feat2Body:
      'Automatically masks claimed status and secret elf notes on your own stocking, with a one-click Recipient View toggle for others.',
    feat3Title: 'Gemini Stuffer Matcher',
    feat3Body:
      'Feeds hobbies, vibe prompt answers, and strict budget caps into Gemini for 5 creative, gift-worthy micro-ideas.',
    feat4Title: 'My Elf Bag Tracker',
    feat4Body:
      'Rolls up every claimed gift across recipients, compares total spent vs. target caps, and copies a clean shopping checklist.',
    budgetLineSuffix: 'OR CUSTOM AMOUNT PER STUFFER',
    ctaTitle: 'Ready to set up your holiday mantel?',
    ctaBody:
      'Sign in with Google to create your account, customize your first knit stocking, and start building your Secret Santa circle.',
    connectingGoogle: 'Connecting Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Thoughtful micro-gifts wrapped under your target budget.',
    countdownTitle: 'Countdown to Christmas',
    merryChristmas: 'Merry Christmas',
    christmasDayBanner: "It's Christmas Day!",
    locationSynced: 'Location synced',
    localClock: 'Local clock',
    allowLocation: 'Allow Location',
    updateLocation: 'Update Location',
    locating: 'Locating...',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    locationUnsupported: 'Location services are unavailable in this browser; using device clock.',
    locationDenied:
      'Location permission was blocked. Allow location in your browser address bar to sync by coordinates, or continue with your device clock.',
    locationError: 'Could not pinpoint coordinates right now. Showing your device timezone instead.',
    stockingHint: 'Move or click to swirl snow',
    swirlSnow: 'Swirl Snow',
    naughtyOrNiceTitle: "Who's Naughty or Nice?",
    naughtyOrNiceSubtitle:
      'Santa is checking the list twice before Christmas Eve—hang your stocking and leave a thoughtful surprise.',
    totalVisitorsLabel: 'Total Holiday Visitors',
    tryNamePlaceholder: 'Try your name on the tag...',
    zoomTagLabel: 'Zoom Tag',
    zoomFullLabel: 'Full View',
  },
  ja: {
    navHowItWorks: '使い方',
    navFeatures: '主な機能',
    navBudgets: '予算設定',
    getStarted: 'はじめる',
    connecting: '接続中...',
    heroKicker: 'マイクロギフト整理アプリ · 自由設定＆クイック予算上限',
    heroTitle: '大切な人それぞれの好みに合わせた、心のこもったクリスマスギフトを。',
    heroSubtitle:
      '家族や友人の3Dニット靴下をマントルに飾り、遊び心のある質問で好みを共有。ネタバレ防止シールドや予算内のAIギフト提案で、楽しくプレゼント選びができます。',
    getStartedGoogle: 'Googleで始める',
    signingInGoogle: 'Googleでサインイン中...',
    exploreMantel: 'マントルを見る',
    snowHint: 'カーソルを動かすか画面をクリックすると、雪の結晶が舞い上がります。',
    howKicker: '使い方',
    howTitle: '予算内で喜ばれるサプライズを簡単に。',
    step1Title: 'ログインして靴下を飾る',
    step1Body:
      'Googleアカウントで登録し、編み模様や毛糸の色をカスタマイズ。家族や友人の靴下を3Dウォールナットマントルに追加しましょう。',
    step2Title: '楽しい質問に答える',
    step2Body:
      '懐かしいお菓子やちょっと変わった小物、お気に入りの過ごし方などを記録して、それぞれの予算に合うヒントを集めます。',
    step3Title: 'AI提案・担当決め・買い物管理',
    step3Body:
      'Geminiが予算内のユニークなギフトを5つ提案。ネタバレ防止機能で秘密のメモを守りながら、エルフバッグで購入リストを管理できます。',
    feat1Title: '3Dニットマントル',
    feat1Body:
      '靴下をクリックするとカメラが近づき、シーン内のリストをそのまま確認できます。',
    feat2Title: 'ネタバレ防止＆秘密メモ',
    feat2Body:
      '自分の靴下の担当状況や秘密のメモを自動で非表示にし、サプライズを守ります。',
    feat3Title: 'Geminiギフト提案',
    feat3Body:
      '趣味や質問への回答、予算上限をもとに、センスの良いマイクロギフトを5件生成します。',
    feat4Title: 'エルフバッグ管理',
    feat4Body:
      '全員分の担当ギフトと合計金額を一覧で集計し、買い物リストをワンクリックでコピーできます。',
    budgetLineSuffix: 'または1つあたりの自由な金額を設定',
    ctaTitle: 'ホリデーマントルの準備はできましたか？',
    ctaBody:
      'Googleでサインインしてアカウントを作成し、最初のニット靴下をカスタマイズしてSecret Santaを始めましょう。',
    connectingGoogle: 'Googleに接続中...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · 目標予算内で贈る小さなサプライズ。',
    countdownTitle: 'クリスマスまであと',
    merryChristmas: 'メリークリスマス',
    christmasDayBanner: '今日はクリスマスです！',
    locationSynced: '位置情報同期済み',
    localClock: 'ローカル時刻',
    allowLocation: '位置情報を許可',
    updateLocation: '位置情報を更新',
    locating: '取得中...',
    days: '日',
    hours: '時間',
    minutes: '分',
    seconds: '秒',
    locationUnsupported: 'このブラウザでは位置情報を利用できないため、端末の時計を表示しています。',
    locationDenied:
      '位置情報の許可がブロックされました。ブラウザの設定から許可すると現在地の時刻と言語に同期します。',
    locationError: '現在地を取得できませんでした。端末のタイムゾーンを表示しています。',
    stockingHint: '動かしたりクリックで雪が舞います',
    swirlSnow: '雪を舞わせる',
    naughtyOrNiceTitle: 'よい子かな？それとも…？',
    naughtyOrNiceSubtitle:
      'サンタがクリスマスイブに向けてリストを二度確認中。靴下を飾って、心のこもったサプライズを贈りましょう。',
    totalVisitorsLabel: '累計訪問者数',
    tryNamePlaceholder: 'タグに名前を入れてみる...',
    zoomTagLabel: 'タグを拡大',
    zoomFullLabel: '全体表示',
  },
  es: {
    navHowItWorks: 'Cómo Funciona',
    navFeatures: 'Funciones',
    navBudgets: 'Presupuestos',
    getStarted: 'Comenzar',
    connecting: 'Conectando...',
    heroKicker: 'Organizador de Micro-Regalos · Presupuestos Rápidos o Personalizados',
    heroTitle: 'Detalles navideños pensados para cada persona en tu chimenea.',
    heroSubtitle:
      'Cuelga medias tejidas en 3D para familia y amigos, comparte pistas divertidas en lugar de listas aburridas, oculta sorpresas secretas y genera ideas originales bajo presupuesto.',
    getStartedGoogle: 'Comenzar con Google',
    signingInGoogle: 'Iniciando sesión con Google...',
    exploreMantel: 'Explorar la Chimenea',
    snowHint: 'Mueve el cursor o haz clic en la nieve para hacer girar los copos.',
    howKicker: 'Cómo Funciona',
    howTitle: 'Diseñado para sorpresas especiales dentro del presupuesto.',
    step1Title: 'Inicia sesión y cuelga tus medias',
    step1Body:
      'Crea tu cuenta con Google, personaliza el tejido y los colores de lana, y añade a cada amigo o familiar a tu repisa 3D.',
    step2Title: 'Responde pistas divertidas',
    step2Body:
      'Guarda dulces nostálgicos, pequeños inventos y gustos acogedores para encontrar detalles que encajen con el presupuesto de cada persona.',
    step3Title: 'Combina, reserva y organiza',
    step3Body:
      'Deja que Gemini sugiera 5 ideas creativas bajo tu límite, añade notas secretas con el escudo anti-spoilers y controla tus compras.',
    feat1Title: 'Chimenea 3D Interactiva',
    feat1Body:
      'Haz clic en cualquier media para acercarte y revisar su lista directamente en la escena.',
    feat2Title: 'Escudo Anti-Spoilers',
    feat2Body:
      'Oculta automáticamente los regalos reservados y notas secretas en tu propia media.',
    feat3Title: 'Sugerencias con Gemini',
    feat3Body:
      'Combina pasatiempos, pistas y presupuesto máximo para generar 5 ideas originales.',
    feat4Title: 'Bolsa del Duende',
    feat4Body:
      'Resume todo lo que has reservado, compara el gasto total y copia tu lista de compras.',
    budgetLineSuffix: 'O MONTO PERSONALIZADO POR REGALO',
    ctaTitle: '¿Listo para preparar tu chimenea navideña?',
    ctaBody:
      'Inicia sesión con Google para crear tu cuenta, diseñar tu primera media tejida y organizar tu Secret Santa.',
    connectingGoogle: 'Conectando con Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Pequeños regalos pensados dentro de tu presupuesto.',
    countdownTitle: 'Cuenta regresiva para Navidad',
    merryChristmas: '¡Feliz Navidad',
    christmasDayBanner: '¡Ya es Navidad!',
    locationSynced: 'Ubicación sincronizada',
    localClock: 'Hora local',
    allowLocation: 'Permitir Ubicación',
    updateLocation: 'Actualizar Ubicación',
    locating: 'Ubicando...',
    days: 'Días',
    hours: 'Horas',
    minutes: 'Minutos',
    seconds: 'Segundos',
    locationUnsupported: 'La geolocalización no está disponible; se usa el reloj del dispositivo.',
    locationDenied:
      'El permiso de ubicación fue bloqueado. Actívalo en tu navegador para sincronizar fecha, hora e idioma.',
    locationError: 'No pudimos obtener tus coordenadas. Mostrando la zona horaria del dispositivo.',
    stockingHint: 'Mueve o haz clic para agitar la nieve',
    swirlSnow: 'Agitar Nieve',
    naughtyOrNiceTitle: '¿Quién se portó bien o mal?',
    naughtyOrNiceSubtitle:
      'Papá Noel revisa la lista dos veces antes de Nochebuena: cuelga tu media y deja una sorpresa especial.',
    totalVisitorsLabel: 'Total de Visitantes',
    tryNamePlaceholder: 'Prueba tu nombre en la etiqueta...',
    zoomTagLabel: 'Ver Etiqueta',
    zoomFullLabel: 'Vista Completa',
  },
  fr: {
    navHowItWorks: 'Fonctionnement',
    navFeatures: 'Fonctionnalités',
    navBudgets: 'Budgets',
    getStarted: 'Commencer',
    connecting: 'Connexion...',
    heroKicker: 'Organisateur de Petits Cadeaux · Budgets Libres ou Rapides',
    heroTitle: 'Des attentions de Noël pensées pour chaque personne sur votre cheminée.',
    heroSubtitle:
      'Suspendez des bas tricotés en 3D pour vos proches, échangez des indices ludiques, protégez vos surprises secrètes et générez des idées originales sous budget.',
    getStartedGoogle: 'Commencer avec Google',
    signingInGoogle: 'Connexion avec Google...',
    exploreMantel: 'Explorer la Cheminée',
    snowHint: 'Déplacez le curseur ou cliquez dans la neige pour faire tourbillonner les flocons.',
    howKicker: 'Fonctionnement',
    howTitle: 'Conçu pour des surprises attentionnées sans dépasser le budget.',
    step1Title: 'Connectez-vous et suspendez vos bas',
    step1Body:
      'Créez votre compte Google, choisissez votre motif tricoté et ajoutez chaque proche sur la cheminée en noyer 3D.',
    step2Title: 'Répondez aux questions ludiques',
    step2Body:
      'Notez friandises d’enfance, petits gadgets et rituels cocooning pour guider les idées cadeaux.',
    step3Title: 'Trouvez, réservez et cochez',
    step3Body:
      'Laissez Gemini proposer 5 idées créatives sous votre plafond, cachez vos notes avec le bouclier anti-spoiler et suivez vos achats.',
    feat1Title: 'Cheminée 3D Tricotée',
    feat1Body: 'Cliquez sur un bas pour zoomer et consulter sa liste directement dans la scène.',
    feat2Title: 'Bouclier Anti-Spoiler',
    feat2Body: 'Masque automatiquement les cadeaux réservés et notes secrètes sur votre propre bas.',
    feat3Title: 'Idées Gemini Sur Mesure',
    feat3Body: 'Utilise loisirs, réponses et budget maximal pour suggérer 5 cadeaux originaux.',
    feat4Title: 'Sac du Lutin',
    feat4Body: 'Regroupe tous vos cadeaux réservés et copie votre liste de courses en un clic.',
    budgetLineSuffix: 'OU MONTANT PERSONNALISÉ PAR CADEAU',
    ctaTitle: 'Prêt à préparer votre cheminée de Noël ?',
    ctaBody:
      'Connectez-vous avec Google pour créer votre compte, personnaliser votre bas et lancer votre Secret Santa.',
    connectingGoogle: 'Connexion Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Petites attentions choisies selon votre budget.',
    countdownTitle: 'Compte à rebours de Noël',
    merryChristmas: 'Joyeux Noël',
    christmasDayBanner: "C'est le jour de Noël !",
    locationSynced: 'Position synchronisée',
    localClock: 'Heure locale',
    allowLocation: 'Autoriser la position',
    updateLocation: 'Actualiser la position',
    locating: 'Localisation...',
    days: 'Jours',
    hours: 'Heures',
    minutes: 'Minutes',
    seconds: 'Secondes',
    locationUnsupported: 'Géolocalisation indisponible ; horloge de l’appareil utilisée.',
    locationDenied:
      'Autorisation refusée. Activez la localisation dans votre navigateur pour synchroniser heure et langue.',
    locationError: 'Impossible d’obtenir vos coordonnées. Fuseau horaire local affiché.',
    stockingHint: 'Bougez ou cliquez pour faire neiger',
    swirlSnow: 'Tourbillon',
    naughtyOrNiceTitle: 'Qui a été sage ou coquin ?',
    naughtyOrNiceSubtitle:
      'Le Père Noël vérifie sa liste deux fois avant le réveillon : suspendez votre bas et préparez une belle surprise.',
    totalVisitorsLabel: 'Nombre Total de Visiteurs',
    tryNamePlaceholder: 'Essayez votre prénom sur l’étiquette...',
    zoomTagLabel: 'Zoom Étiquette',
    zoomFullLabel: 'Vue Complète',
  },
  de: {
    navHowItWorks: 'So funktioniert’s',
    navFeatures: 'Funktionen',
    navBudgets: 'Budgets',
    getStarted: 'Loslegen',
    connecting: 'Verbinde...',
    heroKicker: 'Mikro-Geschenke-Planer · Flexible & Feste Budgetgrenzen',
    heroTitle: 'Durchdachte Weihnachtsstrümpfe, passend für jeden auf deinem Kaminsims.',
    heroSubtitle:
      'Hänge individuelle 3D-Strickstrümpfe auf, teile charmante Geschenk-Hinweise, schütze Überraschungen vor Spoilern und finde kreative Kleinigkeiten im Budget.',
    getStartedGoogle: 'Mit Google starten',
    signingInGoogle: 'Mit Google anmelden...',
    exploreMantel: 'Kaminsims entdecken',
    snowHint: 'Bewege die Maus oder klicke in den Schnee, um Kristalle aufzuwirbeln.',
    howKicker: 'So funktioniert’s',
    howTitle: 'Gemacht für liebevolle Überraschungen im Budget.',
    step1Title: 'Anmelden & Strümpfe aufhängen',
    step1Body:
      'Erstelle dein Konto mit Google, wähle Strickmuster und Farben und füge Freunde oder Familie zum 3D-Kaminsims hinzu.',
    step2Title: 'Spielerische Hinweise ausfüllen',
    step2Body:
      'Halte Lieblingssüßigkeiten, kleine Gadgets und gemütliche Rituale fest, damit jedes Geschenk genau passt.',
    step3Title: 'Finden, reservieren & abhaken',
    step3Body:
      'Erhalte 5 kreative Gemini-Vorschläge unter deinem Limit, verberge geheime Ideen mit Spoiler-Schutz und verwalte Einkäufe.',
    feat1Title: '3D-Strick-Kaminsims',
    feat1Body: 'Klicke auf einen Strumpf, um näher heranzuzoomen und die Liste direkt einzusehen.',
    feat2Title: 'Spoiler-Schutz & Notizen',
    feat2Body: 'Verbirgt automatisch reservierte Geschenke und geheime Hinweise bei deinem Strumpf.',
    feat3Title: 'Gemini Ideen-Finder',
    feat3Body: 'Nutzt Hobbys, Antworten und dein Budgetlimit für 5 originelle Mikro-Geschenke.',
    feat4Title: 'Wichtel-Einkaufstasche',
    feat4Body: 'Fasst alle reservierten Geschenke zusammen und kopiert deine Einkaufsliste.',
    budgetLineSuffix: 'ODER WUNSCHBETRAG PRO GESCHENK',
    ctaTitle: 'Bereit für deinen Weihnachtskaminsims?',
    ctaBody:
      'Melde dich mit Google an, gestalte deinen ersten Strickstrumpf und starte deinen Secret-Santa-Kreis.',
    connectingGoogle: 'Mit Google verbinden...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Kleine Geschenke passend zu deinem Budget.',
    countdownTitle: 'Countdown bis Weihnachten',
    merryChristmas: 'Frohe Weihnachten',
    christmasDayBanner: 'Heute ist Weihnachten!',
    locationSynced: 'Standort synchronisiert',
    localClock: 'Ortszeit',
    allowLocation: 'Standort erlauben',
    updateLocation: 'Standort aktualisieren',
    locating: 'Ortung...',
    days: 'Tage',
    hours: 'Std',
    minutes: 'Min',
    seconds: 'Sek',
    locationUnsupported: 'Standortdienste nicht verfügbar; Geräteuhr wird genutzt.',
    locationDenied:
      'Standortzugriff blockiert. Erlaube ihn im Browser für automatische Zeit- und Sprachanpassung.',
    locationError: 'Koordinaten konnten nicht ermittelt werden. Zeitzone des Geräts aktiv.',
    stockingHint: 'Bewegen oder klicken für Schneewirbel',
    swirlSnow: 'Schnee wirbeln',
    naughtyOrNiceTitle: 'Wer war artig oder frech?',
    naughtyOrNiceSubtitle:
      'Der Weihnachtsmann prüft die Liste vor Heiligabend zweimal – häng deinen Strumpf auf und teile eine Überraschung.',
    totalVisitorsLabel: 'Besucher Insgesamt',
    tryNamePlaceholder: 'Namen auf dem Etikett testen...',
    zoomTagLabel: 'Etikett-Zoom',
    zoomFullLabel: 'Vollansicht',
  },
  it: {
    navHowItWorks: 'Come Funziona',
    navFeatures: 'Funzioni',
    navBudgets: 'Budget',
    getStarted: 'Inizia',
    connecting: 'Connessione...',
    heroKicker: 'Organizzatore di Piccoli Regali · Budget Rapidi o Personalizzati',
    heroTitle: 'Calze di Natale curate su misura per ogni persona sul tuo camino.',
    heroSubtitle:
      'Appendi calze lavorate a maglia in 3D, condividi indizi originali, proteggi le sorprese dai curiosi e genera idee creative entro il budget.',
    getStartedGoogle: 'Inizia con Google',
    signingInGoogle: 'Accesso con Google...',
    exploreMantel: 'Esplora il Camino',
    snowHint: 'Muovi il cursore o clicca nella neve per far turbinare i cristalli.',
    howKicker: 'Come Funziona',
    howTitle: 'Pensato per sorprese speciali senza sforare il budget.',
    step1Title: 'Accedi e appendi le calze',
    step1Body:
      'Crea il tuo account Google, scegli trama e colori della lana e aggiungi amici e familiari al camino in 3D.',
    step2Title: 'Rispondi agli indizi creativi',
    step2Body:
      'Annota dolci preferiti, piccoli gadget e rituali accoglienti per ispirare regali mirati.',
    step3Title: 'Abbina, prenota e spunta',
    step3Body:
      'Ricevi 5 idee da Gemini sotto il tuo limite, nascondi note segrete con lo scudo anti-spoiler e traccia gli acquisti.',
    feat1Title: 'Camino 3D Interattivo',
    feat1Body: 'Clicca su una calza per avvicinarti e leggere la lista direttamente nella scena.',
    feat2Title: 'Scudo Anti-Spoiler',
    feat2Body: 'Nasconde automaticamente gli oggetti prenotati e le note segrete sulla tua calza.',
    feat3Title: 'Idee Gemini su Misura',
    feat3Body: 'Usa hobby, indizi e budget massimo per proporre 5 micro-regali originali.',
    feat4Title: 'Sacco dell’Elfo',
    feat4Body: 'Raccoglie tutti i regali prenotati e copia la tua lista della spesa.',
    budgetLineSuffix: 'O IMPORTO PERSONALIZZATO PER REGALO',
    ctaTitle: 'Pronto ad allestire il tuo camino delle feste?',
    ctaBody:
      'Accedi con Google per creare il profilo, personalizzare la prima calza e iniziare il tuo Secret Santa.',
    connectingGoogle: 'Connessione Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Piccoli doni scelti entro il budget.',
    countdownTitle: 'Conto alla rovescia per Natale',
    merryChristmas: 'Buon Natale',
    christmasDayBanner: 'È il giorno di Natale!',
    locationSynced: 'Posizione sincronizzata',
    localClock: 'Ora locale',
    allowLocation: 'Consenti Posizione',
    updateLocation: 'Aggiorna Posizione',
    locating: 'Ricerca...',
    days: 'Giorni',
    hours: 'Ore',
    minutes: 'Minuti',
    seconds: 'Secondi',
    locationUnsupported: 'Geolocalizzazione non disponibile; uso dell’orologio di sistema.',
    locationDenied:
      'Permesso negato. Consenti la posizione nel browser per sincronizzare ora e lingua.',
    locationError: 'Impossibile rilevare le coordinate. Uso del fuso orario locale.',
    stockingHint: 'Muovi o clicca per far turbinare la neve',
    swirlSnow: 'Muovi Neve',
    naughtyOrNiceTitle: 'Chi è stato buono o birichino?',
    naughtyOrNiceSubtitle:
      'Babbo Natale controlla la lista due volte prima della Vigilia: appendi la tua calza e lascia una sorpresa.',
    totalVisitorsLabel: 'Visitatori Totali',
    tryNamePlaceholder: 'Prova il tuo nome sull’etichetta...',
    zoomTagLabel: 'Zoom Etichetta',
    zoomFullLabel: 'Vista Intera',
  },
  pt: {
    navHowItWorks: 'Como Funciona',
    navFeatures: 'Recursos',
    navBudgets: 'Orçamentos',
    getStarted: 'Começar',
    connecting: 'Conectando...',
    heroKicker: 'Organizador de Pequenos Presentes · Orçamento Livre ou Rápido',
    heroTitle: 'Lembrancinhas de Natal pensadas para cada pessoa na sua lareira.',
    heroSubtitle:
      'Pendure meias tricotadas em 3D para família e amigos, troque pistas divertidas, proteja surpresas secretas e gere ideias criativas dentro do orçamento.',
    getStartedGoogle: 'Começar com Google',
    signingInGoogle: 'Entrando com Google...',
    exploreMantel: 'Explorar Lareira',
    snowHint: 'Mova o cursor ou clique na neve para girar os flocos de cristal.',
    howKicker: 'Como Funciona',
    howTitle: 'Feito para surpresas especiais sem estourar o orçamento.',
    step1Title: 'Entre e pendure suas meias',
    step1Body:
      'Crie sua conta com o Google, personalize o ponto do tricô e as cores e adicione amigos e familiares na lareira 3D.',
    step2Title: 'Responda pistas criativas',
    step2Body:
      'Registre doces nostálgicos, pequenos acessórios e gostos pessoais para acertar em cada detalhe.',
    step3Title: 'Combine, reserve e marque',
    step3Body:
      'Peça 5 ideias ao Gemini dentro do valor desejado, esconda notas secretas e acompanhe suas compras.',
    feat1Title: 'Lareira 3D em Tricô',
    feat1Body: 'Clique em qualquer meia para aproximar a câmera e ver a lista na cena.',
    feat2Title: 'Escudo Anti-Spoiler',
    feat2Body: 'Oculta automaticamente itens reservados e recados secretos na sua própria meia.',
    feat3Title: 'Sugestões do Gemini',
    feat3Body: 'Usa hobbies, respostas e limite de valor para gerar 5 ideias criativas.',
    feat4Title: 'Sacola do Duende',
    feat4Body: 'Soma tudo o que você reservou e copia sua lista de compras em um clique.',
    budgetLineSuffix: 'OU VALOR PERSONALIZADO POR PRESENTE',
    ctaTitle: 'Pronto para montar sua lareira natalina?',
    ctaBody:
      'Entre com o Google para criar sua conta, personalizar sua primeira meia e começar seu Secret Santa.',
    connectingGoogle: 'Conectando Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Pequenos presentes planejados no seu orçamento.',
    countdownTitle: 'Contagem regressiva para o Natal',
    merryChristmas: 'Feliz Natal',
    christmasDayBanner: 'Hoje é dia de Natal!',
    locationSynced: 'Localização sincronizada',
    localClock: 'Horário local',
    allowLocation: 'Permitir Localização',
    updateLocation: 'Atualizar Local',
    locating: 'Localizando...',
    days: 'Dias',
    hours: 'Horas',
    minutes: 'Minutos',
    seconds: 'Segundos',
    locationUnsupported: 'Localização indisponível neste navegador; usando relógio do dispositivo.',
    locationDenied:
      'Permissão negada. Libere a localização no navegador para ajustar horário e idioma.',
    locationError: 'Não foi possível obter as coordenadas agora. Usando fuso horário local.',
    stockingHint: 'Mova ou clique para agitar a neve',
    swirlSnow: 'Agitar Neve',
    naughtyOrNiceTitle: 'Quem foi bonzinho ou travesso?',
    naughtyOrNiceSubtitle:
      'O Papai Noel está conferindo a lista duas vezes antes da véspera: pendure sua meia e deixe uma lembrança especial.',
    totalVisitorsLabel: 'Total de Visitantes',
    tryNamePlaceholder: 'Teste seu nome na etiqueta...',
    zoomTagLabel: 'Zoom Etiqueta',
    zoomFullLabel: 'Visão Geral',
  },
  ko: {
    navHowItWorks: '이용 방법',
    navFeatures: '주요 기능',
    navBudgets: '예산 설정',
    getStarted: '시작하기',
    connecting: '연결 중...',
    heroKicker: '미니 선물 플래너 · 자유 입력 및 빠른 예산 설정',
    heroTitle: '벽난로 위 모두의 취향에 딱 맞춘 특별한 크리스마스 양말 선물.',
    heroSubtitle:
      '가족과 친구의 3D 니트 양말을 걸고, 뻔한 위시리스트 대신 재치 있는 취향 힌트를 나누며, 스포일러 방지와 AI 추천으로 예산에 맞는 선물을 골라보세요.',
    getStartedGoogle: 'Google로 시작하기',
    signingInGoogle: 'Google 로그인 중...',
    exploreMantel: '벽난로 둘러보기',
    snowHint: '마우스를 움직이거나 화면을 클릭하면 눈송이가 흩날립니다.',
    howKicker: '이용 방법',
    howTitle: '부담 없는 예산으로 전하는 세심한 서프라이즈.',
    step1Title: '로그인 후 양말 걸기',
    step1Body:
      'Google 계정으로 가입하고 니트 패턴과 색상을 고른 뒤, 소중한 사람들의 양말을 3D 벽난로에 걸어보세요.',
    step2Title: '재미있는 취향 질문 답하기',
    step2Body:
      '추억의 간식, 작은 소품, 포근한 취향 등을 적어 두면 예산에 꼭 맞는 선물을 고르기 쉬워집니다.',
    step3Title: '추천받고 찜하고 체크하기',
    step3Body:
      'Gemini가 예산 내 5가지 아이디어를 추천하고, 스포일러 가림막과 엘프 가방으로 쇼핑을 깔끔하게 관리해 줍니다.',
    feat1Title: '3D 니트 벽난로',
    feat1Body: '양말을 클릭하면 가까이 이동해 선물 목록을 바로 확인할 수 있습니다.',
    feat2Title: '스포일러 방지 & 비밀 메모',
    feat2Body: '내 양말의 찜 상태와 비밀 메모를 자동으로 숨겨 깜짝 선물을 지켜줍니다.',
    feat3Title: 'Gemini 선물 매처',
    feat3Body: '취미와 질문 답변, 예산 상한을 반영해 5가지 참신한 선물을 제안합니다.',
    feat4Title: '엘프 쇼핑백',
    feat4Body: '찜한 모든 선물과 총 지출을 모아보고 쇼핑 목록을 복사할 수 있습니다.',
    budgetLineSuffix: '또는 선물당 원하는 금액 직접 입력',
    ctaTitle: '홀리데이 벽난로를 꾸밀 준비가 되셨나요?',
    ctaBody:
      'Google로 로그인해 계정을 만들고 첫 번째 니트 양말을 꾸며 Secret Santa를 시작해 보세요.',
    connectingGoogle: 'Google 연결 중...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · 정해진 예산 안에서 전하는 따뜻한 마음.',
    countdownTitle: '크리스마스까지 남은 시간',
    merryChristmas: '메리 크리스마스',
    christmasDayBanner: '오늘은 크리스마스입니다!',
    locationSynced: '위치 동기화됨',
    localClock: '현지 시각',
    allowLocation: '위치 허용',
    updateLocation: '위치 업데이트',
    locating: '위치 확인 중...',
    days: '일',
    hours: '시간',
    minutes: '분',
    seconds: '초',
    locationUnsupported: '위치 서비스를 사용할 수 없어 기기 시간을 표시합니다.',
    locationDenied:
      '위치 권한이 차단되었습니다. 브라우저에서 위치를 허용하면 현지 시간과 언어가 자동 설정됩니다.',
    locationError: '좌표를 가져올 수 없어 기기 시간대로 표시합니다.',
    stockingHint: '움직이거나 클릭해 눈송이 날리기',
    swirlSnow: '눈 날리기',
    naughtyOrNiceTitle: '착한 아이일까, 장난꾸러기일까?',
    naughtyOrNiceSubtitle:
      '산타 할아버지가 크리스마스 이브 전에 명단을 두 번 확인 중이에요. 양말을 걸고 따뜻한 깜짝 선물을 준비해 보세요.',
    totalVisitorsLabel: '총 방문자 수',
    tryNamePlaceholder: '태그에 이름을 입력해 보세요...',
    zoomTagLabel: '태그 확대',
    zoomFullLabel: '전체 보기',
  },
  zh: {
    navHowItWorks: '使用步骤',
    navFeatures: '功能特色',
    navBudgets: '预算设置',
    getStarted: '立即开始',
    connecting: '连接中...',
    heroKicker: '圣诞小礼整理助手 · 支持自定义与快捷预算上限',
    heroTitle: '为壁炉上的每一位亲友，匹配恰到好处的圣诞袜惊喜。',
    heroSubtitle:
      '在 3D 壁炉上挂起定制编织圣诞袜，用趣味问答代替传统心愿单，开启防剧透保护，并在预算内智能生成别出心裁的小礼物。',
    getStartedGoogle: '使用 Google 登录开始',
    signingInGoogle: '正在通过 Google 登录...',
    exploreMantel: '探索壁炉',
    snowHint: '移动鼠标或点击雪花，让晶莹雪花在壁炉旁飞舞。',
    howKicker: '使用步骤',
    howTitle: '为预算内的贴心惊喜而打造。',
    step1Title: '登录并挂上圣诞袜',
    step1Body: '使用 Google 创建账号，自定义针织花纹与毛线配色，将亲友添加至 3D 胡桃木壁炉。',
    step2Title: '填写趣味偏好问答',
    step2Body: '记录怀旧糖果、新奇小物和日常爱好，让每一份预算内礼物都正中下怀。',
    step3Title: '匹配、认领并打钩完成',
    step3Body: '由 Gemini 推荐 5 款预算内创意好物，开启防剧透隐藏秘密备注，并在精灵袋追踪采购。',
    feat1Title: '3D 针织壁炉场景',
    feat1Body: '点击任意圣诞袜即可拉近视角，直接在场景中浏览礼物清单。',
    feat2Title: '防剧透保护与秘密备注',
    feat2Body: '查看自己的圣诞袜时自动隐藏认领状态与秘密留言，守护惊喜。',
    feat3Title: 'Gemini 礼物灵感生成',
    feat3Body: '结合兴趣、问答线索与严格预算，生成 5 个有温度的小礼物方案。',
    feat4Title: '精灵购物袋追踪',
    feat4Body: '汇总所有已认领礼物与预算对比，一键复制采购清单。',
    budgetLineSuffix: '或自定义单件礼物金额上限',
    ctaTitle: '准备好布置你的节日壁炉了吗？',
    ctaBody: '使用 Google 登录创建账号，定制第一只针织圣诞袜，开启你的 Secret Santa 之旅。',
    connectingGoogle: '正在连接 Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline: 'Secret Santa Stocking Stuffer Matcher · 严守预算的贴心圣诞小礼物。',
    countdownTitle: '距离圣诞节还有',
    merryChristmas: '圣诞快乐',
    christmasDayBanner: '今天就是圣诞节！',
    locationSynced: '已同步位置',
    localClock: '本地时间',
    allowLocation: '允许位置权限',
    updateLocation: '更新位置',
    locating: '定位中...',
    days: '天',
    hours: '时',
    minutes: '分',
    seconds: '秒',
    locationUnsupported: '当前浏览器不支持定位，已使用设备时钟。',
    locationDenied: '位置权限被拒绝。请在浏览器设置中允许位置权限，以自动同步当地日期与语言。',
    locationError: '暂时无法获取坐标，当前显示设备时区。',
    stockingHint: '移动或点击以扬起雪花',
    swirlSnow: '扬起雪花',
    naughtyOrNiceTitle: '谁是乖孩子，谁又调皮了？',
    naughtyOrNiceSubtitle:
      '圣诞老人正在平安夜前仔细核对名单——挂上你的圣诞袜，留下一份贴心小惊喜吧。',
    totalVisitorsLabel: '累计访客人数',
    tryNamePlaceholder: '输入名字试试标签效果...',
    zoomTagLabel: '放大标签',
    zoomFullLabel: '全景视图',
  },
  fil: {
    navHowItWorks: 'Paano Ito Gumagana',
    navFeatures: 'Mga Tampok',
    navBudgets: 'Mga Badyet',
    getStarted: 'Magsimula',
    connecting: 'Kumokonekta...',
    heroKicker: 'Micro-Gifting Organizer · May Custom at Mabilis na Budget Caps',
    heroTitle: 'Mga pinag-isipang regalo sa medyas, tugma sa bawat tao sa iyong mantel.',
    heroSubtitle:
      'Magsabit ng custom 3D knit stockings para sa pamilya at kaibigan, sagutan ang masasayang vibe prompts, itago ang mga sorpresa, at maghanap ng kakaibang regalo sa loob ng badyet.',
    getStartedGoogle: 'Magsimula gamit ang Google',
    signingInGoogle: 'Nagla-login sa Google...',
    exploreMantel: 'Tingnan ang Mantel',
    snowHint: 'Igalaw ang cursor o mag-click sa niyebe para paikutin ang mga snowflake.',
    howKicker: 'Paano Ito Gumagana',
    howTitle: 'Ginawa para sa mga sorpresang swak sa badyet.',
    step1Title: 'Mag-sign in at Magsabit ng Medyas',
    step1Body:
      'Gumawa ng account gamit ang Google, piliin ang disenyo at kulay ng medyas, at idagdag ang pamilya o barkada sa 3D mantel.',
    step2Title: 'Sagutan ang Vibe Prompts',
    step2Body:
      'Ilagay ang paboritong kendi, kakaibang maliit na gamit, at hilig para tumugma sa badyet ng bawat isa.',
    step3Title: 'Mag-match, Mag-claim at Mag-check',
    step3Body:
      'Hayaan ang Gemini na magmungkahi ng 5 ideya sa loob ng badyet, itago ang lihim na mensahe gamit ang Spoiler Shield, at subaybayan ang binili.',
    feat1Title: '3D Knit Mantel',
    feat1Body: 'I-click ang medyas para lumapit ang camera at makita agad ang listahan nito.',
    feat2Title: 'Spoiler Shield at Secret Notes',
    feat2Body: 'Kusang itinatago ang mga na-claim at lihim na tala sa sarili mong medyas.',
    feat3Title: 'Gemini Stuffer Matcher',
    feat3Body: 'Gumagamit ng hilig at badyet cap para magbigay ng 5 malikhaing ideya.',
    feat4Title: 'My Elf Bag Tracker',
    feat4Body: 'Pinagsasama ang lahat ng na-claim na regalo at pinapadali ang listahan ng bibilhin.',
    budgetLineSuffix: 'O CUSTOM NA HALAGA BAWAT REGALO',
    ctaTitle: 'Handa ka na bang ayusin ang iyong holiday mantel?',
    ctaBody:
      'Mag-sign in gamit ang Google para gumawa ng account, i-customize ang unang medyas, at simulan ang Secret Santa.',
    connectingGoogle: 'Kumokonekta sa Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Mga munting regalong swak sa iyong badyet.',
    countdownTitle: 'Countdown sa Pasko',
    merryChristmas: 'Maligayang Pasko',
    christmasDayBanner: 'Araw na ng Pasko!',
    locationSynced: 'Naka-sync ang lokasyon',
    localClock: 'Lokal na oras',
    allowLocation: 'Payagan ang Lokasyon',
    updateLocation: 'I-update ang Lokasyon',
    locating: 'Hinahanap...',
    days: 'Araw',
    hours: 'Oras',
    minutes: 'Minuto',
    seconds: 'Segundo',
    locationUnsupported: 'Hindi suportado ang lokasyon sa browser na ito; orasan ng device ang gamit.',
    locationDenied:
      'Na-block ang pahintulot sa lokasyon. Payagan ito sa browser para ma-sync ang oras at wika.',
    locationError: 'Hindi makuha ang lokasyon ngayon. Lokal na timezone ng device ang ipinapakita.',
    stockingHint: 'Igalaw o i-click para paikutin ang niyebe',
    swirlSnow: 'Paikutin ang Niyebe',
    naughtyOrNiceTitle: 'Sino ang Mabait o Pasaway?',
    naughtyOrNiceSubtitle:
      'Dalawang beses sinusuri ni Santa ang listahan bago sumapit ang Bisperas ng Pasko—isabit ang medyas at maghanda ng sorpresa.',
    totalVisitorsLabel: 'Kabuuang Bilang ng Bisita',
    tryNamePlaceholder: 'Subukan ang iyong pangalan sa tag...',
    zoomTagLabel: 'I-zoom ang Tag',
    zoomFullLabel: 'Buong Tanaw',
  },
  nl: {
    navHowItWorks: 'Hoe Het Werkt',
    navFeatures: 'Functies',
    navBudgets: 'Budgetten',
    getStarted: 'Aan de slag',
    connecting: 'Verbinden...',
    heroKicker: 'Cadeau-Organizer · Flexibele & Snelle Budgetlimieten',
    heroTitle: 'Attente kerstsok-cadeautjes, afgestemd op iedereen op je schouw.',
    heroSubtitle:
      'Hang gepersonaliseerde 3D-gebreide kerstsokken op, wissel speelse hints uit, bescherm geheimen tegen spoilers en bedenk originele cadeaus binnen budget.',
    getStartedGoogle: 'Starten met Google',
    signingInGoogle: 'Inloggen met Google...',
    exploreMantel: 'Bekijk de Schouw',
    snowHint: 'Beweeg je muis of klik in de sneeuw om sneeuwkristallen te laten wervelen.',
    howKicker: 'Hoe Het Werkt',
    howTitle: 'Gebouwd voor attente verrassingen binnen budget.',
    step1Title: 'Log in & hang sokken op',
    step1Body:
      'Maak een account aan met Google, kies breipatroon en kleuren en voeg vrienden of familie toe aan je 3D-schouw.',
    step2Title: 'Beantwoord speelse vragen',
    step2Body:
      'Deel favoriete snoepjes, kleine gadgets en knusse gewoonten om binnen ieders budget te matchen.',
    step3Title: 'Match, claim & vink af',
    step3Body:
      'Laat Gemini 5 originele ideeën onder je limiet bedenken, verberg geheime notities en houd je boodschappen bij.',
    feat1Title: '3D Gebreide Schouw',
    feat1Body: 'Klik op een sok om dichterbij te zoomen en direct de lijst te bekijken.',
    feat2Title: 'Spoiler-Schild & Notities',
    feat2Body: 'Verbergt automatisch geclaimde cadeaus en geheime berichten op je eigen sok.',
    feat3Title: 'Gemini Cadeau-Matcher',
    feat3Body: 'Combineert hobby’s, antwoorden en budgetlimiet voor 5 creatieve cadeautips.',
    feat4Title: 'Elfentas Tracker',
    feat4Body: 'Verzamelt al je geclaimde cadeaus en kopieert met één klik je boodschappenlijst.',
    budgetLineSuffix: 'OF EIGEN BEDRAG PER CADEAU',
    ctaTitle: 'Klaar om je kerstschouw in te richten?',
    ctaBody:
      'Log in met Google om je account aan te maken, je eerste sok te ontwerpen en je Secret Santa te starten.',
    connectingGoogle: 'Verbinden met Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Attente kleine cadeaus binnen jouw budget.',
    countdownTitle: 'Aftellen naar Kerstmis',
    merryChristmas: 'Vrolijk Kerstfeest',
    christmasDayBanner: 'Het is vandaag Kerstmis!',
    locationSynced: 'Locatie gesynchroniseerd',
    localClock: 'Lokale tijd',
    allowLocation: 'Locatie toestaan',
    updateLocation: 'Locatie bijwerken',
    locating: 'Zoeken...',
    days: 'Dagen',
    hours: 'Uur',
    minutes: 'Min',
    seconds: 'Sec',
    locationUnsupported: 'Locatiediensten niet beschikbaar; apparaatklok wordt gebruikt.',
    locationDenied:
      'Locatietoegang geweigerd. Sta locatie toe in je browser voor automatische tijd en taal.',
    locationError: 'Kon coördinaten niet ophalen. Lokale apparaattijdzone wordt getoond.',
    stockingHint: 'Beweeg of klik voor sneeuwwerveling',
    swirlSnow: 'Sneeuw Wervelen',
    naughtyOrNiceTitle: 'Wie is er lief of stout geweest?',
    naughtyOrNiceSubtitle:
      'De Kerstman controleert zijn lijst twee keer voor Kerstavond—hang je sok op en verras iemand met iets leuks.',
    totalVisitorsLabel: 'Totaal Aantal Bezoekers',
    tryNamePlaceholder: 'Probeer je naam op het label...',
    zoomTagLabel: 'Zoom Label',
    zoomFullLabel: 'Volledig Beeld',
  },
  sv: {
    navHowItWorks: 'Så Fungerar Det',
    navFeatures: 'Funktioner',
    navBudgets: 'Budgetnivåer',
    getStarted: 'Kom igång',
    connecting: 'Ansluter...',
    heroKicker: 'Julklappsplanerare · Anpassade & Snabba Budgettak',
    heroTitle: 'Genomtänkta julstrumpsklappar, matchade för alla på din spiselkrans.',
    heroSubtitle:
      'Häng upp stickade 3D-strumpor, byt lekfulla ledtrådar istället för tråkiga listor, skydda hemliga överraskningar och hitta smarta småklappar under budget.',
    getStartedGoogle: 'Kom igång med Google',
    signingInGoogle: 'Loggar in med Google...',
    exploreMantel: 'Utforska Spiselkransen',
    snowHint: 'Rör muspekaren eller klicka i snön för att virvla kristaller.',
    howKicker: 'Så Fungerar Det',
    howTitle: 'Skapad för omtänksamma överraskningar inom budget.',
    step1Title: 'Logga in & häng upp strumpor',
    step1Body:
      'Skapa konto med Google, välj stickmönster och garnfärger och lägg till familj och vänner.',
    step2Title: 'Svara på lekfulla frågor',
    step2Body:
      'Spara favoritgodis, roliga prylar och mysiga vanor så varje klapp passar mottagarens budget.',
    step3Title: 'Matcha, paxa & bocka av',
    step3Body:
      'Låt Gemini föreslå 5 kreativa idéer under maxbeloppet, göm hemliga lappar och håll koll på inköpen.',
    feat1Title: '3D-Stickad Spiselkrans',
    feat1Body: 'Klicka på valfri strumpa för att zooma in och se listan direkt i scenen.',
    feat2Title: 'Spoilerskydd & Hemligheter',
    feat2Body: 'Döljer automatiskt paxade klappar och hemliga anteckningar på din egen strumpa.',
    feat3Title: 'Gemini Idégenerator',
    feat3Body: 'Använder intressen, svar och budgettak för att ta fram 5 unika klappförslag.',
    feat4Title: 'Tomtens Inköpskasse',
    feat4Body: 'Samlar allt du paxat och kopierar en tydlig inköpslista med ett klick.',
    budgetLineSuffix: 'ELLER VALFRITT BELOPP PER KLAPP',
    ctaTitle: 'Redo att duka upp din julkrans?',
    ctaBody:
      'Logga in med Google för att skapa ditt konto, designa din första strumpa och starta Secret Santa.',
    connectingGoogle: 'Ansluter Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Smarta småklappar inom din målbudget.',
    countdownTitle: 'Nedräkning till Jul',
    merryChristmas: 'God Jul',
    christmasDayBanner: 'Det är juldagen idag!',
    locationSynced: 'Plats synkroniserad',
    localClock: 'Lokal tid',
    allowLocation: 'Tillåt Plats',
    updateLocation: 'Uppdatera Plats',
    locating: 'Söker...',
    days: 'Dagar',
    hours: 'Tim',
    minutes: 'Min',
    seconds: 'Sek',
    locationUnsupported: 'Platstjänster saknas; använder enhetens klocka.',
    locationDenied:
      'Platsåtkomst blockerades. Tillåt plats i webbläsaren för att synka tid och språk.',
    locationError: 'Kunde inte hämta koordinater just nu. Visar enhetens tidszon.',
    stockingHint: 'Rör eller klicka för att virvla snö',
    swirlSnow: 'Virvla Snö',
    naughtyOrNiceTitle: 'Vem har varit snäll eller busig?',
    naughtyOrNiceSubtitle:
      'Tomten kollar listan två gånger före julafton – häng upp din strumpa och lämna en omtänksam överraskning.',
    totalVisitorsLabel: 'Totalt Antal Besökare',
    tryNamePlaceholder: 'Testa ditt namn på etiketten...',
    zoomTagLabel: 'Zooma Etikett',
    zoomFullLabel: 'Helvy',
  },
  id: {
    navHowItWorks: 'Cara Kerja',
    navFeatures: 'Fitur',
    navBudgets: 'Anggaran',
    getStarted: 'Mulai',
    connecting: 'Menghubungkan...',
    heroKicker: 'Perencana Kado Kecil · Batas Anggaran Fleksibel & Cepat',
    heroTitle: 'Kado kaus kaki Natal penuh makna untuk setiap orang di perapian Anda.',
    heroSubtitle:
      'Gantung kaus kaki rajut 3D untuk keluarga dan teman, isi petunjuk seru, lindungi kejutan rahasia dari spoiler, dan temukan ide kado unik sesuai anggaran.',
    getStartedGoogle: 'Mulai dengan Google',
    signingInGoogle: 'Masuk dengan Google...',
    exploreMantel: 'Lihat Perapian',
    snowHint: 'Gerakkan kursor atau klik di salju untuk memutar kristal salju.',
    howKicker: 'Cara Kerja',
    howTitle: 'Dirancang untuk kejutan hangat yang hemat anggaran.',
    step1Title: 'Masuk & Gantung Kaus Kaki',
    step1Body:
      'Buat akun Google, pilih pola rajut serta warna benang, dan tambahkan keluarga atau teman ke perapian 3D.',
    step2Title: 'Jawab Pertanyaan Seru',
    step2Body:
      'Catat camilan nostalgia, gawai mungil unik, dan kebiasaan favorit agar hadiah pas dengan anggaran.',
    step3Title: 'Cocokkan, Klaim & Tandai',
    step3Body:
      'Minta Gemini membuat 5 ide unik di bawah batas harga, sembunyikan catatan rahasia, dan pantau belanjaan.',
    feat1Title: 'Perapian Rajut 3D',
    feat1Body: 'Klik kaus kaki mana saja untuk mendekat dan melihat daftar hadiah langsung.',
    feat2Title: 'Pelindung Spoiler',
    feat2Body: 'Menyembunyikan status klaim dan catatan rahasia di kaus kaki Anda sendiri.',
    feat3Title: 'Generator Ide Gemini',
    feat3Body: 'Mengolah hobi, jawaban, dan batas anggaran menjadi 5 ide kado kreatif.',
    feat4Title: 'Pelacak Tas Peri',
    feat4Body: 'Merangkum semua kado yang Anda klaim dan menyalin daftar belanja dengan mudah.',
    budgetLineSuffix: 'ATAU NOMINAL BEBAS PER KADO',
    ctaTitle: 'Siap menata perapian liburan Anda?',
    ctaBody:
      'Masuk dengan Google untuk membuat akun, merancang kaus kaki pertama, dan memulai Secret Santa.',
    connectingGoogle: 'Menghubungkan Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Kado kecil bermakna sesuai target anggaran.',
    countdownTitle: 'Hitung Mundur Menuju Natal',
    merryChristmas: 'Selamat Natal',
    christmasDayBanner: 'Hari ini Hari Natal!',
    locationSynced: 'Lokasi tersinkron',
    localClock: 'Waktu lokal',
    allowLocation: 'Izinkan Lokasi',
    updateLocation: 'Perbarui Lokasi',
    locating: 'Mencari...',
    days: 'Hari',
    hours: 'Jam',
    minutes: 'Menit',
    seconds: 'Detik',
    locationUnsupported: 'Layanan lokasi tidak tersedia; memakai jam perangkat.',
    locationDenied:
      'Izin lokasi ditolak. Aktifkan izin lokasi di browser untuk menyinkronkan waktu dan bahasa.',
    locationError: 'Tidak dapat menentukan koordinat saat ini. Menampilkan zona waktu perangkat.',
    stockingHint: 'Gerakkan atau klik untuk memutar salju',
    swirlSnow: 'Putar Salju',
    naughtyOrNiceTitle: 'Siapa yang Baik atau Nakal?',
    naughtyOrNiceSubtitle:
      'Santa memeriksa daftarnya dua kali sebelum Malam Natal—gantung kaus kakimu dan siapkan kejutan penuh makna.',
    totalVisitorsLabel: 'Total Pengunjung',
    tryNamePlaceholder: 'Coba namamu di label...',
    zoomTagLabel: 'Perbesar Label',
    zoomFullLabel: 'Tampilan Penuh',
  },
  vi: {
    navHowItWorks: 'Cách Hoạt Động',
    navFeatures: 'Tính Năng',
    navBudgets: 'Ngân Sách',
    getStarted: 'Bắt Đầu',
    connecting: 'Đang kết nối...',
    heroKicker: 'Lập Kế Hoạch Quà Nhỏ · Ngân Sách Linh Hoạt & Nhanh Chóng',
    heroTitle: 'Những món quà tất Giáng Sinh tinh tế cho từng người bên lò sưởi.',
    heroSubtitle:
      'Treo tất len 3D cho gia đình và bạn bè, chia sẻ gợi ý thú vị thay cho danh sách nhàm chán, che giấu bất ngờ và tìm quà độc đáo đúng ngân sách.',
    getStartedGoogle: 'Bắt đầu với Google',
    signingInGoogle: 'Đang đăng nhập Google...',
    exploreMantel: 'Khám Phá Lò Sưởi',
    snowHint: 'Di chuyển chuột hoặc nhấp vào tuyết để xoay những bông tuyết pha lê.',
    howKicker: 'Cách Hoạt Động',
    howTitle: 'Tạo nên những bất ngờ ý nghĩa trong tầm ngân sách.',
    step1Title: 'Đăng nhập & Treo Tất 3D',
    step1Body:
      'Tạo tài khoản Google, tùy chỉnh họa tiết len và màu sắc rồi thêm người thân vào lò sưởi 3D.',
    step2Title: 'Trả lời gợi ý thú vị',
    step2Body:
      'Lưu lại món kẹo tuổi thơ, đồ vật nhỏ xinh và thói quen ấm áp để chọn quà chuẩn gu.',
    step3Title: 'Gợi ý, Nhận mua & Đánh dấu',
    step3Body:
      'Nhờ Gemini gợi ý 5 món quà sáng tạo dưới hạn mức, ẩn ghi chú bí mật và theo dõi mua sắm.',
    feat1Title: 'Lò Sưởi Len 3D',
    feat1Body: 'Nhấp vào bất kỳ chiếc tất nào để phóng to và xem danh sách ngay trong cảnh.',
    feat2Title: 'Khiên Chống Tiết Lộ',
    feat2Body: 'Tự động ẩn trạng thái đã nhận và ghi chú bí mật trên chiếc tất của bạn.',
    feat3Title: 'Gợi Ý Quà Gemini',
    feat3Body: 'Dựa trên sở thích, gợi ý và mức trần ngân sách để đề xuất 5 món quà tinh tế.',
    feat4Title: 'Túi Đồ Yêu Tinh',
    feat4Body: 'Tổng hợp mọi món quà bạn nhận mua và sao chép danh sách đi chợ nhanh chóng.',
    budgetLineSuffix: 'HOẶC TÙY CHỌN MỨC NGÂN SÁCH RIÊNG',
    ctaTitle: 'Sẵn sàng trang trí lò sưởi Giáng Sinh chưa?',
    ctaBody:
      'Đăng nhập bằng Google để tạo tài khoản, thiết kế chiếc tất đầu tiên và bắt đầu Secret Santa.',
    connectingGoogle: 'Đang kết nối Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · Quà nhỏ tinh tế vừa vặn ngân sách.',
    countdownTitle: 'Đếm ngược đến Giáng Sinh',
    merryChristmas: 'Giáng Sinh An Lành',
    christmasDayBanner: 'Hôm nay là Lễ Giáng Sinh!',
    locationSynced: 'Đã đồng bộ vị trí',
    localClock: 'Giờ địa phương',
    allowLocation: 'Cho Phép Vị Trí',
    updateLocation: 'Cập Nhật Vị Trí',
    locating: 'Đang định vị...',
    days: 'Ngày',
    hours: 'Giờ',
    minutes: 'Phút',
    seconds: 'Giây',
    locationUnsupported: 'Trình duyệt không hỗ trợ định vị; đang dùng đồng hồ thiết bị.',
    locationDenied:
      'Quyền vị trí bị chặn. Hãy bật quyền vị trí trong trình duyệt để đồng bộ giờ và ngôn ngữ.',
    locationError: 'Chưa lấy được tọa độ lúc này. Đang hiển thị múi giờ thiết bị.',
    stockingHint: 'Di chuyển hoặc nhấp để thổi tuyết',
    swirlSnow: 'Xoay Tuyết',
    naughtyOrNiceTitle: 'Ai Ngoan Ngoãn hay Nghịch Ngợm?',
    naughtyOrNiceSubtitle:
      'Ông già Noel đang kiểm tra danh sách thật kỹ trước đêm Giáng Sinh—hãy treo chiếc tất và dành tặng một bất ngờ nhỏ nhé.',
    totalVisitorsLabel: 'Tổng Lượt Truy Cập',
    tryNamePlaceholder: 'Thử nhập tên của bạn lên thẻ...',
    zoomTagLabel: 'Phóng To Thẻ',
    zoomFullLabel: 'Toàn Cảnh',
  },
  th: {
    navHowItWorks: 'วิธีการใช้งาน',
    navFeatures: 'ฟีเจอร์',
    navBudgets: 'งบประมาณ',
    getStarted: 'เริ่มต้นใช้งาน',
    connecting: 'กำลังเชื่อมต่อ...',
    heroKicker: 'ตัวช่วยจัดของขวัญชิ้นเล็ก · ตั้งงบได้เองหรือเลือกอย่างรวดเร็ว',
    heroTitle: 'ของขวัญถุงเท้าคริสต์มาสสุดใส่ใจ ที่ตรงใจทุกคนบนเตาผิงของคุณ',
    heroSubtitle:
      'แขวนถุงเท้าถัก 3 มิติให้ครอบครัวและเพื่อน แชร์คำใบ้สไตล์สนุกๆ ซ่อนเซอร์ไพรส์ลับ และให้ AI ช่วยคิดไอเดียของขวัญไม่ซ้ำใครในงบที่กำหนด',
    getStartedGoogle: 'เริ่มต้นด้วย Google',
    signingInGoogle: 'กำลังเข้าสู่ระบบด้วย Google...',
    exploreMantel: 'ชมเตาผิง 3 มิติ',
    snowHint: 'เลื่อนเมาส์หรือคลิกบนหิมะเพื่อให้เกล็ดหิมะหมุนวนรอบเตาผิง',
    howKicker: 'วิธีการใช้งาน',
    howTitle: 'ออกแบบมาเพื่อเซอร์ไพรส์สุดประทับใจในงบประมาณ',
    step1Title: 'เข้าสู่ระบบและแขวนถุงเท้า',
    step1Body:
      'สร้างบัญชีด้วย Google ปรับแต่งลายถักและสีไหมพรม แล้วเพิ่มคนสำคัญลงบนเตาผิงไม้ 3 มิติ',
    step2Title: 'ตอบคำใบ้สไตล์สนุกๆ',
    step2Body:
      'บันทึกขนมในความทรงจำ ของใช้ชิ้นเล็กสุดเก๋ และความชอบส่วนตัวให้ตรงงบแต่ละคน',
    step3Title: 'จับคู่ จองซื้อ และติ๊กถูก',
    step3Body:
      'ให้ Gemini แนะนำ 5 ไอเดียสร้างสรรค์ในงบ ซ่อนโน้ตลับด้วยเกราะกันสปอยล์ และติดตามรายการซื้อ',
    feat1Title: 'เตาผิงถัก 3 มิติ',
    feat1Body: 'คลิกที่ถุงเท้าเพื่อซูมเข้าใกล้และดูรายการของขวัญได้ทันทีในฉาก',
    feat2Title: 'เกราะกันสปอยล์และโน้ตลับ',
    feat2Body: 'ซ่อนสถานะการจองและข้อความลับบนถุงเท้าของคุณโดยอัตโนมัติ',
    feat3Title: 'ตัวช่วยแนะนำของขวัญ Gemini',
    feat3Body: 'นำงานอดิเรก คำตอบ และงบสูงสุดมาคิดเป็น 5 ของขวัญชิ้นเล็กที่น่าประทับใจ',
    feat4Title: 'ถุงของขวัญเอลฟ์',
    feat4Body: 'รวมทุกรายการที่คุณจองซื้อพร้อมยอดใช้จ่าย และคัดลอกรายการซื้อได้ทันที',
    budgetLineSuffix: 'หรือกำหนดงบประมาณต่อชิ้นเอง',
    ctaTitle: 'พร้อมจัดเตาผิงคริสต์มาสของคุณหรือยัง?',
    ctaBody:
      'เข้าสู่ระบบด้วย Google เพื่อสร้างบัญชี ออกแบบถุงเท้าใบแรก และเริ่มวง Secret Santa ของคุณ',
    connectingGoogle: 'กำลังเชื่อมต่อ Google...',
    footerRights: 'All rights reserved by Santa',
    footerTagline:
      'Secret Santa Stocking Stuffer Matcher · ของขวัญชิ้นเล็กสุดใส่ใจในงบของคุณ',
    countdownTitle: 'นับถอยหลังสู่วันคริสต์มาส',
    merryChristmas: 'สุขสันต์วันคริสต์มาส',
    christmasDayBanner: 'วันนี้คือวันคริสต์มาส!',
    locationSynced: 'ซิงค์ตำแหน่งแล้ว',
    localClock: 'เวลาท้องถิ่น',
    allowLocation: 'อนุญาตตำแหน่ง',
    updateLocation: 'อัปเดตตำแหน่ง',
    locating: 'กำลังระบุตำแหน่ง...',
    days: 'วัน',
    hours: 'ชั่วโมง',
    minutes: 'นาที',
    seconds: 'วินาที',
    locationUnsupported: 'เบราว์เซอร์นี้ไม่รองรับตำแหน่ง จึงใช้นาฬิกาของอุปกรณ์แทน',
    locationDenied:
      'สิทธิ์ตำแหน่งถูกบล็อก โปรดอนุญาตตำแหน่งในเบราว์เซอร์เพื่อซิงค์เวลาและภาษาตามพื้นที่',
    locationError: 'ไม่สามารถระบุพิกัดได้ในขณะนี้ กำลังแสดงเขตเวลาของอุปกรณ์',
    stockingHint: 'ขยับหรือคลิกเพื่อหมุนหิมะ',
    swirlSnow: 'หมุนหิมะ',
    naughtyOrNiceTitle: 'ใครเป็นเด็กดีหรือเด็กซนกันนะ?',
    naughtyOrNiceSubtitle:
      'ซานต้ากำลังตรวจรายชื่อถึงสองรอบก่อนคืนวันคริสต์มาสอีฟ แขวนถุงเท้าของคุณแล้วส่งมอบเซอร์ไพรส์แสนอบอุ่นกันเถอะ',
    totalVisitorsLabel: 'จำนวนผู้เข้าชมทั้งหมด',
    tryNamePlaceholder: 'ลองพิมพ์ชื่อของคุณบนป้ายแท็ก...',
    zoomTagLabel: 'ซูมป้ายชื่อ',
    zoomFullLabel: 'มุมมองเต็ม',
  },
};
