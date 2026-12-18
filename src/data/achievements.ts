// Competition results shown in the Achievements section, in display order.

export interface Achievement {
  competition: string;
  /** Result, e.g. "Champion" or "2nd Place". */
  placing: string;
  track: string;
  /** Shown on the track line, e.g. "Programming Track, 2025". */
  year: string;
  /** One line, about 12 words or fewer. */
  description: string;
}

export const achievements: Achievement[] = [
  {
    competition: 'Huawei 11th ICT Competition (Philippines)',
    placing: 'Champion',
    track: 'Programming Track',
    year: '[PLACEHOLDER] year',
    description: '[PLACEHOLDER] One line about this result (12 words or fewer).'
  },
  {
    competition: 'Huawei 10th ICT Competition (Philippines)',
    placing: '2nd Place',
    track: 'Computing Track',
    year: '[PLACEHOLDER] year',
    description: '[PLACEHOLDER] One line about this result (12 words or fewer).'
  },
  {
    competition: 'Huawei 9th ICT Competition (Philippines)',
    placing: '2nd Place',
    track: 'Computing Track',
    year: '[PLACEHOLDER] year',
    description: '[PLACEHOLDER] One line about this result (12 words or fewer).'
  }
];
