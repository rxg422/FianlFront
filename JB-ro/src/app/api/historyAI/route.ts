import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type HistorySeed = {
  id: number;
  title: string;
  desc: string;
  tag: string;
  date: string;
  place: string;
  relatedSites: string[];
  facts: string[];
};

type HistoryStory = {
  id: number;
  title: string;
  desc: string;
  fullDesc: string;
  tag: string;
  date: string;
  place: string;
  relatedSites: string[];
};

const HISTORY_SEEDS: HistorySeed[] = [
  {
    id: 1,
    title: '무왕의 꿈이 남은 왕궁리 유적',
    desc: '익산 왕궁리 유적은 백제 무왕 시기의 왕궁 관련 유적으로 전해집니다.',
    tag: '백제',
    date: '7세기',
    place: '익산 왕궁리 유적',
    relatedSites: ['왕궁리 유적', '왕궁리 오층석탑', '국립익산박물관'],
    facts: [
      '익산 왕궁리 유적은 백제 무왕 시기의 왕궁 관련 유적으로 전해집니다.',
      '유적에서는 건물터와 담장, 공방터 같은 흔적이 확인되었습니다.',
      '왕궁리 오층석탑은 백제 이후 익산 지역의 불교 문화를 보여 줍니다.',
      '왕궁리 유적은 백제역사유적지구의 하나로 세계유산에 올랐습니다.'
    ]
  },
  {
    id: 2,
    title: '무장포고문이 울린 고창 무장기포지',
    desc: '고창 무장기포지는 동학농민혁명의 큰 흐름이 시작된 장소입니다.',
    tag: '조선',
    date: '1894년',
    place: '고창 무장기포지',
    relatedSites: ['무장기포지', '무장읍성', '고창 동학농민혁명 기념지'],
    facts: [
      '1894년, 동학농민군은 고창 무장에서 무장포고문을 발표했습니다.',
      '무장기포는 농민군이 조직적으로 봉기하는 중요한 계기가 되었습니다.',
      '이 움직임은 전북 전역으로 번지며 동학농민혁명의 불길을 키웠습니다.',
      '고창 무장기포지는 그날의 선언과 저항을 기억하는 유적입니다.'
    ]
  },
  {
    id: 3,
    title: '태조의 어진을 모신 경기전',
    desc: '전주 경기전은 조선을 세운 태조 이성계의 어진을 모신 곳입니다.',
    tag: '조선',
    date: '1410년',
    place: '전주 경기전',
    relatedSites: ['경기전', '전주사고', '전주한옥마을'],
    facts: [
      '전주 경기전은 조선을 세운 태조 이성계의 어진을 모신 공간입니다.',
      '경기전은 정유재란 때 불탄 뒤 1614년에 다시 세워졌습니다.',
      '이곳은 조선 왕실의 뿌리를 전주에서 기리는 장소였습니다.',
      '오늘날 경기전은 전주 한옥마을과 함께 조선의 기억을 전하고 있습니다.'
    ]
  },
  {
    id: 4,
    title: '실록을 지켜낸 적상산성',
    desc: '무주 적상산성은 조선의 소중한 기록을 지켜낸 산성입니다.',
    tag: '조선',
    date: '17세기',
    place: '무주 적상산',
    relatedSites: ['적상산성', '적상산 사고지', '안국사'],
    facts: [
      '1614년, 조선은 무주 적상산성 안에 왕실 기록을 보관할 사고를 설치했습니다.',
      '인조 때에는 묘향산에 있던 조선왕조실록이 적상산사고로 옮겨졌습니다.',
      '험준한 산세와 성벽은 전란 속에서 기록을 지키는 방패가 되었습니다.',
      '적상산사고지는 지금도 조선의 기록 문화를 전하는 장소로 남아 있습니다.'
    ]
  },
  {
    id: 5,
    title: '황산에서 왜구를 꺾은 이성계',
    desc: '고려 말 이성계는 남원 황산에서 왜구를 물리치며 명성을 얻었습니다.',
    tag: '고려',
    date: '1380년',
    place: '남원 황산대첩비지',
    relatedSites: ['황산대첩비지', '피바위', '운봉읍'],
    facts: [
      '1380년, 이성계는 남원 운봉 황산에서 왜구를 크게 물리쳤습니다.',
      '황산대첩은 고려 말 왜구의 침입을 막아낸 대표적인 전투였습니다.',
      '이 승리는 이성계가 조선 건국 이전에 명성을 쌓는 계기가 되었습니다.',
      '남원 황산대첩비지는 당시 전투의 기억을 오늘까지 전하고 있습니다.'
    ]
  },
  {
    id: 6,
    title: '김제 벽골제, 물길을 세우다',
    desc: '김제 벽골제는 고대 농경 사회의 수리 문화를 보여 주는 유적입니다.',
    tag: '삼국시대',
    date: '330년',
    place: '김제 벽골제',
    relatedSites: ['벽골제', '김제 지평선 축제장', '금산사'],
    facts: [
      '김제 벽골제는 삼국시대에 만들어진 고대 저수지 유적입니다.',
      '넓은 평야에 물을 대기 위해 큰 규모의 제방과 수문이 세워졌습니다.',
      '벽골제는 농경 사회의 수리 기술을 보여 주는 중요한 유산입니다.',
      '오늘날 벽골제 일대에서는 김제의 농경 문화가 함께 전해지고 있습니다.'
    ]
  },
  {
    id: 7,
    title: '고창 고인돌, 선사인의 무덤을 남기다',
    desc: '고창 고인돌 유적은 선사 시대의 장례 문화를 보여 주는 세계유산입니다.',
    tag: '선사',
    date: '선사시대',
    place: '고창 고인돌 유적',
    relatedSites: ['고창 고인돌 유적', '고창 고인돌 박물관', '죽림리 고인돌군'],
    facts: [
      '고창 고인돌 유적은 선사 시대의 무덤 문화를 보여 주는 유적입니다.',
      '많은 고인돌은 당시 사람들이 장례를 치른 방식을 전하고 있습니다.',
      '거대한 돌을 옮기고 세운 흔적은 공동체의 힘을 짐작하게 합니다.',
      '고창 고인돌 유적은 세계유산으로 등재되어 오늘까지 전해지고 있습니다.'
    ]
  },
  {
    id: 8,
    title: '읍성을 지켜낸 고창 모양성',
    desc: '고창읍성은 조선 시대 왜적의 침입에 대비해 쌓은 성곽입니다.',
    tag: '조선',
    date: '1453년',
    place: '고창읍성',
    relatedSites: ['고창읍성', '객사', '동헌'],
    facts: [
      '고창읍성은 조선 시대에 왜적의 침입을 막기 위해 쌓은 성곽입니다.',
      '성 안에는 관아와 여러 시설이 자리해 지역을 지키는 중심지가 되었습니다.',
      '모양성이라는 이름으로도 불리며 고창의 대표적인 성곽 유산입니다.',
      '지금도 성벽을 따라 걸으며 조선 시대 읍성의 모습을 살펴볼 수 있습니다.'
    ]
  }
];

function pickRandom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function cleanSentence(value: unknown) {
  return String(value || '')
    .replace(/\r\n/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanFullDesc(value: unknown) {
  const paragraphs = String(value || '')
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);

  return paragraphs.join('\n\n');
}

function fallbackFromSeed(seed: HistorySeed): HistoryStory {
  return {
    id: Date.now(),
    title: seed.title,
    desc: seed.desc,
    fullDesc: seed.facts.join('\n\n'),
    tag: seed.tag,
    date: seed.date,
    place: seed.place,
    relatedSites: seed.relatedSites
  };
}

function isValidFullDesc(fullDesc: string) {
  const paragraphs = fullDesc.split('\n\n').filter(Boolean);

  if (paragraphs.length < 3 || paragraphs.length > 4) return false;

  return paragraphs.every((paragraph) => {
    const sentenceCount = paragraph
      .split(/[.!?。！？]/)
      .map((part) => part.trim())
      .filter(Boolean).length;

    return sentenceCount <= 1 && paragraph.length >= 20 && paragraph.length <= 90;
  });
}

function hasEnglish(value: string) {
  return /[a-zA-Z]/.test(value);
}

async function polishStory(seed: HistorySeed) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;

  if (!GROQ_API_KEY) {
    throw new Error('API 키가 없습니다.');
  }

  const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      response_format: { type: 'json_object' },
      temperature: 0.25,
      messages: [
        {
          role: 'system',
          content: `
너는 전북 역사 여행 카드의 문장을 다듬는 한국어 편집자입니다.

반드시 아래 규칙을 지키세요.

1. 제공된 사실만 사용하세요.
2. 새로운 인물, 연도, 사건, 장소를 만들지 마세요.
3. 제목, 요약, 시대, 연도, 장소, 관련 유적지는 바꾸지 마세요.
4. 본문은 3개 또는 4개의 문단으로 작성하세요.
5. 각 문단에는 한 문장만 작성하세요.
6. 문단 사이는 반드시 "\\n\\n"로 구분하세요.
7. 모든 문장은 존댓말로 작성하세요.
8. 한자와 영어를 쓰지 마세요.
9. 백과사전 설명보다 역사 이야기처럼 자연스럽게 다듬으세요.
10. 반드시 순수 JSON 객체만 응답하세요.
          `
        },
        {
          role: 'user',
          content: `
제목:
${seed.title}

요약:
${seed.desc}

시대:
${seed.tag}

연도:
${seed.date}

장소:
${seed.place}

관련 유적지:
${seed.relatedSites.join(', ')}

사용 가능한 사실:
${seed.facts.map((fact, index) => `${index + 1}. ${fact}`).join('\n')}

위 사실만 사용해서 fullDesc만 자연스럽게 다듬으세요.

{
  "fullDesc": "첫 번째 문장입니다.\\n\\n두 번째 문장입니다.\\n\\n세 번째 문장입니다.\\n\\n네 번째 문장입니다."
}
          `
        }
      ]
    })
  });

  if (!groqRes.ok) {
    throw new Error('Groq 응답 실패');
  }

  const aiData = await groqRes.json();
  const content = aiData?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('AI 응답 없음');
  }

  const parsed = JSON.parse(content);
  const fullDesc = cleanFullDesc(parsed.fullDesc);

  if (!isValidFullDesc(fullDesc) || hasEnglish(fullDesc)) {
    throw new Error('AI 문장 품질 미달');
  }

  return {
    id: Date.now(),
    title: seed.title,
    desc: seed.desc,
    fullDesc,
    tag: seed.tag,
    date: seed.date,
    place: seed.place,
    relatedSites: seed.relatedSites
  };
}

export async function GET() {
  const seed = pickRandom(HISTORY_SEEDS);

  try {
    const story = await polishStory(seed);
    return NextResponse.json(story);
  } catch (error) {
    return NextResponse.json(fallbackFromSeed(seed));
  }
}