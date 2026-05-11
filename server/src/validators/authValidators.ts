import { body } from 'express-validator';

const ROLE_OPTIONS = ['admin', 'user'] as const;

export const loginValidator = [
  body('email').isEmail().withMessage('Se requiere un correo válido'),
  body('password').isString().notEmpty().withMessage('La contraseña es obligatoria'),
];

export const forgotPasswordValidator = [
  body('email').isEmail().withMessage('Se requiere un correo válido'),
];

export const resetPasswordValidator = [
  body('token').isString().notEmpty().withMessage('El token es obligatorio'),
  body('password')
    .isStrongPassword({ minLength: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres con mayúsculas, minúsculas y símbolos'),
  body('confirmPassword')
    .custom((value, { req }) => normalizePassword(value) === normalizePassword(req.body.password))
    .withMessage('Las contraseñas no coinciden'),
];

export const createUserValidator = [
  body('name').isString().isLength({ min: 3 }).withMessage('El nombre es requerido'),
  body('email').isEmail().withMessage('Se requiere un correo válido'),
  body('password')
    .isStrongPassword({ minLength: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres con mayúsculas, minúsculas y símbolos'),
  body('confirmPassword')
    .custom((value, { req }) => normalizePassword(value) === normalizePassword(req.body.password))
    .withMessage('Las contraseñas no coinciden'),
  body('role').isIn(ROLE_OPTIONS).withMessage('Invalid role'),
];

export const updateUserValidator = [
  body('name').optional().isString(),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('role').optional().isIn(ROLE_OPTIONS).withMessage('Invalid role'),
  body('password').optional().isStrongPassword({ minLength: 8 }).withMessage('Password must be secure'),
  body('confirmPassword')
    .optional()
    .custom((value, { req }) => {
      if (!normalizePassword(req.body.password)) {
        return true;
      }
      return normalizePassword(value) === normalizePassword(req.body.password);
    })
    .withMessage('Las contraseñas no coinciden'),
];

export const updateProfileValidator = [
  body('name').optional({ checkFalsy: true }).trim().isLength({ min: 3 }).withMessage('El nombre es requerido'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Se requiere un correo válido'),
  body('password')
    .optional({ checkFalsy: true })
    .isStrongPassword({ minLength: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres con mayúsculas, minúsculas y símbolos'),
  body('confirmPassword')
    .optional({ checkFalsy: true })
    .custom((value, { req }) => {
      if (!normalizePassword(req.body.password)) {
        return true;
      }
      return normalizePassword(value) === normalizePassword(req.body.password);
    })
    .withMessage('Las contraseñas no coinciden'),
  body().custom((_, { req }) => {
    const hasName = typeof req.body.name === 'string' && req.body.name.trim().length > 0;
    const hasEmail = typeof req.body.email === 'string' && req.body.email.trim().length > 0;
    const hasPassword = typeof req.body.password === 'string' && req.body.password.trim().length > 0;

    if (!hasName && !hasEmail && !hasPassword) {
      throw new Error('Debes enviar al menos un campo para actualizar el perfil');
    }

    return true;
  }),
];

function normalizePassword(value: unknown): string {
  return String(value ?? '').trim();
}
