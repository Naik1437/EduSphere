export const roles = ['learner','instructor','course_author','assessor','administrator'] as const;
export type Role = typeof roles[number];
export type User = { id: string; email: string; name: string; role: Role; passwordHash?: string };
export type TokenUser = Pick<User, 'id'|'email'|'name'|'role'>;
