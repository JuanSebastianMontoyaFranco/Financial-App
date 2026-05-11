export const USERS_PATH = '/admin/usuarios';
export const PROFILE_PATH = '/perfil';

export const getHomePath = (role) => (role === 'admin' ? USERS_PATH : PROFILE_PATH);
export const DEFAULT_THEME_MODE = 'system';

export const CSS_VAR_PREFIX = '';

const config = {
  fontFamily: `'Inter', 'Roboto', sans-serif`,
  borderRadius: 8
};

export default config;
