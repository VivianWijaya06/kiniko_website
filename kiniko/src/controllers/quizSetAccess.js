export const ACCESS = {
  READY: 'ready',
  NOT_FOUND: 'not-found',
  FORBIDDEN: 'forbidden',
}

export function resolveEditAccess(quizSet, user) {
  if (!quizSet) return ACCESS.NOT_FOUND
  if (quizSet.teacherId !== user.id) return ACCESS.FORBIDDEN
  return ACCESS.READY
}
