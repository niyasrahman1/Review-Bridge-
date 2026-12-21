const { GoogleGenerativeAI } = require('@google/generative-ai');

function formatKeywordList(keywords) {
  if (!keywords || keywords.length === 0) return '';
  if (keywords.length === 1) return keywords[0].toLowerCase();
  if (keywords.length === 2) return `${keywords[0].toLowerCase()} and ${keywords[1].toLowerCase()}`;
  const last = keywords[keywords.length - 1].toLowerCase();
  const rest = keywords.slice(0, -1).map((k) => k.toLowerCase()).join(', ');
  return `${rest}, and ${last}`;
}

function generateTemplateReview({ shopName, category, rating, keywords }) {
  const kwText = formatKeywordList(keywords);
  const place = shopName || 'this place';
  const cat = category ? category.toLowerCase() : 'experience';

  if (rating >= 4) {
    const openings = [
      `Had a wonderful ${cat} at ${place}!`,
      `Really enjoyed my visit to ${place}.`,
      `Highly recommend ${place} to anyone looking for a great ${cat}.`,
    ];
    const middles = kwText
      ? [
          `What stood out the most was the ${kwText}.`,
          `I was especially impressed by the ${kwText}.`,
          `Everything from the ${kwText} was top-notch.`,
        ]
      : [
          `Everything exceeded my expectations.`,
          `The overall quality and attention to detail were fantastic.`,
        ];
    const closings = [
      rating === 5 ? `Definitely a 5-star experience—will be coming back soon!` : `Overall a very pleasant experience, would gladly visit again.`,
      `Keep up the great work!`,
    ];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return `${pick(openings)} ${pick(middles)} ${pick(closings)}`;
  }

  if (rating === 3) {
    const openings = [
      `My recent visit to ${place} was decent overall.`,
      `Had an okay ${cat} at ${place}.`,
    ];
    const middles = kwText
      ? [
          `The ${kwText} were notable, though there is still some room for improvement.`,
          `Aspects like ${kwText} were average—some parts were good while others could be better.`,
        ]
      : [`Some parts of the experience were good, while a few things could be improved.`];
    const closings = [
      `With a few small improvements, it could easily be a 5-star experience.`,
      `Worth a visit, and I hope to see it get even better.`,
    ];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return `${pick(openings)} ${pick(middles)} ${pick(closings)}`;
  }

  // 1 or 2 stars: constructive / negative
  const openings = [
    `Unfortunately, my recent experience at ${place} did not meet expectations.`,
    `I had a disappointing visit to ${place}.`,
  ];
  const middles = kwText
    ? [
        `There were noticeable issues with the ${kwText}, which affected the overall experience.`,
        `In particular, the ${kwText} fell short of what I expected.`,
      ]
    : [`The overall quality and service fell short of what I expected.`];
  const closings = [
    `I hope the management takes this feedback constructively and improves these areas.`,
    `Sharing this so they can work on delivering a better experience next time.`,
  ];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return `${pick(openings)} ${pick(middles)} ${pick(closings)}`;
}

async function generateReview({ shopName, category, rating, keywords }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey.trim().length > 0) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey.trim());
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const sentiment =
        rating >= 4
          ? 'positive and appreciative'
          : rating === 3
          ? 'balanced and neutral'
          : 'polite, honest, and constructive/critical';

      const prompt = `Write a natural, human-sounding Google review paragraph (2 to 4 sentences, no hashtags, no emojis, no title) for a ${category || 'business'} named "${shopName}".
Star rating: ${rating} out of 5 stars (tone should be ${sentiment}).
Incorporate these customer-selected keywords naturally: ${keywords.length > 0 ? keywords.join(', ') : 'general experience'}.
Return ONLY the review paragraph text.`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      if (text) {
        return { text, source: 'gemini' };
      }
    } catch (err) {
      console.warn('Gemini API failed, falling back to template engine:', err.message);
    }
  }

  const text = generateTemplateReview({ shopName, category, rating, keywords });
  return { text, source: 'template' };
}

module.exports = { generateReview };
