import type { StopId } from '../scene/types';

export interface Project {
  id: StopId;
  title: string;
  dates: string;
  description: string;
  highlights: string[];
  technologies: string[];
  /** Only link repositories that are public. */
  github?: string;
  note?: string;
}

export const projects: Project[] = [
  {
    id: 'attentioflow',
    title: 'AttentioFlow AI',
    dates: 'Oct 2024 – present',
    description: 'Predicts the moment you are about to get distracted, and nudges you before it happens.',
    highlights: [
      'A PyTorch neural network runs inference in real time.',
      'It learns from temporal features in how you use your keyboard, mouse and apps.',
      'Nudges arrive as desktop notifications, with a Tkinter interface.'
    ],
    technologies: ['Python', 'PyTorch', 'psutil', 'pynput', 'plyer', 'Tkinter'],
    note: 'Code on request'
  },
  {
    id: 'fetch',
    title: 'Fetch prototype',
    dates: '2024',
    description: 'A working mobile product prototype, demoed directly to the CEO and Chief of Staff of Fetch.',
    highlights: ['Went from idea to live demo as a rapid prototype.', 'Built as a user-facing mobile app.'],
    technologies: ['React', 'TypeScript'],
    note: 'Demo available on request'
  },
  {
    id: 'sightings',
    title: 'UFO sightings',
    dates: 'Sept 2022 – May 2023',
    description: 'Language analysis of more than 80,000 UFO reports. Every light in this sky stands for one of them.',
    highlights: [
      'K-means clustering groups sightings by how people describe them.',
      'Sentiment models compare Naive Bayes, logistic regression and SVM.',
      'Linear regression on coordinates forecasts where the next ones turn up.'
    ],
    technologies: ['Python', 'NLTK', 'scikit-learn', 'SQL', 'Pandas', 'Matplotlib'],
    note: 'Code on request'
  }
];
