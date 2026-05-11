import { Outlet } from 'react-router-dom';

import RouteTransition from 'layout/RouteTransition';

// ==============================|| MINIMAL LAYOUT ||============================== //

export default function MinimalLayout() {
  return (
    <RouteTransition sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Outlet />
    </RouteTransition>
  );
}
