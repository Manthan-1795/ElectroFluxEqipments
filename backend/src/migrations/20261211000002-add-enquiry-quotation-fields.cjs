'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('enquiries', 'reference_code', {
      type: Sequelize.STRING(40),
      allowNull: false,
      unique: true,
      after: 'id',
    });
    await queryInterface.addColumn('enquiries', 'product_category', {
      type: Sequelize.STRING(150),
      allowNull: true,
      after: 'assigned_admin_id',
    });
    await queryInterface.addColumn('enquiries', 'industry_name', {
      type: Sequelize.STRING(150),
      allowNull: true,
      after: 'product_name',
    });
    await queryInterface.addColumn('enquiries', 'quantity_required', {
      type: Sequelize.STRING(80),
      allowNull: true,
      after: 'industry_name',
    });
    await queryInterface.addColumn('enquiries', 'application_details', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'quantity_required',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('enquiries', 'application_details');
    await queryInterface.removeColumn('enquiries', 'quantity_required');
    await queryInterface.removeColumn('enquiries', 'industry_name');
    await queryInterface.removeColumn('enquiries', 'product_category');
    await queryInterface.removeColumn('enquiries', 'reference_code');
  },
};
