import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Link from '@mui/material/Link';

// project imports
import { getHomePath } from 'config';
import useAuth from 'hooks/useAuth';
import Logo from 'ui-component/Logo';

// ==============================|| MAIN LOGO ||============================== //

export default function LogoSection() {
  const { user } = useAuth();

  return (
    <Link
      component={RouterLink}
      to={getHomePath(user?.role)}
      aria-label="inicio-panel"
      underline="none"
      color="inherit"
      sx={{ display: 'inline-flex', alignItems: 'center' }}
    >
      <Logo />
    </Link>
  );
}
