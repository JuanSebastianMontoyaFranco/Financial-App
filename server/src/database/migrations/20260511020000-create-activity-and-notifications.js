'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ActivityLogs', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
      },
      actorUserId: {
        allowNull: true,
        type: Sequelize.BIGINT.UNSIGNED,
      },
      actorName: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      action: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      title: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      description: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      entityType: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      entityId: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      metadata: {
        allowNull: true,
        type: Sequelize.JSON,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('Notifications', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
      },
      recipientUserId: {
        allowNull: false,
        type: Sequelize.BIGINT.UNSIGNED,
      },
      actorUserId: {
        allowNull: true,
        type: Sequelize.BIGINT.UNSIGNED,
      },
      actorName: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      type: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      title: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      message: {
        allowNull: false,
        type: Sequelize.TEXT,
      },
      entityType: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      entityId: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      link: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      metadata: {
        allowNull: true,
        type: Sequelize.JSON,
      },
      readAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Notifications');
    await queryInterface.dropTable('ActivityLogs');
  }
};
