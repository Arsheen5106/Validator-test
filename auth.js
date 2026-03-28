import { getUsers, saveUser, getSession, setSession, clearSession } from './storage.js';

export const ADMIN_EMAIL = 'admin@validator.ai';

const hashPw = (pw) => btoa(encodeURIComponent(pw + '_v1salt'));

export function registerUser({ name, email, password, apiKey, agreedToTerms }) {
  if (!agreedToTerms) throw new Error('You must agree to the Terms of Use.');
  const users = getUsers();
  if (users[email]) throw new Error('An account with this email already exists.');
  const user = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPw(password),
    apiKey: apiKey || '',
    role: email.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user',
    createdAt: Date.now(),
    active: true,
  };
  saveUser(user);
  return user;
}

export function loginUser({ email, password }) {
  const users = getUsers();
  const user = users[email.trim().toLowerCase()];
  if (!user) throw new Error('No account found with this email.');
  if (!user.active) throw new Error('Your account has been deactivated. Contact the administrator.');
  if (user.passwordHash !== hashPw(password)) throw new Error('Incorrect password.');
  const session = { ...user, loggedInAt: Date.now() };
  setSession(session);
  return session;
}

export function updateApiKey(email, apiKey) {
  const users = getUsers();
  if (!users[email]) return;
  users[email].apiKey = apiKey;
  saveUser(users[email]);
  const session = getSession();
  if (session?.email === email) setSession({ ...session, apiKey });
}

export function logout() { clearSession(); }
export function getCurrentUser() { return getSession(); }
export function isAdmin(user) { return user?.role === 'admin'; }

/** Seed admin account only if it doesn't already exist */
export function seedAdmin() {
  const users = getUsers();
  if (users[ADMIN_EMAIL]) return; // already exists — don't overwrite
  saveUser({
    name: 'Admin',
    email: ADMIN_EMAIL,
    passwordHash: hashPw('admin123'),
    apiKey: '',
    role: 'admin',
    createdAt: Date.now(),
    active: true,
  });
}
