// Static (front-end only) knowledge base for the AI assistant demo.

export interface AiProperty {
  title: string;
  price: string;
  period?: string;
  tags: string[];
  image: string;
  match: number;
}

export interface AiReply {
  text: string;
  properties?: AiProperty[];
  note?: string;
  followUps: string[];
}

export interface AiEntry {
  question: string;
  keywords: string[];
  reply: AiReply;
}

export const STARTER_QUESTIONS: string[] = [
  'Find a 2-bedroom apartment under $1,500 in New York',
  'Show me villas with a private pool',
  'Which areas are close to good schools?',
  'Are there pet-friendly apartments?',
];

export const FALLBACK_REPLY: AiReply = {
  text: "I can help you discover, filter and compare properties. Try asking about a budget, a city, the number of bedrooms, or amenities like a gym, pool or pet-friendly buildings.",
  followUps: STARTER_QUESTIONS.slice(0, 3),
};

const LOFT: AiProperty = {
  title: 'Brooklyn Heights Loft',
  price: '$1,450',
  period: '/mo',
  tags: ['2 Bed', '1 Bath'],
  image: '/assets/images/assistant-1.jpg',
  match: 98,
};
const UNIT: AiProperty = {
  title: 'Chelsea Modern Flat',
  price: '$1,390',
  period: '/mo',
  tags: ['2 Bed', '1 Bath'],
  image: '/assets/images/assistant - 2.jpg',
  match: 94,
};
const HARLEM: AiProperty = {
  title: 'Harlem Renovated Unit',
  price: '$1,500',
  period: '/mo',
  tags: ['2 Bed', '1 Bath'],
  image: '/assets/images/assistant-3.jpg',
  match: 88,
};

export const KNOWLEDGE_BASE: AiEntry[] = [
  {
    question: 'Find a 2-bedroom apartment under $1,500 in New York',
    keywords: ['2-bedroom', '2 bedroom', 'under $1,500', 'new york', 'apartment'],
    reply: {
      text: "I've found 3 properties that match your exact criteria.",
      properties: [LOFT, UNIT, HARLEM],
      note: 'These listings are ranked based on your priority for natural light and price.',
      followUps: ['Show me options with gyms', 'Increase budget to $1,800', 'Are pets allowed?'],
    },
  },
  {
    question: 'Show me options with gyms',
    keywords: ['gym', 'fitness'],
    reply: {
      text: 'Two of those buildings include a residents-only gym. The Brooklyn Heights Loft also has a rooftop terrace and a bike room.',
      properties: [LOFT, UNIT],
      followUps: ['Increase budget to $1,800', 'Are pets allowed?'],
    },
  },
  {
    question: 'Increase budget to $1,800',
    keywords: ['budget', '1,800', 'increase', 'higher', 'more expensive'],
    reply: {
      text: 'With a $1,800 budget you unlock 2 more options, including a newly built unit with a balcony and in-unit laundry.',
      properties: [
        {
          title: 'Williamsburg Skyline Suite',
          price: '$1,780',
          period: '/mo',
          tags: ['2 Bed', '2 Bath'],
          image: '/assets/images/assistant-1.jpg',
          match: 96,
        },
        LOFT,
        HARLEM,
      ],
      followUps: ['Show me options with gyms', 'Are pets allowed?'],
    },
  },
  {
    question: 'Are pets allowed?',
    keywords: ['pet', 'dog', 'cat', 'pets'],
    reply: {
      text: 'Yes. Both the Brooklyn Heights Loft and the Harlem Renovated Unit are pet-friendly (cats and dogs under 25 kg). Chelsea Modern Flat allows cats only. A small pet deposit may apply.',
      followUps: ['Show me options with gyms', 'Increase budget to $1,800'],
    },
  },
  {
    question: 'Show me villas with a private pool',
    keywords: ['villa', 'pool', 'swimming'],
    reply: {
      text: 'Here are the top villas with a private pool, sorted by how well they match your search so far.',
      properties: [
        {
          title: 'Palm Hills Villa',
          price: '$720,000',
          tags: ['5 Bed', '4 Bath', 'Pool'],
          image: '/assets/images/assistant-3.jpg',
          match: 97,
        },
        {
          title: 'Lakeview Family Villa',
          price: '$610,000',
          tags: ['4 Bed', '3 Bath', 'Pool'],
          image: '/assets/images/assistant-1.jpg',
          match: 91,
        },
      ],
      followUps: ['Which areas are close to good schools?', 'Are there pet-friendly apartments?'],
    },
  },
  {
    question: 'Which areas are close to good schools?',
    keywords: ['school', 'schools', 'kids', 'family', 'education'],
    reply: {
      text: 'The best-rated school districts in your price range are Park Slope, Forest Hills and Riverdale. All three have top-rated public schools within a 10-minute walk and plenty of family-sized homes.',
      note: 'Tip: you can filter by neighbourhood on the Search page.',
      followUps: ['Show me villas with a private pool', 'Increase budget to $1,800'],
    },
  },
  {
    question: 'Are there pet-friendly apartments?',
    keywords: ['pet-friendly', 'pet friendly'],
    reply: {
      text: 'Yes, I found 3 pet-friendly apartments. Each allows dogs and cats, and two of them have a dog park nearby.',
      properties: [LOFT, HARLEM, UNIT],
      followUps: ['Show me options with gyms', 'Increase budget to $1,800'],
    },
  },
];

export function findReply(input: string): AiReply {
  const text = input.trim().toLowerCase();

  const exact = KNOWLEDGE_BASE.find((e) => e.question.toLowerCase() === text);
  if (exact) return exact.reply;

  let best: AiEntry | null = null;
  let bestScore = 0;
  for (const entry of KNOWLEDGE_BASE) {
    const score = entry.keywords.filter((k) => text.includes(k)).length;
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best ? best.reply : FALLBACK_REPLY;
}
