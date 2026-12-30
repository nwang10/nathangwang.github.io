/** Each skill, and where it was actually used. */
export const places = {
  att: 'AT&T',
  lumen: 'Lumen',
  uw: 'UW–Madison Cybersecurity',
  exact: 'Exact Sciences',
  attentioflow: 'AttentioFlow AI',
  fetch: 'Fetch prototype',
  sightings: 'UFO sightings',
  site: 'This website'
} as const;

export type Place = keyof typeof places;

export const skills: { name: string; used: Place[] }[] = [
  { name: 'Python', used: ['att', 'lumen', 'exact', 'attentioflow', 'sightings'] },
  { name: 'Cybersecurity', used: ['uw', 'exact', 'att'] },
  { name: 'MongoDB', used: ['att', 'lumen'] },
  { name: 'Machine learning', used: ['attentioflow', 'sightings', 'att'] },
  { name: 'React', used: ['fetch', 'site'] },
  { name: 'Java', used: ['att'] },
  { name: 'TypeScript', used: ['fetch', 'site'] },
  { name: 'Spring Boot', used: ['att'] },
  { name: 'REST APIs', used: ['lumen', 'exact'] },
  { name: 'PyTorch', used: ['attentioflow'] },
  { name: 'Data analysis', used: ['sightings', 'exact'] },
  { name: 'Django', used: ['lumen'] },
  { name: 'NLP', used: ['sightings'] },
  { name: 'SQL', used: ['sightings'] },
  { name: 'CrowdStrike', used: ['exact'] },
  { name: 'Three.js', used: ['site'] },
  { name: 'Palo Alto', used: ['uw'] },
  { name: 'Okta', used: ['exact'] },
  { name: 'Active Directory', used: ['exact'] },
  { name: 'Elastic', used: ['uw'] },
  { name: 'VBA', used: ['exact'] }
];

export const alsoComfortableWith = [
  'JavaScript', 'HTML/CSS', 'NumPy', 'Pandas', 'Matplotlib', 'BeautifulSoup', 'Docker', 'Git', 'Postman', 'ServiceNow', 'Itential'
];
