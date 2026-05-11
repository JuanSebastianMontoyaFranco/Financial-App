import { useEffect, useMemo, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { IconCameraPlus, IconTrash } from '@tabler/icons-react';

import useAuth from 'hooks/useAuth';
import MainCard from 'ui-component/cards/MainCard';
import { apiRequest, getAssetUrl } from 'services/apiClient';

const initialFormState = {
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
};

const MAX_AVATAR_SIZE_MB = 5;

function getInitials(name) {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function ProfileView() {
  const { user, refreshProfile, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [formValues, setFormValues] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingAvatar, setPendingAvatar] = useState(null);
  const [pendingAvatarPreview, setPendingAvatarPreview] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setFormValues({
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: '',
      confirmPassword: ''
    });
  }, [user]);

  useEffect(
    () => () => {
      if (pendingAvatarPreview) {
        URL.revokeObjectURL(pendingAvatarPreview);
      }
    },
    [pendingAvatarPreview]
  );

  const avatarSrc = useMemo(() => {
    if (pendingAvatarPreview) return pendingAvatarPreview;
    return user?.avatar ? getAssetUrl(user.avatar) : '';
  }, [pendingAvatarPreview, user?.avatar]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setNotice(null);

    try {
      const hadPendingAvatar = Boolean(pendingAvatar);

      if (hadPendingAvatar) {
        await uploadPendingAvatar();
      }

      const payload = {};
      const trimmedName = formValues.name.trim();
      const trimmedEmail = formValues.email.trim();

      if (trimmedName && trimmedName !== user?.name) {
        payload.name = trimmedName;
      }

      if (trimmedEmail && trimmedEmail !== user?.email) {
        payload.email = trimmedEmail;
      }

      if (formValues.password.trim()) {
        if (formValues.password !== formValues.confirmPassword) {
          setNotice({ severity: 'error', message: 'Las contraseñas no coinciden' });
          return;
        }
        payload.password = formValues.password;
      }

      if (Object.keys(payload).length === 0) {
        if (!hadPendingAvatar) {
          setNotice({ severity: 'info', message: 'No hay cambios para guardar' });
        }
        return;
      }

      await apiRequest('/users/me', {
        method: 'PUT',
        body: payload
      });

      await refreshProfile();
      setFormValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setNotice({ severity: 'success', message: 'Tu perfil se actualizó correctamente' });
    } catch (error) {
      setNotice({ severity: 'error', message: error.message ?? 'No se pudo actualizar el perfil' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAvatarPick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setNotice({ severity: 'error', message: 'Selecciona una imagen válida' });
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
      setNotice({ severity: 'error', message: `La imagen no puede superar ${MAX_AVATAR_SIZE_MB} MB` });
      return;
    }

    if (pendingAvatarPreview) {
      URL.revokeObjectURL(pendingAvatarPreview);
    }

    setPendingAvatar(file);
    setPendingAvatarPreview(URL.createObjectURL(file));
    setNotice({ severity: 'info', message: 'Imagen lista para guardar' });
  };

  const uploadPendingAvatar = async () => {
    if (!pendingAvatar) return null;

    setUploading(true);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.append('avatar', pendingAvatar);

      const updatedProfile = await apiRequest('/users/avatar', {
        method: 'POST',
        body: formData
      });

      updateUser(updatedProfile);
      await refreshProfile();
      if (pendingAvatarPreview) {
        URL.revokeObjectURL(pendingAvatarPreview);
      }
      setPendingAvatar(null);
      setPendingAvatarPreview('');
      setNotice({ severity: 'success', message: 'Tu foto de perfil se actualizó correctamente' });
      return updatedProfile;
    } catch (error) {
      setNotice({ severity: 'error', message: error.message ?? 'No se pudo actualizar la foto' });
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarUpload = async () => {
    if (!pendingAvatar) return;

    try {
      await uploadPendingAvatar();
    } catch (_error) {
      // handled above
    }
  };

  const handleAvatarCancel = () => {
    if (pendingAvatarPreview) {
      URL.revokeObjectURL(pendingAvatarPreview);
    }
    setPendingAvatar(null);
    setPendingAvatarPreview('');
    setNotice({ severity: 'info', message: 'Selección de imagen cancelada' });
  };

  const handleAvatarRemove = async () => {
    if (!user?.avatar) return;

    setUploading(true);
    setNotice(null);

    try {
      if (pendingAvatarPreview) {
        URL.revokeObjectURL(pendingAvatarPreview);
      }
      setPendingAvatar(null);
      setPendingAvatarPreview('');

      await apiRequest('/users/avatar', {
        method: 'DELETE'
      });

      updateUser({ avatar: null });
      await refreshProfile();
      setNotice({ severity: 'success', message: 'Tu foto de perfil se eliminó correctamente' });
    } catch (error) {
      setNotice({ severity: 'error', message: error.message ?? 'No se pudo eliminar la foto' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <MainCard title="Mi perfil" content={false}>
      <Box sx={{ p: 3, display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '320px 1fr' } }}>
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            borderRadius: 3,
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 2
          }}
        >
          <Avatar
            src={avatarSrc}
            alt={user?.name ?? 'Usuario'}
            sx={{
              width: 112,
              height: 112,
              fontSize: '2.25rem',
              bgcolor: 'secondary.main',
              boxShadow: 'none'
            }}
          >
            {getInitials(user?.name)}
          </Avatar>

          <Box>
            <Typography variant="h5" sx={{ mb: 0.5 }}>
              {user?.name ?? 'Usuario'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email ?? 'Sin correo'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textTransform: 'capitalize' }}>
              {user?.role ?? 'Sin rol'}
            </Typography>
          </Box>

          <Stack spacing={1} sx={{ width: '100%' }}>
            <Button
              variant="contained"
              color="secondary"
              startIcon={uploading ? <CircularProgress color="inherit" size={16} /> : <IconCameraPlus size={18} />}
              onClick={pendingAvatar ? handleAvatarUpload : handleAvatarPick}
              disabled={uploading}
              fullWidth
            >
              {pendingAvatar ? 'Guardar foto' : 'Cambiar foto'}
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<IconTrash size={18} />}
              onClick={pendingAvatar ? handleAvatarCancel : handleAvatarRemove}
              disabled={uploading || (!user?.avatar && !pendingAvatar)}
              fullWidth
            >
              {pendingAvatar ? 'Cancelar selección' : 'Quitar foto'}
            </Button>
          </Stack>

          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
        </Paper>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
              gap: 2
            }}
          >
            <TextField
              label="Nombre completo"
              name="name"
              value={formValues.name}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Correo electrónico"
              name="email"
              type="email"
              value={formValues.email}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Nueva contraseña"
              name="password"
              type="password"
              value={formValues.password}
              onChange={handleChange}
              helperText="Déjalo vacío si no quieres cambiarla"
              fullWidth
            />
            <TextField
              label="Confirmar contraseña"
              name="confirmPassword"
              type="password"
              value={formValues.confirmPassword}
              onChange={handleChange}
              helperText="Debe coincidir con la nueva contraseña"
              fullWidth
            />
            <TextField
              label="Rol"
              value={user?.role === 'admin' ? 'Administrador' : 'Usuario'}
              fullWidth
              disabled
            />
          </Box>

          <Divider />

          {notice && <Alert severity={notice.severity}>{notice.message}</Alert>}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
            <Button type="submit" variant="contained" color="secondary" disabled={submitting}>
              {submitting ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </Box>
        </Box>
      </Box>
    </MainCard>
  );
}
