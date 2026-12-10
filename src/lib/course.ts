export interface Lesson { id: string; title: string; activity: string; world: number }
export const WORLDS = [
  { n: 1, name: 'Moon Meadow', bg: '#D8ECF8', color: '#8EBFE0', ink: '#2F6494' },
  { n: 2, name: 'Care Cove', bg: '#D4EFE4', color: '#7FC3A3', ink: '#24735A' },
  { n: 3, name: 'Comfort Hills', bg: '#FFE3CC', color: '#F0AF7E', ink: '#9A4A16' },
  { n: 4, name: 'Brave Heart Valley', bg: '#E3DAF5', color: '#A992D6', ink: '#5A4385' },
];
export const LESSONS: Lesson[] = [
  ['1.1', 'The Menstrual Cycle', 'Build-a-Cycle Moon'], ['1.2', 'Menstruation and Puberty', 'Puberty Passport'], ['1.3', 'Flow and Irregularities', 'Flow Detective'],
  ['2.1', 'Importance of Hygiene', 'My Care Clock'], ['2.2', 'Menstrual Products & Sustainability', 'Product Matchmaker'], ['2.3', 'Usage and Disposal', 'Wrap It Right'], ['2.4', 'Hygiene in Public', 'School Day Surprise'],
  ['3.1', 'Understanding Discomfort', 'Comfort Toolbox'], ['3.2', 'Menstrual Disorders', 'Symptom Sorter'], ['3.3', 'Menstrual Infections', 'Germ Defender'],
  ['4.1', 'Safe School Environment', 'Upstander Choices'], ['4.2', 'Abuse and Touch', 'No, Go, Tell'], ['4.3', 'The POCSO Act', 'Know Your Rights'], ['4.4', 'Nurturing Positive Relationships', 'Green Flag, Red Flag'], ['4.5', 'Emotional Wellbeing', 'Mood Garden'],
].map(([id, title, activity]) => ({ id, title, activity, world: Number(id[0]) }));
