// assets
import { IconUsersGroup, IconHistory } from '@tabler/icons-react';

const icons = { IconUsersGroup, IconHistory };

const admin = {
  id: 'admin',
  title: 'Administración',
  type: 'group',
  roles: ['admin'],
  children: [
    {
      id: 'admin-users',
      title: 'Usuarios',
      type: 'item',
      url: '/admin/usuarios',
      icon: icons.IconUsersGroup
    },
    {
      id: 'admin-activity',
      title: 'Actividad',
      type: 'item',
      url: '/admin/actividad',
      icon: icons.IconHistory
    }
  ]
};

export default admin;
