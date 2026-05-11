import { useCallback, useEffect, useMemo, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import MainCard from 'ui-component/cards/MainCard';
import { apiRequest } from 'services/apiClient';

const actionLabels = {
  'password.reset.requested': 'Reseteo solicitado',
  'password.updated': 'Contraseña actualizada',
  'user.profile.updated': 'Perfil actualizado',
  'user.created': 'Usuario creado',
  'user.updated': 'Usuario actualizado',
  'user.deleted': 'Usuario eliminado',
  'user.avatar.updated': 'Avatar actualizado',
  'user.avatar.deleted': 'Avatar eliminado'
};

export default function ActivityModule() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/activity-logs/list');
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message ?? 'No se pudo cargar el historial');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    setPage(0);
  }, [logs.length, searchTerm, actionFilter, dateFrom, dateTo]);

  const filteredLogs = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesAction = actionFilter === 'all' || log.action === actionFilter;

      const createdAtValue = log.createdAt ? new Date(log.createdAt) : null;
      const createdAtISO = createdAtValue && !Number.isNaN(createdAtValue.getTime()) ? createdAtValue.toISOString().slice(0, 10) : '';
      const matchesFrom = !dateFrom || (createdAtISO && createdAtISO >= dateFrom);
      const matchesTo = !dateTo || (createdAtISO && createdAtISO <= dateTo);

      if (!matchesAction || !matchesFrom || !matchesTo) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const metadata = log?.metadata ?? {};
      const actorName = formatActor(log).toLowerCase();
      const searchableText = [
        log.title,
        log.description,
        log.action,
        log.entityType,
        actorName,
        metadata.user?.name,
        metadata.removedUser?.name,
        metadata.updatedUser?.name
      ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase())
        .join(' ');

      return searchableText.includes(normalizedSearch);
    });
  }, [logs, searchTerm, actionFilter, dateFrom, dateTo]);

  const paginatedLogs = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredLogs.slice(start, start + rowsPerPage);
  }, [filteredLogs, page, rowsPerPage]);

  return (
    <MainCard title="Historial de actividad" content={false} secondary={<Typography variant="body2" color="text.secondary">Auditoría del sistema</Typography>}>
      <Box sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Stack alignItems="center" sx={{ py: 4 }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ mt: 2 }}>
              Cargando historial…
            </Typography>
          </Stack>
        ) : logs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Todavía no hay actividad registrada.
          </Typography>
        ) : filteredLogs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No hay actividad con esos filtros.
          </Typography>
        ) : (
          <Stack spacing={2}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(4, minmax(0, 1fr)) auto' },
                gap: 1.5,
                alignItems: 'end'
              }}
            >
              <TextField
                label="Buscar"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Actor, detalle o evento"
                size="small"
                fullWidth
              />
              <TextField
                select
                label="Tipo de evento"
                value={actionFilter}
                onChange={(event) => setActionFilter(event.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="all">Todos los eventos</MenuItem>
                {Object.entries(actionLabels).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Desde
                </Typography>
                <TextField
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  size="small"
                  fullWidth
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Hasta
                </Typography>
                <TextField
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  size="small"
                  fullWidth
                />
              </Box>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearchTerm('');
                  setActionFilter('all');
                  setDateFrom('');
                  setDateTo('');
                }}
                disabled={!searchTerm && actionFilter === 'all' && !dateFrom && !dateTo}
                size="small"
                sx={{ height: 40, whiteSpace: 'nowrap' }}
              >
                Limpiar
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {filteredLogs.length} registro{filteredLogs.length === 1 ? '' : 's'} encontrado{filteredLogs.length === 1 ? '' : 's'}.
            </Typography>
            <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Actor</TableCell>
                    <TableCell>Evento</TableCell>
                    <TableCell>Detalle</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedLogs.map((log) => (
                    <TableRow key={log.id} hover>
                      <TableCell>{formatDate(log.createdAt)}</TableCell>
                      <TableCell>{formatActor(log)}</TableCell>
                      <TableCell>
                        <Chip label={actionLabels[log.action] || log.action} size="small" color="secondary" variant="outlined" />
                      </TableCell>
                      <TableCell>{formatDetail(log)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredLogs.length}
                page={page}
                onPageChange={(_event, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25]}
                labelRowsPerPage="Filas por página"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
              />
            </TableContainer>
          </Stack>
          )}
      </Box>
    </MainCard>
  );
}

function formatDate(value) {
  if (!value) return 'Sin registro';
  try {
    return new Date(value).toLocaleString('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  } catch (_error) {
    return 'Sin registro';
  }
}

function formatDetail(log) {
  const metadata = log?.metadata ?? {};
  const namedUser = metadata.user?.name || metadata.removedUser?.name || metadata.updatedUser?.name;
  const actorName = metadata.actor?.name || log?.actorName;

  if (typeof log?.description !== 'string') {
    return 'Sin detalle';
  }

  if (log.action === 'user.deleted') {
    const removedUserName = metadata.removedUser?.name || namedUser;
    const actorId = metadata.actor?.id ?? log?.actorUserId;
    const removedUserId = metadata.removedUser?.id ?? log?.entityId;
    const sameUser = actorId && removedUserId && String(actorId) === String(removedUserId);

    if (sameUser) {
      return `${actorName || 'Sistema'} eliminó su propia cuenta`;
    }

    if (actorName && removedUserName) {
      return `${actorName} eliminó al usuario ${removedUserName}`;
    }

    return log.description;
  }

  let detail = log.description;

  if (actorName) {
    detail = detail.replace(/^.+?(?=\s(eliminó|actualizó|creó|solicitó))/i, actorName);
  }

  if (namedUser) {
    detail = detail.replace(/\b[\w.+-]+@[\w.-]+\.\w+\b/g, namedUser);
  }

  return detail;
}

function formatActor(log) {
  const metadata = log?.metadata ?? {};
  const actor = metadata.actor;
  if (actor?.name) {
    return actor.name;
  }

  if (typeof log?.actorName === 'string' && !log.actorName.includes('@')) {
    return log.actorName;
  }

  return log?.actorName || 'Sistema';
}
