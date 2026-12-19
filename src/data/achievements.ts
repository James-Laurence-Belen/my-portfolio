// Competition results shown in the Achievements section, in display order.

export interface Achievement {
  competition: string;
  /** Result, e.g. "Champion" or "2nd Place". */
  placing: string;
  track: string;
  /** Shown on the track line, e.g. "Programming Track, December 2026". */
  date: string;
}

export const achievements: Achievement[] = [
  {
    competition: 'Huawei 11th ICT Competition (Philippines)',
    placing: 'Champion',
    track: 'Programming Track',
    date: 'December 2026'
  },
  {
    competition: 'Huawei 10th ICT Competition (Philippines)',
    placing: '2nd Place',
    track: 'Computing Track',
    date: 'December 2025'
  },
  {
    competition: 'Huawei 9th ICT Competition (Philippines)',
    placing: '2nd Place',
    track: 'Computing Track',
    date: 'December 2024'
  }
];
