import { Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import Loader from 'ui-component/Loader';
import useAuth from 'hooks/useAuth';

export default function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

RequireAuth.propTypes = {
  children: PropTypes.node
};
