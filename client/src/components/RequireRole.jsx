import PropTypes from 'prop-types';
import { Navigate } from 'react-router-dom';
import Loader from 'ui-component/Loader';
import useAuth from 'hooks/useAuth';

export default function RequireRole({ children, allowedRoles, redirectTo = '/perfil' }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user?.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
}

RequireRole.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
  children: PropTypes.node,
  redirectTo: PropTypes.string
};
