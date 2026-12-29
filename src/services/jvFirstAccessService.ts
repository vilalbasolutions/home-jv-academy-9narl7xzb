import pb from '@/lib/pocketbase/client'

/** true quando a conta autenticada ainda precisa trocar a senha inicial. */
export function needsPasswordChange(): boolean {
  return Boolean(pb.authStore.record?.get('requires_password_change'))
}

/**
 * Grava a senha pessoal no primeiro acesso e volta a autenticar.
 * Trocar a senha invalida o token atual, por isso entra-se de novo com a nova.
 */
export async function setFirstAccessPassword(email: string, newPassword: string): Promise<void> {
  await pb.send('/backend/v1/jv/first-access-password', {
    method: 'POST',
    body: { password: newPassword, passwordConfirm: newPassword },
  })
  await pb.collection('users').authWithPassword(email, newPassword)
}
