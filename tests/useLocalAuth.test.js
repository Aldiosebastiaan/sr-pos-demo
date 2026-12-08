import { test } from 'node:test'
import assert from 'node:assert/strict'
import { useLocalAuth } from '../src/composables/useLocalAuth.js'

function setup() {
  const roles = []
  let signedOut = false
  const auth = useLocalAuth({
    onSignIn: (role) => roles.push(role),
    onSignOut: () => {
      signedOut = true
    },
  })
  return { auth, roles, hasSignedOut: () => signedOut }
}

test('Owner and Kasir sign in to their own roles', () => {
  const { auth, roles } = setup()
  assert.equal(auth.isAuthenticated.value, false)
  assert.equal(auth.signIn({ accountRole: 'Owner', username: 'owner', password: 'owner123' }), true)
  assert.equal(auth.isAuthenticated.value, true)
  auth.signOut()
  assert.equal(auth.signIn({ accountRole: 'Kasir', username: 'kasir', password: 'kasir123' }), true)
  assert.deepEqual(roles, ['Owner', 'Kasir'])
})

test('wrong password, unknown role, and accounts from a different role are rejected', () => {
  const { auth, roles } = setup()
  for (const credentials of [
    { accountRole: 'Owner', username: 'owner', password: 'wrong' },
    { accountRole: 'Owner', username: 'kasir', password: 'kasir123' },
    { accountRole: 'Kasir', username: 'owner', password: 'owner123' },
    { accountRole: 'Admin', username: 'owner', password: 'owner123' },
  ]) {
    assert.equal(auth.signIn(credentials), false)
    assert.equal(auth.isAuthenticated.value, false)
    assert.ok(auth.loginError.value)
  }
  assert.equal(roles.length, 0)
})

test('signing out resets authentication and clears errors', () => {
  const { auth, hasSignedOut } = setup()
  auth.signIn({ accountRole: 'Owner', username: 'owner', password: 'owner123' })
  auth.signOut()
  assert.equal(auth.isAuthenticated.value, false)
  assert.equal(auth.loginError.value, '')
  assert.equal(hasSignedOut(), true)
})
