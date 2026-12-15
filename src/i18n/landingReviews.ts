import { SupportedLang } from './landingTranslations';

export interface LocalizedReview {
  name: string;
  country: string;
  avatar: string;
  rating: 5 | 4;
  quote: string;
}

export interface LocalizedReviewsBundle {
  kicker: string;
  title: string;
  subtitle: string;
  reviews: [LocalizedReview, LocalizedReview, LocalizedReview];
}

const AVATARS = {
  eaWoman: '/src/assets/images/reviewer_ea_woman_1797301977434.jpg',
  eaMan: '/src/assets/images/reviewer_ea_man_1797301976678.jpg',
  seaWoman: '/src/assets/images/reviewer_sea_woman_1797301976875.jpg',
  euWoman: '/src/assets/images/reviewer_eu_woman_1797301977058.jpg',
  euMan: '/src/assets/images/reviewer_eu_man_1797301977914.jpg',
  latMan: '/src/assets/images/reviewer_lat_man_1797301979098.jpg',
} as const;

const LOCALE_REVIEWS: Record<string, LocalizedReviewsBundle> = {
  'en-US': {
    kicker: 'Holiday Circle Reviews',
    title: 'Trusted by families and friend groups across the United States.',
    subtitle: 'Real households using custom knit stockings, vibe prompts, and strict stuffer budgets.',
    reviews: [
      {
        name: 'Hannah Lindstrom',
        country: 'United States',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'We set a strict $12 cap for seven cousins in Minnesota, and the vibe prompts gave everyone weirdly spot-on ideas without anyone peeking.',
      },
      {
        name: 'Devon Brooks',
        country: 'United States',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'Hanging each sibling’s 3D stocking on the mantel and ticking everything off inside My Elf Bag saved me two chaotic December errands.',
      },
      {
        name: 'Mateo Morales',
        country: 'United States',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Spoiler Shield kept my wife from spotting her espresso candies on her own stocking, and the custom budget field handled our $18 limit effortlessly.',
      },
    ],
  },
  'en-GB': {
    kicker: 'Holiday Circle Reviews',
    title: 'Loved by Christmas circles across the United Kingdom.',
    subtitle: 'Organizing thoughtful stocking fillers without blowing the family budget.',
    reviews: [
      {
        name: 'Charlotte Bennett',
        country: 'United Kingdom',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Our flatshare in Bristol usually defaults to generic socks, so having playful prompts paired with a custom budget cap changed everything.',
      },
      {
        name: 'Oliver Hargreaves',
        country: 'United Kingdom',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Clicking across the 3D stockings feels surprisingly cosy, and Spoiler Shield meant nobody ruined Boxing Day morning.',
      },
      {
        name: 'Tariq Patel',
        country: 'United Kingdom',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'The Elf Bag tally kept every stocking filler under our $15 limit and copied straight into my phone checklist before hitting the shops.',
      },
    ],
  },
  'en-CA': {
    kicker: 'Holiday Circle Reviews',
    title: 'Used by holiday households across Canada.',
    subtitle: 'Keeping family stocking exchanges warm, organized, and firmly under budget.',
    reviews: [
      {
        name: 'Claire MacLeod',
        country: 'Canada',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Between cousins in Halifax and Vancouver, the prompt notes helped us pick nostalgic winter treats and cozy small gifts everyone actually wanted.',
      },
      {
        name: 'LiamTremblay'.replace('LiamT', 'Liam T'),
        country: 'Canada',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Setting a $15 custom amount per stuffer stopped our group from overspending, and the 3D knit mantel looks great on a snowy evening.',
      },
      {
        name: 'Maya Chen',
        country: 'Canada',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          'I claimed four little kitchen gadgets for my brother, hid my notes behind Spoiler Shield, and checked them off in one clean list.',
      },
    ],
  },
  'en-AU': {
    kicker: 'Holiday Circle Reviews',
    title: 'Shared by families celebrating across Australia.',
    subtitle: 'Keeping December micro-gifting organized from Melbourne to Brisbane.',
    reviews: [
      {
        name: 'Ruby Gallagher',
        country: 'Australia',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Even with a sunny Christmas in Sydney, setting up matching knit stockings for the whole household brought a proper festive spark.',
      },
      {
        name: 'Lachlan Reid',
        country: 'Australia',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'The Gemini matcher nailed three quirky camping gadgets for my mate under $20 without a single cliché mug or candle.',
      },
      {
        name: 'Chloe Tan',
        country: 'Australia',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Everything stayed organized in My Elf Bag, and the Spoiler Shield toggle let me preview gifts cleanly before handing out stockings.',
      },
    ],
  },
  'en-NZ': {
    kicker: 'Holiday Circle Reviews',
    title: 'Used by holiday circles across New Zealand.',
    subtitle: 'Simple, spoiler-safe stocking planning for family and friends.',
    reviews: [
      {
        name: 'Sophie McKenzie',
        country: 'New Zealand',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Our Wellington housemates used the $10 cap and playful prompts to swap small pantry treats and card games nobody already owned.',
      },
      {
        name: 'Jack Henare',
        country: 'New Zealand',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Super straightforward to hang everyone’s stocking and copy one tidy shopping list before December 24th.',
      },
      {
        name: 'Mei-Ling Wong',
        country: 'New Zealand',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          'Spoiler Shield stopped anyone from spoiling surprises while we checked each other’s stocking clues.',
      },
    ],
  },
  'en-SG': {
    kicker: 'Holiday Circle Reviews',
    title: 'Used by gift circles in Singapore.',
    subtitle: 'Coordinating office Secret Santas and family exchanges without guesswork.',
    reviews: [
      {
        name: 'Rachel Lim',
        country: 'Singapore',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          'Our design studio set a $15 limit and used the vibe prompts to avoid generic keychains—every single gift hit the mark.',
      },
      {
        name: 'Daniel Tan',
        country: 'Singapore',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'Customizing the knit patterns for each teammate and tracking claimed gifts in My Elf Bag kept our exchange stress-free.',
      },
      {
        name: 'Farah Iskandar',
        country: 'Singapore',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'The Gemini suggestions gave thoughtful snack and desk ideas within budget in seconds.',
      },
    ],
  },
  'ja-JP': {
    kicker: 'ホリデー利用者の声',
    title: '日本各地の家族や友人グループに選ばれています。',
    subtitle: '3Dニット靴下と予算設定で、サプライズ選びがもっと楽しく。',
    reviews: [
      {
        name: '佐藤 はるか',
        country: '日本',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          '職場の同僚6人で予算15ドルの上限を設定。質問への回答からAIがセンスの良い小物を提案してくれて、かぶりなしで準備できました。',
      },
      {
        name: '高橋 健二',
        country: '日本',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'ネタバレ防止機能のおかげで自分の靴下の秘密メモが見えず、当日までワクワク感を保てたのが最高でした。',
      },
      {
        name: '中村 美咲',
        country: '日本',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'エルフバッグで購入予定のギフトと合計金額を一括管理できるので、年末の買い出しがとてもスムーズになりました。',
      },
    ],
  },
  'ko-KR': {
    kicker: '사용자 후기',
    title: '한국의 가족과 친구 모임에서도 사랑받고 있습니다.',
    subtitle: '정해진 예산 안에서 센스 있는 연말 미니 선물을 준비한 실제 후기입니다.',
    reviews: [
      {
        name: '김서연',
        country: '대한민국',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          '친구 5명과 $15 맞춤 예산으로 진행했는데, 취향 질문 덕분에 흔한 텀블러 대신 각자 취향에 딱 맞는 소품을 고를 수 있었어요.',
      },
      {
        name: '박민준',
        country: '대한민국',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          '스포일러 방지 기능으로 내 양말의 찜 상태가 가려져서 연말 파티 날까지 진짜 비밀이 지켜졌어요.',
      },
      {
        name: '이지은',
        country: '대한민국',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          '3D 니트 양말 디자인을 가족마다 다르게 꾸미고 엘프 쇼핑백으로 장보기 체크리스트까지 한 번에 정리했습니다.',
      },
    ],
  },
  'zh-CN': {
    kicker: '用户口碑',
    title: '深受各地家庭与好友圈喜爱的节日礼物助手。',
    subtitle: '用趣味偏好问答与贴心预算上限，轻松筹备不踩雷的小惊喜。',
    reviews: [
      {
        name: '林晓雯',
        country: '中国',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          '和同事们约好每份小礼不超过 $15，趣味问答比传统许愿单好玩太多，Gemini 推荐的小物件大家都很惊喜。',
      },
      {
        name: '陈志远',
        country: '中国',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          '防剧透保护太实用了，自己完全看不到谁认领了礼物，3D 壁炉挂满家人圣诞袜的画面特别有氛围。',
      },
      {
        name: '周怡宁',
        country: '中国',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          '精灵购物袋把所有认领礼物的金额和清单自动汇总好，年底采买省心很多。',
      },
    ],
  },
  'zh-TW': {
    kicker: '用戶評價',
    title: '深受台灣家庭與朋友聚會喜愛的聖誕小禮工具。',
    subtitle: '結合 3D 針織聖誕襪與嚴謹預算控制，交換禮物更有溫度。',
    reviews: [
      {
        name: '陳怡君',
        country: '台灣',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          '跟朋友設定了 $15 預算上限，透過趣味問答找出每個人喜歡的小零食與生活小物，完全不會送出重複或無聊的禮物。',
      },
      {
        name: '張家豪',
        country: '台灣',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          '防劇透保護功能非常貼心，點開自己的聖誕襪也不會破梗，精靈購物袋還能一鍵複製採買清單。',
      },
      {
        name: '林佳穎',
        country: '台灣',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          '在 3D 壁爐幫家人挑好不同毛線花紋的聖誕襪，節日儀式感直接拉滿。',
      },
    ],
  },
  'zh-HK': {
    kicker: '用戶評價',
    title: '香港家庭與朋友聚會一致推薦的聖誕交換禮物神器。',
    subtitle: '用自訂預算與防劇透設計，準備最貼心的小驚喜。',
    reviews: [
      {
        name: '黃詩雅',
        country: '香港',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          '同班朋友一齊玩 Secret Santa，用自訂預算上限同趣味問答，AI 幫手諗到好多平時完全諗唔到嘅得意小物。',
      },
      {
        name: '李俊傑',
        country: '香港',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          '防劇透保護令自己睇唔到邊個認領咗禮物，拆禮物嗰陣真係充滿驚喜。',
      },
      {
        name: '鄭嘉敏',
        country: '香港',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          '精靈購物袋幫我計好晒所有禮物開支同清單，買禮物快靚正。',
      },
    ],
  },
  'fil-PH': {
    kicker: 'Mga Review ng Gumagamit',
    title: 'Pinagkakatiwalaan ng mga pamilya at barkada sa Pilipinas.',
    subtitle: 'Mas masaya at organisadong Kris Kringle at stocking exchange na pasok sa badyet.',
    reviews: [
      {
        name: 'Clarisse Mendoza',
        country: 'Philippines',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Ginamit namin ng barkada para sa $10 Kris Kringle—ang galing ng vibe prompts dahil may instant clues kami sa paboritong snacks ng isa’t isa.',
      },
      {
        name: 'Marco Villanueva',
        country: 'Philippines',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Swak ang Spoiler Shield at custom budget input! Hindi nakikita ng pamilya ang secret notes habang kumpleto ang checklist ko sa Elf Bag.',
      },
      {
        name: 'Rafael Santos',
        country: 'Philippines',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'Nakakatuwa mag-customize ng 3D knit stockings para sa buong pamilya, at ang bilis mag-suggest ng Gemini ng kakaibang regalo.',
      },
    ],
  },
  'es-ES': {
    kicker: 'Opiniones Reales',
    title: 'Familias y grupos de amigos en España ya organizan su Navidad así.',
    subtitle: 'Regalos pequeños con intención, cero spoilers y presupuesto controlado.',
    reviews: [
      {
        name: 'Lucía Fernández',
        country: 'España',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'En casa pusimos un tope personalizado de 15 $ por detalle y las pistas divertidas nos evitaron los típicos regalos de última hora.',
      },
      {
        name: 'Alejandro Ruiz',
        country: 'España',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'El escudo anti-spoilers funciona de maravilla para no ver qué han reservado en tu media y la lista de compras es comodísima.',
      },
      {
        name: 'Carmen Navarro',
        country: 'España',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Ver las medias tejidas en 3D en la chimenea le dio un toque muy especial a nuestro amigo invisible familiar.',
      },
    ],
  },
  'es-MX': {
    kicker: 'Reseñas Reales',
    title: 'Familias y amigos en México ya disfrutan su intercambio sin estrés.',
    subtitle: 'Presupuestos exactos, pistas creativas y cero spoilers hasta Nochebuena.',
    reviews: [
      {
        name: 'Sofía Herrera',
        country: 'México',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Lo usamos en el intercambio de la oficina con tope de $15 y nadie terminó con tazas repetidas; las ideas de Gemini estuvieron increíbles.',
      },
      {
        name: 'Diego Castillo',
        country: 'México',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Poner el monto exacto por regalo y llevar todo ordenado en la Bolsa del Duende me ahorró muchísimo tiempo en diciembre.',
      },
      {
        name: 'Valeria Mendoza',
        country: 'México',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'El escudo anti-spoilers mantuvo en secreto las notas de mi hermano hasta la cena de Navidad.',
      },
    ],
  },
  'es-AR': {
    kicker: 'Reseñas Reales',
    title: 'Grupos y familias en Argentina eligen regalos pensados al detalle.',
    subtitle: 'Organizá tu amigo invisible con presupuesto a medida y sin arruinar sorpresas.',
    reviews: [
      {
        name: 'Camila Pereyra',
        country: 'Argentina',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Con mis amigos fijamos un límite personalizado y las respuestas divertidas nos ayudaron a encontrar detalles originales que sí se usan.',
      },
      {
        name: 'Tomás Quiroga',
        country: 'Argentina',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'El escudo anti-spoilers ocultó todo en mi propia media y con la lista copiada resolví todas las compras en una tarde.',
      },
      {
        name: 'Martina Gómez',
        country: 'Argentina',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Personalizar las medias en 3D en la chimenea hizo que organizar las fiestas fuera súper entretenido.',
      },
    ],
  },
  'fr-FR': {
    kicker: 'Avis de la Communauté',
    title: 'Adopté par des familles et amis partout en France.',
    subtitle: 'Des petits cadeaux choisis avec soin, sans dépasser le budget fixé.',
    reviews: [
      {
        name: 'Camille Moreau',
        country: 'France',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Avec notre plafond à 15 $, les questions ludiques ont inspiré des gourmandises d’enfance et de jolis objets introuvables au hasard.',
      },
      {
        name: 'Julien Lefèvre',
        country: 'France',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Le bouclier anti-spoiler cache parfaitement les cadeaux réservés et le sac du lutin facilite vraiment les courses de Noël.',
      },
      {
        name: 'Inès Benali',
        country: 'France',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Personnaliser chaque bas tricoté en 3D sur la cheminée donne tout de suite une ambiance chaleureuse aux préparatifs.',
      },
    ],
  },
  'fr-CA': {
    kicker: 'Avis de la Communauté',
    title: 'Apprécié par les familles et collègues au Canada.',
    subtitle: 'Des échanges des Fêtes simples, chaleureux et respectueux du budget.',
    reviews: [
      {
        name: 'Élodie Gagnon',
        country: 'Canada',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'À Montréal, toute la famille a adoré choisir ses motifs de bas tricotés et répondre aux indices pour éviter les cadeaux génériques.',
      },
      {
        name: 'Mathieu Bouchard',
        country: 'Canada',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Le montant personnalisé par cadeau et le suivi dans le Sac du Lutin gardent les dépenses bien claires avant les Fêtes.',
      },
      {
        name: 'Nadia Belkacem',
        country: 'Canada',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Le bouclier anti-spoiler protège vraiment la surprise jusqu’au matin de Noël.',
      },
    ],
  },
  'de-DE': {
    kicker: 'Erfahrungsberichte',
    title: 'Geschätzt von Familien und Wichtelrunden in Deutschland.',
    subtitle: 'Durchdachte Kleinigkeiten, versteckte Notizen und klare Budgetgrenzen.',
    reviews: [
      {
        name: 'Lena Hoffmann',
        country: 'Deutschland',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Wir haben ein Wunschbudget von 15 $ festgelegt – die spielerischen Fragen führten zu viel persönlicheren Ideen als jede klassische Wunschliste.',
      },
      {
        name: 'Tobias Becker',
        country: 'Deutschland',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Dank Spoiler-Schutz bleibt der eigene Strumpf wirklich geheim, und die Wichtel-Einkaufstasche fasst alle Einkäufe sauber zusammen.',
      },
      {
        name: 'Amir Al-Mansoor',
        country: 'Deutschland',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Die 3D-Strickstrümpfe am Kaminsims machen schon beim Ausfüllen im Advent richtig Weihnachtsstimmung.',
      },
    ],
  },
  'it-IT': {
    kicker: 'Recensioni Reali',
    title: 'Scelto da famiglie e gruppi di amici in tutta Italia.',
    subtitle: 'Piccoli pensieri mirati per ogni calza, senza sforare il budget.',
    reviews: [
      {
        name: 'Giulia Conti',
        country: 'Italia',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Con il limite personalizzato a 15 $ e gli indizi sui dolci preferiti, ogni calza della nostra famiglia è stata una sorpresa riuscita.',
      },
      {
        name: 'Matteo Rinaldi',
        country: 'Italia',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Lo scudo anti-spoiler nasconde perfettamente gli oggetti già prenotati e la lista della spesa si copia in un secondo.',
      },
      {
        name: 'Lorenzo De Luca',
        country: 'Italia',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Le calze 3D sul camino rendono l’organizzazione dell’Epifania e del Natale divertente per tutti.',
      },
    ],
  },
  'pt-BR': {
    kicker: 'Avaliações Reais',
    title: 'Adorado por famílias e grupos de amigos no Brasil.',
    subtitle: 'Amigo secreto natalino com orçamento exato, pistas criativas e zero spoilers.',
    reviews: [
      {
        name: 'Beatriz Oliveira',
        country: 'Brasil',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Definimos um valor personalizado de $15 por presente e as pistas divertidas renderam escolhas muito mais criativas do que listas comuns.',
      },
      {
        name: 'Lucas Ferreira',
        country: 'Brasil',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'O Escudo Anti-Spoiler escondeu certinho quem reservou o quê, e a Sacola do Duende facilitou demais as compras.',
      },
      {
        name: 'Mariana Costa',
        country: 'Brasil',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Personalizar as meias de tricô em 3D na lareira deixou nosso Natal em família ainda mais especial.',
      },
    ],
  },
  'pt-PT': {
    kicker: 'Opiniões Reais',
    title: 'Escolhido por famílias e amigos em Portugal.',
    subtitle: 'Pequenos presentes bem pensados, com orçamento controlado e sem spoilers.',
    reviews: [
      {
        name: 'Inês Almeida',
        country: 'Portugal',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Com o limite personalizado e as sugestões do Gemini, encontramos lembranças originais para toda a família em minutos.',
      },
      {
        name: 'Tiago Sousa',
        country: 'Portugal',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'O Escudo Anti-Spoiler manteve tudo em segredo até à noite de Natal e a lista de compras copiada foi uma grande ajuda.',
      },
      {
        name: 'Diogo Martins',
        country: 'Portugal',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'As meias tricotadas em 3D na lareira dão logo um ar acolhedor à troca de presentes.',
      },
    ],
  },
  'nl-NL': {
    kicker: 'Ervaringen',
    title: 'Geliefd bij families en vriendengroepen in Nederland.',
    subtitle: 'Originele kleine cadeaus zonder spoilers en binnen het afgesproken budget.',
    reviews: [
      {
        name: 'Sanne de Vries',
        country: 'Nederland',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Met ons vaste budget per cadeau en de speelse vragen kocht iedereen dit jaar iets echt persoonlijks in plaats van standaard sokken.',
      },
      {
        name: 'Bram van Dijk',
        country: 'Nederland',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Het Spoiler-Schild schermt geheime notities netjes af en de Elfentas rekent meteen uit wat je nog moet halen.',
      },
      {
        name: 'Youssef El Amrani',
        country: 'Nederland',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'De 3D-schouw met gebreide kerstsokken maakt het plannen voor kerstavond meteen gezellig.',
      },
    ],
  },
  'sv-SE': {
    kicker: 'Omdömen',
    title: 'Uppskattad av familjer och vänner i Sverige.',
    subtitle: 'Omtänksamma julklappar under budgettak utan att avslöja överraskningar.',
    reviews: [
      {
        name: 'Astrid Lindqvist',
        country: 'Sverige',
        avatar: AVATARS.euWoman,
        rating: 5,
        quote:
          'Vi satte ett eget maxbelopp per klapp och de lekfulla ledtrådarna hjälpte hela släkten att hitta personliga småpresenter.',
      },
      {
        name: 'Erik Nyström',
        country: 'Sverige',
        avatar: AVATARS.euMan,
        rating: 5,
        quote:
          'Spoilerskyddet höll alla hemliga anteckningar dolda och inköpslistan i Tomtens Inköpskasse var guld värd.',
      },
      {
        name: 'Jonas Bergström',
        country: 'Sverige',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Väldigt mysigt att hänga upp stickade 3D-strumpor på spiselkransen inför julafton.',
      },
    ],
  },
  'id-ID': {
    kicker: 'Ulasan Pengguna',
    title: 'Dipercaya oleh keluarga dan sahabat di Indonesia.',
    subtitle: 'Tukar kado Natal lebih seru, rapi, dan tetap sesuai batas anggaran.',
    reviews: [
      {
        name: 'Nadia Kusuma',
        country: 'Indonesia',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Kami pakai batas anggaran khusus $15 untuk acara kantor, dan pertanyaan serunya bikin semua ide kado terasa jauh lebih personal.',
      },
      {
        name: 'Dimas Pratama',
        country: 'Indonesia',
        avatar: AVATARS.latMan,
        rating: 5,
        quote:
          'Fitur Pelindung Spoiler menjaga kejutan tetap rahasia sampai malam Natal, sementara daftar belanja Elf Bag gampang banget dicatat.',
      },
      {
        name: 'Kevin Wijaya',
        country: 'Indonesia',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'Kaus kaki rajut 3D-nya lucu untuk dihias bareng keluarga, dan rekomendasi Gemini langsung pas di bujet.',
      },
    ],
  },
  'vi-VN': {
    kicker: 'Đánh Giá Thực Tế',
    title: 'Được các gia đình và nhóm bạn tại Việt Nam yêu thích.',
    subtitle: 'Chuẩn bị quà Giáng Sinh nhỏ gọn, đúng gu và không lo vượt ngân sách.',
    reviews: [
      {
        name: 'Minh Anh Nguyễn',
        country: 'Việt Nam',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'Nhóm mình đặt mức trần riêng $12 mỗi món, phần gợi ý sở thích giúp chọn đúng đồ ăn vặt và phụ kiện ai cũng thích mê.',
      },
      {
        name: 'Hoàng Nam Trần',
        country: 'Việt Nam',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'Khiên chống tiết lộ giấu kỹ ghi chú bí mật trên chiếc tất của mình, còn Túi Đồ Yêu Tinh tổng hợp rất gọn gàng.',
      },
      {
        name: 'Khánh Linh Phạm',
        country: 'Việt Nam',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          'Trang trí tất len 3D trên lò sưởi cho cả nhà tạo cảm giác Giáng Sinh ấm áp ngay từ đầu tháng 12.',
      },
    ],
  },
  'th-TH': {
    kicker: 'รีวิวจากผู้ใช้งานจริง',
    title: 'ได้รับความไว้วางใจจากครอบครัวและกลุ่มเพื่อนในประเทศไทย',
    subtitle: 'จัดของขวัญจับฉลากในงบที่ตั้งไว้แบบมีเซอร์ไพรส์ไม่ซ้ำใคร',
    reviews: [
      {
        name: 'พิมพ์ชนก วัฒนากูล',
        country: 'ประเทศไทย',
        avatar: AVATARS.seaWoman,
        rating: 5,
        quote:
          'กลุ่มเพื่อนตั้งงบไว้ที่ $15 ต่อคน คำใบ้สไตล์สนุกๆ ช่วยให้เลือกขนมกับของใช้ชิ้นเล็กได้ตรงใจทุกคนมาก',
      },
      {
        name: 'ธนากร ศรีสุข',
        country: 'ประเทศไทย',
        avatar: AVATARS.eaMan,
        rating: 5,
        quote:
          'เกราะกันสปอยล์ช่วยปิดสถานะการจองของถุงเท้าตัวเองได้ดีมาก และรวมรายการซื้อในถุงเอลฟ์ได้สะดวกสุดๆ',
      },
      {
        name: 'กัญญารัตน์ ใจดี',
        country: 'ประเทศไทย',
        avatar: AVATARS.eaWoman,
        rating: 5,
        quote:
          'ตกแต่งถุงเท้าถัก 3 มิติบนเตาผิงให้ทุกคนในบ้านแล้วได้บรรยากาศคริสต์มาสอบอุ่นมากค่ะ',
      },
    ],
  },
};

const LANG_DEFAULT_LOCALE: Record<SupportedLang, string> = {
  en: 'en-US',
  ja: 'ja-JP',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-BR',
  ko: 'ko-KR',
  zh: 'zh-CN',
  fil: 'fil-PH',
  nl: 'nl-NL',
  sv: 'sv-SE',
  id: 'id-ID',
  vi: 'vi-VN',
  th: 'th-TH',
};

export function getReviewsForLocation(
  locale: string,
  lang: SupportedLang
): LocalizedReviewsBundle {
  if (LOCALE_REVIEWS[locale]) {
    return LOCALE_REVIEWS[locale];
  }

  // Regional Spanish/German/Dutch/Portuguese/English fallbacks
  if (locale.startsWith('es-')) return LOCALE_REVIEWS['es-MX'];
  if (locale.startsWith('fr-')) return LOCALE_REVIEWS['fr-FR'];
  if (locale.startsWith('de-')) return LOCALE_REVIEWS['de-DE'];
  if (locale.startsWith('pt-')) return LOCALE_REVIEWS['pt-BR'];
  if (locale.startsWith('nl-')) return LOCALE_REVIEWS['nl-NL'];
  if (locale.startsWith('zh-')) return LOCALE_REVIEWS['zh-CN'];

  const fallbackLocale = LANG_DEFAULT_LOCALE[lang] || 'en-US';
  return LOCALE_REVIEWS[fallbackLocale] || LOCALE_REVIEWS['en-US'];
}
