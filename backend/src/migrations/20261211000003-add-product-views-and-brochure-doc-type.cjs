'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const productCols = await queryInterface.describeTable('products');
    if (!productCols.view_count) {
      await queryInterface.addColumn('products', 'view_count', {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      });
    }

    const brochureCols = await queryInterface.describeTable('brochures');
    if (!brochureCols.doc_type) {
      await queryInterface.addColumn('brochures', 'doc_type', {
        type: Sequelize.ENUM('brochure', 'manual', 'technical_document', 'catalogue'),
        allowNull: false,
        defaultValue: 'brochure',
      });
    }
  },

  async down(queryInterface) {
    const productCols = await queryInterface.describeTable('products');
    if (productCols.view_count) {
      await queryInterface.removeColumn('products', 'view_count');
    }

    const brochureCols = await queryInterface.describeTable('brochures');
    if (brochureCols.doc_type) {
      await queryInterface.removeColumn('brochures', 'doc_type');
    }
  },
};
