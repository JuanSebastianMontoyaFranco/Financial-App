import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';

import AnimateButton from 'ui-component/extended/AnimateButton';
import CustomFormControl from 'ui-component/extended/Form/CustomFormControl';
import { apiRequest } from 'services/apiClient';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function AuthResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    if (formValues.password !== formValues.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setSubmitting(false);
      return;
    }

    try {
      const response = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token, password: formValues.password, confirmPassword: formValues.confirmPassword },
        skipAuth: true
      });

      setMessage(response?.message || 'Tu contraseña fue actualizada correctamente');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err) {
      setError(err.message ?? 'No fue posible restablecer la contraseña');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Ingresa tu nueva contraseña y confírmala para terminar el proceso.
      </Typography>

      <CustomFormControl fullWidth>
        <InputLabel htmlFor="reset-password">Nueva contraseña</InputLabel>
        <OutlinedInput
          id="reset-password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formValues.password}
          onChange={handleChange}
          label="Nueva contraseña"
          required
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
                edge="end"
                size="large"
              >
                {showPassword ? <Visibility /> : <VisibilityOff />}
              </IconButton>
            </InputAdornment>
          }
        />
      </CustomFormControl>

      <CustomFormControl fullWidth>
        <InputLabel htmlFor="confirm-password">Confirmar contraseña</InputLabel>
        <OutlinedInput
          id="confirm-password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          value={formValues.confirmPassword}
          onChange={handleChange}
          label="Confirmar contraseña"
          required
        />
      </CustomFormControl>

      {message && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {message}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mt: 2 }}>
        <AnimateButton>
          <Button color="secondary" fullWidth size="large" type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando…' : 'Cambiar contraseña'}
          </Button>
        </AnimateButton>
      </Box>

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography variant="subtitle2" component={Link} to="/login" sx={{ textDecoration: 'none', color: 'secondary.main' }}>
          Volver al inicio de sesión
        </Typography>
      </Box>
    </Box>
  );
}
