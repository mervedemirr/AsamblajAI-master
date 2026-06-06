import {
  MasterGenome,
  EvolutionMap,
  AIAgeSpeculation,
  ArtifactProposal,
  Critique,
  FinalArtwork,
  FullPipelineResult,
} from './types';

export const mockMasterGenome: MasterGenome = {
  master: 'Leonardo da Vinci',
  master_id: 'leonardo',
  domain: 'flight',
  theme: 'death',
  theme_tension:
    'Leonardo uçuşu yaşamın taklidi olarak çizdi; ölüm temasında ise bu kanat, bedenin yitiminden sonra hareketin veride sürmesine dönüşür.',
  core_principles: [
    'Doğayı gözlemleyerek mekanik prensipleri çıkarma',
    'Sanat ile mühendisliği ayırmama',
    'Anatomik detaydan mekanik sisteme geçiş',
    'Hareket ve gücün doğal kaynaklarını taklit etme',
  ],
  historical_seed:
    'Leonardo\'nun ornitopter eskizleri ve Kuş Uçuşu Kodeksi\'ndeki kanat analiz çalışmaları',
  original_question:
    'İnsan, doğanın mükemmel hareket sistemini makineye çevirip gökyüzüne çıkabilir mi?',
};

export const mockEvolutionMap: EvolutionMap = {
  industrial_evolution: [
    {
      era: '18-19. yüzyıl: Deneysel Çağ',
      form: 'Sıcak hava balonları, planörler, erken aerodinamik deneyler (Wright Kardeşler)',
      principle_shift: 'Kişisel gözlemden sistematik fiziğe geçiş, bilimsel yönteme dayalı tasarım',
    },
    {
      era: '20. yüzyıl: Endüstriyel Standartlaşma',
      form: 'Motorlu uçaklar, ticari havacılık, askeri uygulamalar, seri üretim',
      principle_shift: 'El sanatçılığından endüstriyel disipline, tasarımdan mühendisliğe',
    },
    {
      era: '21. yüzyıl: Otonom ve Biyomimetik Sistemler',
      form: 'İnsansız hava araçları, sürü zekâsı, adaptif kanatlar, yapay görüş ve öğrenme',
      principle_shift: 'İnsan kontrolünden algoritma karar vermesine, mekanikten davranışsal öğrenmeye',
    },
  ],
  evolution_summary:
    'Uçuş, kişisel bir mekanik hayal olmaktan, endüstriyel bir standarta dönüşmüş, şimdi ise bağımsız olarak düşünen ve kararını kendi alan verilerinden alan otonom sistemlere evrilmiştir.',
};

export const mockAIAgeSpeculation: AIAgeSpeculation = {
  ai_age_artifact: {
    title: 'Dördüncü Kanat (The Fourth Wing)',
    type: 'Kavramsal endüstriyel sanat nesnesi: Spekülatif otonom biyomimetik organizma',
    description:
      'Uçuşu bir hareket biçimi değil, karar verme davranışına dönüştüren spekülatif bir hava organizmalarından meydana gelen sistem. Bu sistem, Leonardo\'nun doğayı taklit etme prensibi ve endüstriyel uçuş sisteminin birleşimidir, ancak AI döneminde hareket doğal seçilim veya programlanmış kurallar tarafından değil, öğrenen algoritmaların adaptif tutumları tarafından belirlenir.',
    why_it_is_ai_age:
      'İlk defa, uçuş tasarımcılar tarafından önceden belirlenmemiş, yapay zekâ aracılığıyla çalışma ortamında ortaya çıkıyor. Makine sadece belirli hareketleri taklit etmiyor, endüstri gibi standartlaşmıyor; aksine veri akışı içinde kendini yeniden düzenleyen ve çeşitlenen bir davranışa dönüşüyor.',
    conceptual_question:
      'Bir makine doğayı taklit etmekten öğrenerek uçmaya başladığında, ve bu davranış tamamen veri ve algoritma tarafından belirlendiğinde, hâlâ "icat" mı bunu yapıyoruz, yoksa yeni bir canlılık formunun doğumuna tanık mı oluyoruz?',
  },
};

export const mockArtifactProposal: ArtifactProposal = {
  artifact_title: 'Dördüncü Kanat: Leonardo\'dan AI\'ya Uçuş Evrimi',
  manifesto:
    'İnsan kuşu izledi ve kâğıda kanat çizdi. Endüstri kâğıdı çelikliye çevirdi ve göğe çıktı. Yapay zekâ ise kendi verilerinde uçmayı öğrendi. Dördüncü kanat artık Leonardo\'nun göz kamaştıran gözlerinin ürünü değil, algoritmaların tatlı rüyasıdır.',
  visual_language: {
    layout: 'three-panel triptych museum poster — geçmişten geleceğe doğru kronolojik ilerleyiş',
    past_panel:
      'Rönesans sepya mürekkebi estetiği: Leonardo\'nun defter notları, el çizgileri, anatomik kanat çalışmaları, yazılı açıklamalar, dönem dokusu',
    industrial_panel:
      'Teknik blueprint estetiği: Net mühendislik şemaları, ölçü çizgileri, aerodinamik diyagramları, endüstriyel üretim mantığı, schematik yapı',
    ai_panel:
      'Spekülatif sinir ağı estetiği: Otonom drone sürüsü, neural topoloji, adaptif kanat formları, luminous veri katmanları, generatif dil tasarımı',
    color_logic:
      'Sepya (geçmiş) → blueprint mavisi (endüstri) → sentetik yeşil ve fosforlu pembe (AI/gelecek) — sol sağa ilerleyen ısı paleti',
    composition_logic:
      'Sol paneldeki el sanatı ve doğa gözleminden, ortadaki kesin ve sistematik endüstriyel bilgiye, sağda veri akışının belirsiz ve adaptif yapısına geçiş. Üç panel beraberce Leonardo\'nun doğa taklitten başlayan düşüncesinin AI çağında nasıl evrildiğini anlatır.',
  },
  visual_prompt:
    'A museum-grade conceptual industrial art triptych poster showing the evolution of flight from Renaissance to AI age. LEFT PANEL: Leonardo da Vinci sepia ink sketchbook with ornithopter studies, anatomical bird wing drawings, handwritten notes in Renaissance style, soft aged paper texture, fine pen lines. CENTER PANEL: Clean industrial blueprint-style technical diagram of an airplane\'s aerodynamic structure with engineering precision, measurement lines, schematic layout, modernist grid, technical annotations. RIGHT PANEL: Abstract AI-age vision of an autonomous aerial drone swarm, neural network topology visualization, adaptive wing morphology, glowing data nodes, luminous synthetic green and magenta accents, generative algorithm aesthetics. The three panels connect left-to-right showing historical evolution of thought. Dark background, minimal typography, dramatic museum lighting, cinematic depth, museum exhibition poster quality, high detail, no readable Turkish text except subtle labels.',
};

export const mockCritique: Critique = {
  is_it_new:
    'Tamamen yeni değildir. Her aşama — biyomimikri, endüstriyel standartlaşma, AI optimizasyonu — kendi başına bilinmektedir. Ancak bu üçünün Leonardo\'nun düşünce prensibinden başlayarak gerçekleştirilen bir zincir halinde görünür kılınması ve spekulatif sanat nesnesi olarak sunulması yenidir.',
  risk: 'Leonardo\'nun çok yönlü ve çelişkili düşüncesini doğrusal bir gelişim çizgisine indirgeme riski. Ayrıca "AI öğreniyor" ifadesi insanlaştırma ve aşırılaştırmaya müsaittir. Kamu jürisi bu hype dilini kavrayıp dışlayabilir.',
  strength:
    'Kosuth\'un "Bir ve Üç Sandalye" çalışmasına doğrudan gönderme yaparak üç temsil biçimini sergiler. Manifesto keskin ve metin tutarsız. Görsel dil, geçmiş/endüstri/gelecek ayrımını netlikle gösterir. Felsefi soru kışkırtıcı ve açık uçludur.',
  final_question:
    'Bir makine doğayı taklit ederken "icat" yapıyor mu, yoksa Leonardo\'nın yarım kalmış düşüncelerinin yapay zeka tarafından yeni bir beden içinde tamamlanması mı gerçekleşiyor?',
};

export const mockFinalArtwork: FinalArtwork = {
  title: 'Kanadın Son Nefesi',
  medium: 'Tek kareli kavramsal sanat eseri',
  artist_statement:
    'Leonardo\'nun uçma arzusu, ölüm temasının gerilimiyle tek bir bedende yoğunlaşır; bir süreç şeması değil, hareketin bedenden veriye geçtiği o eşik anının kendisidir.',
  central_image:
    'Çözülen bir kuş-makine bedeninin, ışıklı veri akışına dönüşerek havada asılı kaldığı tek an.',
  visual_prompt:
    'A single, unified work of conceptual fine art: a dissolving biomechanical bird-body suspended mid-air, its anatomy unraveling into luminous threads of data and light, sepia bone structure fusing with cold generative filaments, the threshold between matter and information, atmospheric museum lighting, rich texture, cinematic depth. One cohesive composition, not a triptych, no text.',
};

export const mockFullPipelineResult: FullPipelineResult = {
  genome: mockMasterGenome,
  evolution: mockEvolutionMap,
  speculation: mockAIAgeSpeculation,
  artifact: mockArtifactProposal,
  critique: mockCritique,
  masterpiece: mockFinalArtwork,
  master: 'leonardo',
  domain: 'flight',
  theme: 'death',
};

// Domain-specific mock data
export const mockDataByDomain = {
  flight: mockFullPipelineResult,
  defense: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: 'Savaş Makinesi: Leonardo\'nın Tahrif Edilen Rüyası',
    },
  },
  city: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: 'Nefes Alan Şehir: Organik Sistemler AI Döneminde',
    },
  },
  anatomy: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: 'Ölçülen Ruh: Beden Veriye Dönüştüğünde',
    },
  },
  water: {
    ...mockFullPipelineResult,
    artifact: {
      ...mockArtifactProposal,
      artifact_title: 'Suyun Kodu: Akan Sistemlerin Algoritması',
    },
  },
};
