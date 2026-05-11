import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

import useConfig from 'hooks/useConfig';
import useAuth from 'hooks/useAuth';
import { getAssetUrl } from 'services/apiClient';
import MainCard from 'ui-component/cards/MainCard';
import Transitions from 'ui-component/extended/Transitions';
import { PROFILE_PATH } from 'config';

import User1 from 'assets/images/users/user-round.svg';
import { IconLogout, IconUserCircle } from '@tabler/icons-react';

export default function ProfileSection() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const anchorRef = useRef(null);
  const prevOpen = useRef(open);

  useEffect(() => {
    if (prevOpen.current && !open) {
      anchorRef.current?.focus();
    }
    prevOpen.current = open;
  }, [open]);

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) return;
    setOpen(false);
  };

  const confirmLogout = () => {
    setConfirmOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const handleOpenProfile = () => {
    setOpen(false);
    navigate(PROFILE_PATH);
  };

  return (
    <>
      <Chip
        ref={anchorRef}
        onClick={() => setOpen((prev) => !prev)}
        color="primary"
        aria-label="user-account"
        aria-haspopup="true"
        aria-controls={open ? 'profile-menu' : undefined}
        sx={{ ml: 2, height: 48, alignItems: 'center', borderRadius: '27px', cursor: 'pointer' }}
        icon={
          <Avatar
            src={user?.avatar ? getAssetUrl(user.avatar) : User1}
            alt={user?.name ?? 'Usuario'}
            sx={{ margin: '8px 0 8px 8px !important' }}
          />
        }
        label={user?.name ?? 'Usuario'}
      />

      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        modifiers={[{ name: 'offset', options: { offset: [0, 14] } }]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions in={open} {...TransitionProps}>
              <Paper>
                <MainCard border={false} elevation={16} content={false} boxShadow shadow={theme.shadows[16]}>
                  <Box sx={{ p: 2, pb: 0 }}>
                    <Stack spacing={0.5}>
                      <Typography variant="h4">Hola, {user?.name ?? 'Usuario'}</Typography>
                      <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                        {user?.role ?? 'Sin rol'}
                      </Typography>
                    </Stack>
                  </Box>
                  <Box sx={{ p: 2, pt: 1 }}>
                    <Divider sx={{ mb: 1 }} />
                    <List
                      component="nav"
                      sx={{
                        width: '100%',
                        minWidth: 280,
                        px: 0,
                        pb: 0,
                        borderRadius: `${borderRadius}px`
                      }}
                    >
                      <ListItemButton sx={{ borderRadius: `${borderRadius}px` }} onClick={handleOpenProfile}>
                        <ListItemIcon>
                          <IconUserCircle stroke={1.5} size="20px" />
                        </ListItemIcon>
                        <ListItemText primary={<Typography variant="body2">Mi perfil</Typography>} />
                      </ListItemButton>
                      <ListItemButton sx={{ borderRadius: `${borderRadius}px` }} onClick={() => setConfirmOpen(true)}>
                        <ListItemIcon>
                          <IconLogout stroke={1.5} size="20px" />
                        </ListItemIcon>
                        <ListItemText primary={<Typography variant="body2">Cerrar sesión</Typography>} />
                      </ListItemButton>
                    </List>
                  </Box>
                </MainCard>
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} aria-labelledby="logout-dialog-title">
        <DialogTitle id="logout-dialog-title">Cerrar sesión</DialogTitle>
        <DialogContent>
          <DialogContentText>¿Estás seguro de que quieres cerrar tu sesión?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancelar</Button>
          <Button onClick={confirmLogout} color="error" variant="contained">
            Cerrar sesión
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
