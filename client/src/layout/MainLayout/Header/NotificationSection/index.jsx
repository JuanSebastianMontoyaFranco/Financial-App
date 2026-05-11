import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';

import { IconBell, IconCircleFilled } from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';
import { useNotifications } from 'contexts/NotificationContext';
import MainCard from 'ui-component/cards/MainCard';
import Transitions from 'ui-component/extended/Transitions';

const MAX_VISIBLE_NOTIFICATIONS = 6;

function formatRelativeDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleString('es-ES', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  } catch (_error) {
    return '';
  }
}

export default function NotificationSection() {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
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

  const handleClickNotification = async (notification) => {
    await markAsRead(notification.id);
    if (notification.link) {
      navigate(notification.link);
    }
    setOpen(false);
  };

  const visibleNotifications = notifications.slice(0, MAX_VISIBLE_NOTIFICATIONS);
  const hiddenNotifications = Math.max(0, notifications.length - visibleNotifications.length);

  const formatNotificationMessage = (notification) => {
    const metadata = notification?.metadata ?? {};
    const namedUser = metadata.user?.name || metadata.removedUser?.name || metadata.updatedUser?.name;

    if (namedUser && typeof notification?.message === 'string') {
      return notification.message.replace(/\b[\w.+-]+@[\w.-]+\.\w+\b/g, namedUser);
    }

    return notification?.message || '';
  };

  return (
    <>
      <IconButton
        ref={anchorRef}
        color="primary"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="notifications"
        sx={{
          ml: 1,
          width: 48,
          height: 48,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          '&:hover': { bgcolor: 'secondary.light' }
        }}
      >
        <Badge badgeContent={unreadCount} color="secondary" max={99}>
          <IconBell stroke={1.6} size="20px" />
        </Badge>
      </IconButton>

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
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h4">Notificaciones</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {unreadCount} sin leer
                        </Typography>
                      </Box>
                      <Button size="small" onClick={markAllAsRead} disabled={!unreadCount}>
                        Marcar todo leído
                      </Button>
                    </Stack>
                  </Box>
                  <Box sx={{ p: 2, pt: 1 }}>
                    <Divider sx={{ mb: 1 }} />
                    <List
                      sx={{
                        width: '100%',
                        minWidth: 320,
                        maxWidth: 420,
                        maxHeight: 420,
                        overflow: 'auto',
                        px: 0
                      }}
                    >
                      {visibleNotifications.length === 0 ? (
                        <Box sx={{ py: 3, textAlign: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            No tienes notificaciones.
                          </Typography>
                        </Box>
                      ) : (
                        visibleNotifications.map((notification) => (
                          <ListItemButton
                            key={notification.id}
                            onClick={() => handleClickNotification(notification)}
                            sx={{
                              mb: 1,
                              borderRadius: `${borderRadius}px`,
                              alignItems: 'flex-start',
                              bgcolor: notification.isRead ? 'transparent' : 'secondary.light'
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 34,
                                height: 34,
                                mr: 1.5,
                                bgcolor: notification.isRead ? 'grey.300' : 'secondary.main'
                              }}
                            >
                              <IconCircleFilled size={8} />
                            </Avatar>
                            <ListItemText
                              disableTypography
                              primary={
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                  <Typography variant="subtitle2" sx={{ flex: 1 }}>
                                    {notification.title}
                                  </Typography>
                                  {!notification.isRead && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'secondary.main' }} />}
                                </Stack>
                              }
                              secondary={
                                <Box sx={{ mt: 0.5 }}>
                                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'normal' }}>
                                    {formatNotificationMessage(notification)}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" component="div">
                                    {formatRelativeDate(notification.createdAt)}
                                  </Typography>
                                </Box>
                              }
                            />
                          </ListItemButton>
                        ))
                      )}
                    </List>
                    {hiddenNotifications > 0 && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pt: 0.5, textAlign: 'center' }}>
                        Mostrando {MAX_VISIBLE_NOTIFICATIONS} de {notifications.length}. Desplaza para ver más.
                      </Typography>
                    )}
                  </Box>
                </MainCard>
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
}
