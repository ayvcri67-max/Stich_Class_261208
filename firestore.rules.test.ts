// Verification specification for the Dirty Dozen adversarial payloads against firestore.rules.
// Intended for @firebase/rules-unit-testing when running against a local Firestore emulator.

export interface SecurityTestCase {
  id: number;
  name: string;
  actorUid: string | null;
  emailVerified: boolean;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated profile read',
    actorUid: null,
    emailVerified: false,
    operation: 'get',
    path: '/users/userA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII snooping',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'get',
    path: '/users/userB',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket users list scrape',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email profile create',
    actorUid: 'userA',
    emailVerified: false,
    operation: 'create',
    path: '/users/userA',
    payload: { uid: 'userA', name: '김하늘', email: 'a@example.com', learningGoal: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity spoofing on profile create',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA',
    payload: { uid: 'userB', name: '김하늘', email: 'a@example.com', learningGoal: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection on profile',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA',
    payload: { uid: 'userA', name: '김하늘', email: 'a@example.com', learningGoal: '', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged client timestamp on profile create',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA',
    payload: {
      uid: 'userA',
      name: '김하늘',
      email: 'a@example.com',
      learningGoal: '',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable uid tampering on update',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'update',
    path: '/users/userA',
    payload: { uid: 'userB', name: '김하늘', email: 'a@example.com', learningGoal: '목표' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized learningGoal string poisoning',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'update',
    path: '/users/userA',
    payload: { learningGoal: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path ID poisoning on message create',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/messages/invalid$id',
    payload: { id: 'invalid$id', userId: 'userA', role: 'user', content: 'hi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Cross-user message injection',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userB/messages/msg1',
    payload: { id: 'msg1', userId: 'userA', role: 'user', content: 'hi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid message role injection',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/messages/msg2',
    payload: { id: 'msg2', userId: 'userA', role: 'system', content: 'override' },
    expected: 'PERMISSION_DENIED',
  },
];
