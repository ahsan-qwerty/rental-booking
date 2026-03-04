import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from './db';

// Session keys
const USER_SESSION_KEY = 'user_session';
const ADMIN_SESSION_KEY = 'admin_session';

/**
 * Get user from session cookie
 */
export async function getUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(USER_SESSION_KEY);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const user = JSON.parse(sessionCookie.value);
    return user;
  } catch {
    return null;
  }
}

/**
 * Set user session cookie
 */
export async function setUser(user) {
  const cookieStore = await cookies();
  cookieStore.set(USER_SESSION_KEY, JSON.stringify(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

/**
 * Clear user session
 */
export async function clearUser() {
  const cookieStore = await cookies();
  cookieStore.delete(USER_SESSION_KEY);
}

/**
 * Get admin from session cookie
 */
export async function getAdmin() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_KEY);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const admin = JSON.parse(sessionCookie.value);
    return admin;
  } catch {
    return null;
  }
}

/**
 * Set admin session cookie
 */
export async function setAdmin(admin) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_KEY, JSON.stringify(admin), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

/**
 * Clear admin session
 */
export async function clearAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_KEY);
}

/**
 * Verify user password
 */
export async function verifyUserPassword(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      full_name: true,
      email: true,
      password_hash: true,
      organization: true,
      designation: true,
      contact_number: true,
      office_address: true,
    },
  });

  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return null;
  }

  // Remove password_hash from returned user
  const { password_hash, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

/**
 * Verify admin password
 */
export async function verifyAdminPassword(email, password) {
  const admin = await prisma.admin.findUnique({
    where: { email },
    select: {
      id: true,
      full_name: true,
      email: true,
      password_hash: true,
      role: true,
    },
  });

  if (!admin) {
    return null;
  }

  const isValid = await bcrypt.compare(password, admin.password_hash);
  if (!isValid) {
    return null;
  }

  // Remove password_hash from returned admin
  const { password_hash, ...adminWithoutPassword } = admin;
  return {
    ...adminWithoutPassword,
    // Normalize BigInt to Number for JSON serialization and cookies
    id: typeof admin.id === "bigint" ? Number(admin.id) : admin.id,
  };
}

/**
 * Hash password
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

/**
 * Require user authentication (middleware)
 */
export async function requireAuth() {
  const user = await getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

/**
 * Require admin authentication (middleware)
 */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) {
    throw new Error('Unauthorized. Please login as admin.');
  }

  const role = (admin.role || '').toLowerCase();
  if (role !== 'reviewer' && role !== 'admin' && role !== 'superadmin') {
    throw new Error('Access denied. Reviewer or Approver role required.');
  }

  return admin;
}
