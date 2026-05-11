import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

// icons
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import CustomFormControl from 'ui-component/extended/Form/CustomFormControl';
import ConfirmationDialog from 'ui-component/extended/ConfirmationDialog';
import { useNotifications } from 'contexts/NotificationContext';
import { apiRequest } from 'services/apiClient';
import ExcelJS from 'exceljs';

const roles = [
  { value: 'admin', label: 'Administrador' },
  { value: 'user', label: 'Usuario' }
];

const roleColors = {
  admin: 'primary',
  user: 'secondary'
};

const initialFormState = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'user'
};

const columns = [
  { id: 'name', label: 'Nombre', sortable: true },
  { id: 'email', label: 'Correo', sortable: true },
  { id: 'role', label: 'Rol', sortable: true },
  { id: 'createdAt', label: 'Creado', sortable: true },
  { id: 'actions', label: 'Acciones', sortable: false, align: 'right' }
];

export default function UsersModule() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formValues, setFormValues] = useState(initialFormState);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const { refreshNotifications } = useNotifications();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
    const data = await apiRequest('/users/list');
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message ?? 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingUser(null);
    setFormValues(initialFormState);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleOpenDialog = (user = null) => {
    if (user) {
      setEditingUser(user);
        setFormValues({
          name: user.name ?? '',
          email: user.email ?? '',
          password: '',
          confirmPassword: '',
          role: user.role ?? 'user'
        });
    } else {
      setEditingUser(null);
      setFormValues(initialFormState);
    }
    setShowPassword(false);
    setShowConfirmPassword(false);
    setDialogOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const password = normalizePassword(formValues.password);
      const confirmPassword = normalizePassword(formValues.confirmPassword);

      const payload = {
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        role: formValues.role,
        confirmPassword: confirmPassword || undefined
      };

      if (!editingUser || password) {
        if (password !== confirmPassword) {
          setNotification({ open: true, message: 'Las contraseñas no coinciden', severity: 'error' });
          setSubmitting(false);
          return;
        }
        payload.password = password;
      }

      if (editingUser) {
        await apiRequest(`/users/update/${editingUser.id}`, {
          method: 'PUT',
          body: payload
        });
        setNotification({ open: true, message: 'Usuario actualizado correctamente', severity: 'success' });
      } else {
        await apiRequest('/users/create', {
          method: 'POST',
          body: payload
        });
        setNotification({ open: true, message: 'Usuario creado correctamente', severity: 'success' });
      }

      handleCloseDialog();
      fetchUsers();
      refreshNotifications();
    } catch (err) {
      setNotification({ open: true, message: err.message ?? 'Error al guardar usuario', severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await apiRequest(`/users/remove/${userToDelete.id}`, { method: 'DELETE' });
      setNotification({ open: true, message: 'Usuario eliminado', severity: 'success' });
      setUsers((prev) => prev.filter((item) => item.id !== userToDelete.id));
      refreshNotifications();
      handleCloseDeleteDialog();
    } catch (err) {
      setNotification({ open: true, message: err.message ?? 'No se pudo eliminar el usuario', severity: 'error' });
    }
  };

  const formattedUsers = useMemo(
    () =>
      users.map((user) => ({
        ...user,
        createdLabel: formatDate(user.createdAt)
      })),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return formattedUsers.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        [user.name, user.email]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalizedSearch));

      const matchesRole = roleFilter === 'all' || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [formattedUsers, roleFilter, searchTerm]);

  useEffect(() => {
    setPage(0);
  }, [filteredUsers.length, roleFilter, searchTerm]);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
    setPage(0);
  };

  const sortedUsers = useMemo(
    () => stableSort(filteredUsers, getComparator(order, orderBy)),
    [filteredUsers, order, orderBy]
  );

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedUsers.slice(start, start + rowsPerPage);
  }, [sortedUsers, page, rowsPerPage]);

  return (
    <>
      <MainCard
        title="Gestión de usuarios"
        content={false}
        secondary={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<RefreshOutlinedIcon />}
              onClick={fetchUsers}
              disabled={loading}
            >
              Actualizar
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<DownloadIcon />}
              onClick={() => exportUsersToExcel(sortedUsers, searchTerm, roleFilter)}
              disabled={loading || sortedUsers.length === 0}
            >
              Exportar Excel
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
              Nuevo usuario
            </Button>
          </Stack>
        }
      >
        <BoxWithPadding>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(240px, 0.8fr) auto' },
              gap: 2,
              alignItems: 'end',
              mb: 2
            }}
          >
            <TextField
              label="Buscar por nombre o correo"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Ej. Juan o juan@correo.com"
              size="small"
              fullWidth
            />
            <TextField
              select
              label="Filtrar por rol"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              size="small"
              fullWidth
            >
              <MenuItem value="all">Todos los roles</MenuItem>
              {roles.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('all');
              }}
              disabled={!searchTerm && roleFilter === 'all'}
              size="small"
              sx={{ height: 40, whiteSpace: 'nowrap' }}
            >
              Limpiar filtros
            </Button>
          </Box>
          {loading ? (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress />
              <Typography variant="body2" sx={{ mt: 2 }}>
                Cargando usuarios…
              </Typography>
            </Stack>
          ) : formattedUsers.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No hay usuarios registrados.
            </Typography>
          ) : (
            <TableContainer component={Paper} sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell key={column.id} align={column.align ?? 'left'} sortDirection={orderBy === column.id ? order : false}>
                        {column.sortable ? (
                          <TableSortLabel
                            active={orderBy === column.id}
                            direction={orderBy === column.id ? order : 'asc'}
                            onClick={() => handleRequestSort(column.id)}
                            sx={{ fontWeight: 700 }}
                          >
                            {column.label}
                          </TableSortLabel>
                        ) : (
                          column.label
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip label={roles.find((r) => r.value === user.role)?.label ?? user.role} color={roleColors[user.role] ?? 'default'} size="small" />
                      </TableCell>
                      <TableCell>{user.createdLabel}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleOpenDialog(user)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => handleDelete(user)}>
                            <DeleteOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredUsers.length}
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
          )}
        </BoxWithPadding>
      </MainCard>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm" component="form" onSubmit={handleSubmit}>
        <DialogTitle>{editingUser ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
              gap: 2,
              mt: 0
            }}
          >
            <Box>
              <TextField
                label="Nombre completo"
                name="name"
                value={formValues.name}
                onChange={handleChange}
                required
                fullWidth
              />
            </Box>
            <Box>
              <TextField
                label="Correo electrónico"
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleChange}
                required
                fullWidth
              />
            </Box>
            <Box>
              <CustomFormControl fullWidth>
                <InputLabel htmlFor="user-password">{editingUser ? 'Contraseña (opcional)' : 'Contraseña'}</InputLabel>
                <OutlinedInput
                  id="user-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formValues.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required={!editingUser}
                  label={editingUser ? 'Contraseña (opcional)' : 'Contraseña'}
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
            </Box>
            <Box>
              <CustomFormControl fullWidth>
                <InputLabel htmlFor="user-confirm-password">Confirmar contraseña</InputLabel>
                <OutlinedInput
                  id="user-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formValues.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required={!editingUser || Boolean(formValues.password)}
                  label="Confirmar contraseña"
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle confirm password visibility"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        edge="end"
                        size="large"
                      >
                        {showConfirmPassword ? <Visibility /> : <VisibilityOff />}
                      </IconButton>
                    </InputAdornment>
                  }
                />
              </CustomFormControl>
            </Box>
            <Box>
              <TextField select label="Rol" name="role" value={formValues.role} onChange={handleChange} fullWidth>
                {roles.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmationDialog
        open={deleteDialogOpen}
        title="Eliminar usuario"
        message={`¿Seguro que deseas eliminar a ${userToDelete?.name ?? 'este usuario'}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        severity="error"
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
      />

      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={notification.severity} onClose={() => setNotification((prev) => ({ ...prev, open: false }))} variant="filled" sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </>
  );
}

function formatDate(value) {
  if (!value) return 'Sin registro';
  try {
    return new Date(value).toLocaleString('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  } catch (error) {
    console.error(error);
    return 'Sin registro';
  }
}

function BoxWithPadding({ children }) {
  return <Box sx={{ p: 3 }}>{children}</Box>;
}

function descendingComparator(a, b, orderBy) {
  if (orderBy === 'createdAt') {
    return sortDate(b.createdAt) - sortDate(a.createdAt);
  }

  const aValue = normalizeValue(a[orderBy]);
  const bValue = normalizeValue(b[orderBy]);

  if (bValue < aValue) return -1;
  if (bValue > aValue) return 1;
  return 0;
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  return array
    .map((el, index) => [el, index])
    .sort((a, b) => {
      const orderResult = comparator(a[0], b[0]);
      if (orderResult !== 0) return orderResult;
      return a[1] - b[1];
    })
    .map((el) => el[0]);
}

function normalizeValue(value) {
  if (value === null || value === undefined) return '';
  return String(value).toLowerCase().trim();
}

function sortDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function normalizePassword(value) {
  return String(value ?? '').trim();
}

async function exportUsersToExcel(users, searchTerm, roleFilter) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Proyecto Base';
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.lastModifiedBy = 'Proyecto Base';
  workbook.company = 'Proyecto Base';
  workbook.subject = 'Listado de usuarios';
  workbook.title = 'Usuarios';
  workbook.properties.date1904 = false;

  const sheet = workbook.addWorksheet('Usuarios', {
    views: [{ state: 'frozen', ySplit: 3 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 }
  });

  const exportTitle = 'Listado de usuarios';
  const exportSubtitle = buildUsersExportSubtitle(searchTerm, roleFilter, users.length);

  sheet.mergeCells('A1:E1');
  sheet.mergeCells('A2:E2');

  const titleCell = sheet.getCell('A1');
  titleCell.value = exportTitle;
  titleCell.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C1D40' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };

  const subtitleCell = sheet.getCell('A2');
  subtitleCell.value = exportSubtitle;
  subtitleCell.font = { size: 10, color: { argb: 'FF5F697D' } };
  subtitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8F9FC' } };
  subtitleCell.alignment = { vertical: 'middle', horizontal: 'left' };

  const headerRowIndex = 3;
  const headers = ['ID', 'Nombre', 'Correo', 'Rol', 'Fecha de creación'];
  const headerRow = sheet.getRow(headerRowIndex);
  headers.forEach((header, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = header;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF334155' } },
      left: { style: 'thin', color: { argb: 'FF334155' } },
      bottom: { style: 'thin', color: { argb: 'FF334155' } },
      right: { style: 'thin', color: { argb: 'FF334155' } }
    };
  });

  users.forEach((user, index) => {
    const row = sheet.getRow(headerRowIndex + 1 + index);
    const roleLabel = roles.find((role) => role.value === user.role)?.label ?? user.role;
    const values = [user.id, user.name, user.email, roleLabel, user.createdLabel];
    values.forEach((value, cellIndex) => {
      const cell = row.getCell(cellIndex + 1);
      cell.value = value;
      cell.alignment = { vertical: 'middle', horizontal: cellIndex === 0 ? 'center' : 'left', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
      };
      if (index % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
      }
    });
  });

  sheet.getColumn(1).width = 10;
  sheet.getColumn(2).width = 28;
  sheet.getColumn(3).width = 34;
  sheet.getColumn(4).width = 18;
  sheet.getColumn(5).width = 24;

  const lastRow = headerRowIndex + users.length;
  sheet.autoFilter = {
    from: 'A3',
    to: `E${lastRow}`
  };

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildUsersExportFileName(searchTerm, roleFilter);
  link.click();
  URL.revokeObjectURL(url);
}

function buildUsersExportSubtitle(searchTerm, roleFilter, count) {
  const filters = [];
  if (searchTerm.trim()) {
    filters.push(`búsqueda "${searchTerm.trim()}"`);
  }
  if (roleFilter !== 'all') {
    const roleLabel = roles.find((role) => role.value === roleFilter)?.label ?? roleFilter;
    filters.push(`rol ${roleLabel}`);
  }

  const filterText = filters.length ? `, filtrado por ${filters.join(' y ')}` : '';
  return `${count} registro${count === 1 ? '' : 's'} exportado${count === 1 ? '' : 's'}${filterText}.`;
}

function buildUsersExportFileName(searchTerm, roleFilter) {
  const safeSearch = searchTerm.trim().replace(/[^\w-]+/g, '_') || 'todos';
  const safeRole = roleFilter === 'all' ? 'todos_roles' : roleFilter;
  return `usuarios_${safeSearch}_${safeRole}_${new Date().toISOString().slice(0, 10)}.xlsx`;
}

BoxWithPadding.propTypes = {
  children: PropTypes.node
};
