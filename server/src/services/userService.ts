import { Op } from 'sequelize';
import ApiError from '../utils/ApiError';
import User, { UserRole } from '../database/models/User';
import { sanitizeUser } from '../utils/sanitizeUser';
import { hashPassword } from '../utils/password';

export const listUsers = async () => {
  const users = await User.findAll({ order: [['createdAt', 'DESC']] });
  return users.map(sanitizeUser);
};

export const getUserById = async (id: string | number) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new ApiError(404, 'Usuario no encontrado');
  }
  return sanitizeUser(user);
};

export const createUser = async ({
  name,
  email,
  password,
  role,
}: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'El correo electrónico ya está en uso');
  }

  const hashed = await hashPassword(password);
  const user = await User.create({ name, email, password: hashed, role });
  return sanitizeUser(user);
};

export const updateUser = async (
  id: string,
  data: Partial<{ name: string; email: string; role: UserRole; password: string; avatar?: string | null }>
) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new ApiError(404, 'Usuario no encontrado');
  }

  if (data.email && data.email !== user.email) {
    const exists = await User.findOne({
      where: { email: data.email, id: { [Op.ne]: id } },
    });
    if (exists) {
      throw new ApiError(409, 'El correo electrónico ya está en uso');
    }
  }

  if (data.password) {
    const hashed = await hashPassword(data.password);
    data.password = hashed;
    (data as Partial<{ failedLoginAttempts: number; lockUntil: Date | null }>).failedLoginAttempts = 0;
    (data as Partial<{ failedLoginAttempts: number; lockUntil: Date | null }>).lockUntil = null;
  }

  await user.update(data);
  const fresh = await user.reload();
  return sanitizeUser(fresh);
};

export const deleteUser = async (id: string) => {
  const deleted = await User.destroy({ where: { id } });
  if (!deleted) {
    throw new ApiError(404, 'Usuario no encontrado');
  }
};

const ensureRoleMatch = (user: User | null, role: UserRole, label: string) => {
  if (!user || user.role !== role) {
    throw new ApiError(404, `${label} no encontrado`);
  }
  return user;
};

export const listUsersByRole = async (role: UserRole) => {
  const users = await User.findAll({ where: { role }, order: [['createdAt', 'DESC']] });
  return users.map(sanitizeUser);
};

export const getUserByIdAndRole = async (id: string, role: UserRole, label: string) => {
  const user = await User.findByPk(id);
  return sanitizeUser(ensureRoleMatch(user, role, label));
};

export const updateUserByRole = async (
  id: string,
  data: Partial<{ name: string; email: string; password: string }>,
  role: UserRole,
  label: string
) => {
  const user = await User.findByPk(id);
  ensureRoleMatch(user, role, label);
  return updateUser(id, { ...data, role });
};

export const deleteUserByRole = async (id: string, role: UserRole, label: string) => {
  const user = await User.findByPk(id);
  ensureRoleMatch(user, role, label);
  await deleteUser(id);
};
