import type { FolderGroup, StreakDay, UpcomingDeadline } from '../types';

export const MOCK_FOLDERS: FolderGroup[] = [
  {
    id: 'dsa-arrays',
    slug: 'arrays',
    title: 'Arrays & Prefix Sums',
    description: 'Core traversal, sliding window, and in-place array patterns.',
    category: 'DSA',
    problems: [
      {
        id: 'arr-01',
        slug: 'equilibrium-checkpoint-sum',
        title: 'Equilibrium Checkpoint Sum',
        difficulty: 'EASY',
        status: 'SOLVED',
        hints: [
          'Precompute total sum once before iterating.',
          'Track leftSum while computing rightSum as totalSum - leftSum - nums[i].',
        ],
        statementPreview:
          'Return the smallest index where the sum of elements strictly to its left equals the sum strictly to its right.',
        sampleTestCount: 3,
      },
      {
        id: 'arr-02',
        slug: 'compact-zero-signals',
        title: 'Compact Zero Signals',
        difficulty: 'EASY',
        status: 'SOLVED',
        hints: [
          'Use a write pointer that only advances for non-zero values.',
          'Swap or overwrite in place to preserve relative ordering in O(1) space.',
        ],
        statementPreview:
          'Shift all zero readings to the end of an integer array while maintaining the relative order of non-zero readings.',
        sampleTestCount: 3,
      },
      {
        id: 'arr-03',
        slug: 'longest-balanced-window',
        title: 'Longest Balanced Subarray Window',
        difficulty: 'MEDIUM',
        status: 'ATTEMPTED',
        hints: [
          'Convert 0s to -1s conceptually to turn balance into a zero-sum subarray.',
          'Store the earliest index of each prefix sum in a hash map.',
        ],
        statementPreview:
          'Find the length of the longest contiguous subarray containing an equal number of 0s and 1s.',
        sampleTestCount: 3,
      },
      {
        id: 'arr-04',
        slug: 'rotate-ring-buffer-k',
        title: 'Rotate Ring Buffer by K Steps',
        difficulty: 'MEDIUM',
        status: 'UNSOLVED',
        hints: [
          'Reduce k modulo n before doing any rotation work.',
          'Reverse the entire array, then reverse the first k and remaining n - k segments.',
        ],
        statementPreview:
          'Rotate a circular telemetry buffer right by k positions in place using O(1) extra memory.',
        sampleTestCount: 3,
      },
      {
        id: 'arr-05',
        slug: 'min-window-energy-surge',
        title: 'Minimum Window Energy Surge',
        difficulty: 'HARD',
        status: 'UNSOLVED',
        hints: [
          'Negative values break plain sliding window shrinking.',
          'Use a monotonic deque over prefix sums to maintain optimal candidate left bounds.',
        ],
        statementPreview:
          'Find the shortest non-empty subarray whose sum is at least K, where readings may be positive or negative.',
        sampleTestCount: 3,
      },
    ],
  },
  {
    id: 'course-c-lab',
    slug: 'c-lab',
    title: 'C Lab — Pointers & Memory',
    description: 'First-year structured programming and memory layout exercises.',
    category: 'COURSE',
    semester: 2,
    problems: [
      {
        id: 'c-01',
        slug: 'matrix-boundary-checksum',
        title: 'Matrix Boundary Checksum',
        difficulty: 'EASY',
        status: 'SOLVED',
        hints: [
          'Be careful not to double count the four corners of the matrix.',
          'Handle 1xN and Nx1 single row or column edge cases.',
        ],
        statementPreview:
          'Compute the sum of all elements lying on the outer perimeter of an R x C integer matrix.',
        sampleTestCount: 3,
      },
      {
        id: 'c-02',
        slug: 'student-struct-sorter',
        title: 'Rank Student Records by CGPA',
        difficulty: 'MEDIUM',
        status: 'UNSOLVED',
        hints: [
          'Break CGPA ties using roll number in ascending order.',
          'Prefer a stable comparator or explicit tie-breaker check.',
        ],
        statementPreview:
          'Sort student structs by descending CGPA with ascending roll number as the deterministic tie breaker.',
        sampleTestCount: 3,
      },
    ],
  },
  {
    id: 'course-dbms',
    slug: 'dbms-lab',
    title: 'DBMS — Normalization & Indexing',
    description: 'Relational design, B+ tree intuition, and query cost problems.',
    category: 'COURSE',
    semester: 4,
    problems: [
      {
        id: 'db-01',
        slug: 'functional-dependency-closure',
        title: 'Attribute Closure Evaluator',
        difficulty: 'MEDIUM',
        status: 'ATTEMPTED',
        hints: [
          'Repeatedly scan functional dependencies until a full pass adds no new attributes.',
          'Represent small attribute sets with bitmasks for crisp speed.',
        ],
        statementPreview:
          'Given a relation schema and functional dependencies, compute the closure X+ of a starting attribute set.',
        sampleTestCount: 3,
      },
    ],
  },
];

/**
 * Generates 84 days (12 weeks) of deterministic sample streak data for the Phase 1 shell.
 * Replaced by Amplify Data `DailyStreak` queries once the sandbox is connected.
 */
export function buildMockStreakDays(): StreakDay[] {
  const days: StreakDay[] = [];
  const today = new Date();
  const pattern = [
    0, 1, 2, 0, 4, 1, 0, 0, 2, 3, 1, 0, 1, 2,
    0, 0, 1, 4, 2, 1, 0, 3, 1, 0, 2, 1, 0, 4,
    1, 2, 0, 0, 1, 3, 2, 0, 1, 0, 4, 2, 1, 1,
    0, 2, 3, 1, 0, 1, 2, 4, 0, 1, 0, 2, 3, 1,
    1, 0, 2, 1, 4, 3, 0, 1, 2, 0, 1, 3, 2, 0,
    0, 1, 4, 2, 1, 3, 0, 2, 1, 4, 2, 3, 1, 2,
  ];
  for (let i = 83; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const isoDate = d.toISOString().slice(0, 10);
    days.push({
      date: isoDate,
      uniqueSolvedCount: pattern[83 - i] ?? 0,
    });
  }
  return days;
}

export const MOCK_DEADLINE: UpcomingDeadline = {
  id: 'alarm-01',
  title: 'Lab 4: B+ Tree Insertion Report',
  course: 'DBMS (CS2004)',
  dueIso: new Date(Date.now() + 21 * 60 * 60 * 1000).toISOString(),
  dueLabel: 'Due in 21 hours',
  alarmStage: '24h',
  classroomUrl: 'https://classroom.google.com',
};
