'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('password', 10);

    await queryInterface.bulkDelete('Users', { email: 'juansmontoyaf@gmail.com' });

    await queryInterface.bulkInsert('Users', [
      {
        name: 'Juan Montoya',
        email: 'juansmontoyaf@gmail.com',
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down (queryInterface) {
    await queryInterface.bulkDelete('Users', { email: 'juansmontoyaf@gmail.com' });
  }
};
