import kbData from '../data/kb.json';
import { getRandomSurprise } from '../data/surprises';

export interface IntentResponse {
  response: string;
  followUp?: string[];
}

const intentMap: Record<string, string[]> = {
  ibm: ['ibm', 'watson', 'watsonx', 'orchestrate', 'voice agent', 'current job'],
  longhorn: ['longhorn', 'steakhouse', 'server', 'waiter', 'restaurant', 'people skills', 'interpersonal'],
  excel: ['excel', 'mecc', 'spreadsheet', 'spreadsheets', 'washington post', 'news', 'championship'],
  att: ['at&t', 'att', 'inlap', 'patent'],
  lumen: ['lumen', 'django'],
  cyber: ['cybersecurity', 'security', 'exact sciences', 'crowdstrike', 'firewall', 'firewalls'],
  attentioflow: ['attentioflow', 'attention flow', 'cognitive', 'focus'],
  fetch: ['fetch', 'prototype'],
  ufo: ['ufo', 'ufos', 'alien', 'aliens', 'sightings'],
  resume: ['resume', 'cv'],
  projects: ['project', 'projects', 'built', 'made', 'created', 'work on'],
  experience: ['experience', 'internship', 'internships', 'intern', 'work', 'work history', 'job', 'jobs', 'career', 'company', 'companies'],
  ai: ['ai', 'ai work', 'ai philosophy', 'artificial intelligence', 'machine learning', 'ml', 'neural', 'pytorch'],
  contact: ['contact', 'contact you', 'email', 'reach', 'linkedin', 'github', 'phone', 'connect', 'hire'],
  skills: ['skill', 'skills', 'tech', 'technical', 'technology', 'technologies', 'tools', 'language', 'languages', 'stack'],
  surprise: ['surprise', 'fun', 'cool', 'easter egg', 'hidden', 'secret', 'what else'],
  education: ['education', 'school', 'university', 'college', 'degree', 'uw', 'wisconsin', 'madison'],
  // Broad phrases score below any specific topic, so "tell me about AT&T" is about AT&T.
  about: ['about', 'who are you', 'who is nathan', 'yourself', 'background']
};

const greetingKeywords = ['hi', 'hello', 'hey', 'greetings', 'sup', 'yo'];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole words only: "yo" must not match "your projects", nor "ai" match "email".
const mentions = (input: string, keyword: string) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}($|[^a-z0-9])`).test(input);

export const matchIntent = (userInput: string): IntentResponse => {
  const input = userInput.toLowerCase().trim();

  let best: { intent: string; score: number } | null = null;
  for (const [intent, keywords] of Object.entries(intentMap)) {
    for (const keyword of keywords) {
      if (!mentions(input, keyword)) continue;
      // More words beat fewer; ties go to the more specific intent, listed first.
      const score = intent === 'about' ? 0 : keyword.split(' ').length;
      if (!best || score > best.score) best = { intent, score };
    }
  }

  if (best) {
    const { response, followUp } = kbData.intents[best.intent as keyof typeof kbData.intents];
    return {
      response: response === '{{surprise}}' ? getRandomSurprise() : response,
      followUp
    };
  }

  if (greetingKeywords.some((keyword) => mentions(input, keyword))) {
    return {
      response: kbData.greetings[Math.floor(Math.random() * kbData.greetings.length)],
      followUp: ['Your projects', 'Your experience', 'Your skills', 'Contact info']
    };
  }

  return kbData.intents.default;
};

export const getQuickReplies = (): string[] => {
  return ['Projects', 'Internships', 'AI Work', 'Contact', 'Surprise me'];
};
