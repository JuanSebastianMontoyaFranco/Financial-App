import { useState } from 'react';
import { Link } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';

import AnimateButton from 'ui-component/extended/AnimateButton';
import CustomFormControl from 'ui-component/extended/Form/CustomFormControl';
import { apiRequest } from 'services/apiClient';

export default function AuthForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const response = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email },
        skipAuth: true
      });

      setMessage(response?.message || 'Si el correo existe, te enviaremos un enlace para recuperar tu contraseña');
    } catch (err) {
      setError(err.message ?? 'No fue posible procesar la solicitud');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Escribe tu correo y te enviaremos un enlace para restablecer la contraseña.
      </Typography>

      <CustomFormControl fullWidth>
        <InputLabel htmlFor="forgot-email">Correo electrónico</InputLabel>
        <OutlinedInput
          id="forgot-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          label="Correo electrónico"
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
            {submitting ? 'Enviando…' : 'Enviar enlace'}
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
