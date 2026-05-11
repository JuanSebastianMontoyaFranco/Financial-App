// assets
import { IconUserCircle } from '@tabler/icons-react';

const icons = { IconUserCircle };

const general = {
  id: 'general',
  title: 'Cuenta',
  type: 'group',
  children: [
    {
      id: 'profile',
      title: 'Perfil',
      type: 'item',
      url: '/perfil',
      icon: icons.IconUserCircle
    }
  ]
};

export default general;
