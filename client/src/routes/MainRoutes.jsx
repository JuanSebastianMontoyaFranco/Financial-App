import { lazy } from 'react';
import { Navigate } from 'react-router-dom';

// project imports
import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';
import RequireAuth from 'components/RequireAuth';
import RequireRole from 'components/RequireRole';
import useAuth from 'hooks/useAuth';
import { getHomePath } from 'config';

const UsersModule = Loadable(lazy(() => import('views/admin/users')));
const ActivityModule = Loadable(lazy(() => import('views/admin/activity')));
const ProfileModule = Loadable(lazy(() => import('views/profile')));

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getHomePath(user?.role)} replace />;
}

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  element: (
    <RequireAuth>
      <MainLayout />
    </RequireAuth>
  ),
  children: [
    {
      index: true,
      element: <HomeRedirect />
    },
    {
      path: 'perfil',
      element: <ProfileModule />
    },
    {
      path: 'admin/usuarios',
      element: (
        <RequireRole allowedRoles={['admin']} redirectTo="/perfil">
          <UsersModule />
        </RequireRole>
      )
    },
    {
      path: 'admin/actividad',
      element: (
        <RequireRole allowedRoles={['admin']} redirectTo="/perfil">
          <ActivityModule />
        </RequireRole>
      )
    }
  ]
};

export default MainRoutes;
