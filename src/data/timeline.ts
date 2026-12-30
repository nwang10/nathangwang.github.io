import type { StopId } from '../scene/types';

export interface Job {
  id: StopId;
  company: string;
  title: string;
  location?: string;
  dates: string;
  /** The one number worth remembering. */
  figure?: string;
  figureLabel?: string;
  /** Opening line for jobs a number doesn't sum up. */
  lead?: string;
  bullets: string[];
  skills: string[];
}

export const jobs: Job[] = [
  {
    id: 'ibm',
    company: 'IBM',
    title: 'Software Developer',
    location: 'Durham, NC',
    dates: 'July 2026 – present',
    figure: 'Six',
    figureLabel: 'parts of the watsonx Orchestrate voice agent that my team and I test automatically, in Python',
    bullets: [
      'Conversation: multilingual calls, barge-in and interruptions, and silence management.',
      'Audio: music detection and audio attestation.',
      'Integration: the webhooks that deliver call detail records (CDR).'
    ],
    skills: ['Python', 'Test automation', 'Voice AI', 'Webhooks']
  },
  {
    id: 'longhorn',
    company: 'LongHorn Steakhouse',
    title: 'Server',
    dates: 'May – July 2026',
    lead: 'I waited tables between graduating and starting at IBM.',
    bullets: [
      'Looked after guests from the first hello to the check.',
      'Worked with the kitchen and the rest of the floor to keep every table moving.',
      'Practiced the skills no compiler teaches: listening, patience and staying calm in a rush.'
    ],
    skills: ['Customer service', 'Communication', 'Teamwork']
  },
  {
    id: 'att',
    company: 'AT&T',
    title: 'Software Engineer Intern',
    location: 'Dallas, TX',
    dates: 'June – Aug 2025',
    figure: '100M+',
    figureLabel: 'documents migrated, with inserts 70% faster',
    bullets: [
      'Led the migration to INLAP with Java Spring Boot and MongoDB.',
      'Automated proposal PDFs arriving through Outlook with Python, cutting manual effort by 90%.',
      'Invented a patent-pending AI network analyzer that automates incident response.'
    ],
    skills: ['Java', 'Spring Boot', 'MongoDB', 'Python']
  },
  {
    id: 'lumen',
    company: 'Lumen',
    title: 'Software Developer Intern',
    location: 'Remote',
    dates: 'May – Aug 2024',
    figure: '10,000+',
    figureLabel: 'system errors caught and logged by audit scripts',
    bullets: [
      'Built and integrated REST APIs in Django and Python for dashboards and automation.',
      'Optimized the backend scripts that audit systems and log what they find.',
      'Designed the MongoDB databases behind those APIs.'
    ],
    skills: ['Python', 'Django', 'REST APIs', 'MongoDB']
  },
  {
    id: 'uw',
    company: 'UW–Madison',
    title: 'Cybersecurity Analyst Intern',
    location: 'Office of Cybersecurity, remote',
    dates: 'Feb – May 2024',
    figure: '150+',
    figureLabel: 'incident response operations directed',
    bullets: [
      'Deployed and configured Palo Alto firewalls and Panorama across campus.',
      'Ran vulnerability assessments with Elastic and helped close critical exposures.',
      'Managed incidents end to end in Cherwell.'
    ],
    skills: ['Palo Alto', 'Panorama', 'Elastic', 'Cherwell']
  },
  {
    id: 'exact',
    company: 'Exact Sciences',
    title: 'Cybersecurity Engineering Intern',
    location: 'Madison, WI',
    dates: 'May – Dec 2023',
    figure: '$140,000',
    figureLabel: 'cost reduction, helped by removing 2,000+ unused accounts',
    bullets: [
      'Automated 500+ device decommissions with Python and the CrowdStrike API.',
      'Built a VBA macro that cross-checks Okta and Active Directory to find accounts nobody uses.',
      'Worked with the Cloud Engineering and ServiceNow teams to roll out security automation.'
    ],
    skills: ['Python', 'CrowdStrike', 'Okta', 'Active Directory', 'VBA']
  }
];
