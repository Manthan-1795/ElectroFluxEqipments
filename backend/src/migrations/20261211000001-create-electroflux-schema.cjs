'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const timestamps = {
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP') },
    };

    await queryInterface.createTable('admins', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      role: { type: Sequelize.ENUM('super_admin', 'content_editor', 'sales_engineer'), allowNull: false, defaultValue: 'content_editor' },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      last_login_at: { type: Sequelize.DATE, allowNull: true },
      ...timestamps,
    });

    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      company_name: { type: Sequelize.STRING(160), allowNull: true },
      phone: { type: Sequelize.STRING(40), allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('product_categories', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(150), allowNull: false },
      slug: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      short_description: { type: Sequelize.TEXT, allowNull: true },
      hero_image_url: { type: Sequelize.STRING(500), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('products', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      category_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'product_categories', key: 'id' },
        onDelete: 'RESTRICT',
      },
      name: { type: Sequelize.STRING(180), allowNull: false },
      slug: { type: Sequelize.STRING(190), allowNull: false, unique: true },
      route_path: { type: Sequelize.STRING(255), allowNull: false },
      short_description: { type: Sequelize.TEXT, allowNull: true },
      introduction: { type: Sequelize.TEXT, allowNull: true },
      working_principle: { type: Sequelize.TEXT, allowNull: true },
      features_json: { type: Sequelize.JSON, allowNull: true },
      applications_json: { type: Sequelize.JSON, allowNull: true },
      configurations_json: { type: Sequelize.JSON, allowNull: true },
      faqs_json: { type: Sequelize.JSON, allowNull: true },
      primary_image_url: { type: Sequelize.STRING(500), allowNull: true },
      brochure_pdf_url: { type: Sequelize.STRING(500), allowNull: true },
      youtube_demo_url: { type: Sequelize.STRING(300), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('product_images', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onDelete: 'CASCADE',
      },
      image_url: { type: Sequelize.STRING(500), allowNull: false },
      alt_text: { type: Sequelize.STRING(255), allowNull: true },
      is_primary: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    });

    await queryInterface.createTable('product_specifications', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onDelete: 'CASCADE',
      },
      series_group: { type: Sequelize.STRING(120), allowNull: true },
      model_name: { type: Sequelize.STRING(100), allowNull: false },
      spec_attributes_json: { type: Sequelize.JSON, allowNull: false },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    });

    await queryInterface.createTable('industries', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(150), allowNull: false },
      slug: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      hero_title: { type: Sequelize.STRING(255), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      overview: { type: Sequelize.TEXT, allowNull: true },
      requirements_json: { type: Sequelize.JSON, allowNull: true },
      applications_json: { type: Sequelize.JSON, allowNull: true },
      why_choose_json: { type: Sequelize.JSON, allowNull: true },
      images_json: { type: Sequelize.JSON, allowNull: true },
      faqs_json: { type: Sequelize.JSON, allowNull: true },
      icon_name: { type: Sequelize.STRING(60), allowNull: true },
      equipment_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      meta_title: { type: Sequelize.STRING(180), allowNull: true },
      meta_description: { type: Sequelize.STRING(320), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('industry_products', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      industry_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'industries', key: 'id' },
        onDelete: 'CASCADE',
      },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onDelete: 'CASCADE',
      },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    });
    await queryInterface.addIndex('industry_products', ['industry_id', 'product_id'], { unique: true });

    await queryInterface.createTable('services', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: Sequelize.STRING(180), allowNull: false },
      slug: { type: Sequelize.STRING(190), allowNull: false, unique: true },
      category: { type: Sequelize.ENUM('lifting_repair', 'separator_repair', 'on_site', 'in_works', 'inspection'), allowNull: false, defaultValue: 'lifting_repair' },
      description: { type: Sequelize.TEXT, allowNull: true },
      overview: { type: Sequelize.TEXT, allowNull: true },
      problem_identification: { type: Sequelize.TEXT, allowNull: true },
      workflow_steps_json: { type: Sequelize.JSON, allowNull: true },
      benefits_json: { type: Sequelize.JSON, allowNull: true },
      images_json: { type: Sequelize.JSON, allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('enquiries', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'products', key: 'id' },
        onDelete: 'SET NULL',
      },
      assigned_admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onDelete: 'SET NULL',
      },
      product_name: { type: Sequelize.STRING(180), allowNull: true },
      enquiry_type: { type: Sequelize.ENUM('general', 'product_quote', 'brochure_download', 'industry_quote', 'service_repair'), allowNull: false, defaultValue: 'general' },
      name: { type: Sequelize.STRING(120), allowNull: false },
      company_name: { type: Sequelize.STRING(160), allowNull: true },
      designation: { type: Sequelize.STRING(120), allowNull: true },
      email: { type: Sequelize.STRING(180), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: true },
      service_details_json: { type: Sequelize.JSON, allowNull: true },
      attachment_urls_json: { type: Sequelize.JSON, allowNull: true },
      status: { type: Sequelize.ENUM('new', 'contacted', 'quoted', 'in_progress', 'closed'), allowNull: false, defaultValue: 'new' },
      ...timestamps,
    });
    await queryInterface.addIndex('enquiries', ['status']);
    await queryInterface.addIndex('enquiries', ['enquiry_type']);

    await queryInterface.createTable('enquiry_notes', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      enquiry_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'enquiries', key: 'id' },
        onDelete: 'CASCADE',
      },
      admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onDelete: 'SET NULL',
      },
      note: { type: Sequelize.TEXT, allowNull: false },
      ...timestamps,
    });

    await queryInterface.createTable('clients', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      company_name: { type: Sequelize.STRING(160), allowNull: false },
      logo_url: { type: Sequelize.STRING(500), allowNull: false },
      show_on_home: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('testimonials', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      client_name: { type: Sequelize.STRING(120), allowNull: false },
      designation: { type: Sequelize.STRING(120), allowNull: true },
      company_name: { type: Sequelize.STRING(160), allowNull: true },
      quote: { type: Sequelize.TEXT, allowNull: false },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('blogs', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      author_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'admins', key: 'id' },
        onDelete: 'SET NULL',
      },
      title: { type: Sequelize.STRING(255), allowNull: false },
      slug: { type: Sequelize.STRING(260), allowNull: false, unique: true },
      category: { type: Sequelize.STRING(120), allowNull: false, defaultValue: 'Technical Guides' },
      excerpt: { type: Sequelize.TEXT, allowNull: true },
      content_html: { type: Sequelize.TEXT('long'), allowNull: false },
      featured_image_url: { type: Sequelize.STRING(500), allowNull: true },
      meta_title: { type: Sequelize.STRING(180), allowNull: true },
      meta_description: { type: Sequelize.STRING(320), allowNull: true },
      status: { type: Sequelize.ENUM('draft', 'published'), allowNull: false, defaultValue: 'published' },
      published_at: { type: Sequelize.DATE, allowNull: true },
      ...timestamps,
    });

    await queryInterface.createTable('careers', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(180), allowNull: false },
      department: { type: Sequelize.STRING(120), allowNull: true },
      location: { type: Sequelize.STRING(150), allowNull: false, defaultValue: 'Chennai, Tamil Nadu' },
      employment_type: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'Full-Time' },
      description: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('job_applications', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      career_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'careers', key: 'id' },
        onDelete: 'SET NULL',
      },
      name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(180), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      resume_url: { type: Sequelize.STRING(500), allowNull: true },
      cover_letter: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.ENUM('new', 'shortlisted', 'interviewed', 'rejected', 'hired'), allowNull: false, defaultValue: 'new' },
      ...timestamps,
    });

    await queryInterface.createTable('brochures', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      product_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: 'products', key: 'id' },
        onDelete: 'SET NULL',
      },
      title: { type: Sequelize.STRING(200), allowNull: false },
      file_url: { type: Sequelize.STRING(500), allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('faqs', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      scope: { type: Sequelize.ENUM('general', 'product', 'industry', 'service'), allowNull: false, defaultValue: 'general' },
      question: { type: Sequelize.STRING(500), allowNull: false },
      answer: { type: Sequelize.TEXT, allowNull: false },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });

    await queryInterface.createTable('website_settings', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      setting_key: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      setting_value: { type: Sequelize.TEXT, allowNull: false },
      group_name: { type: Sequelize.STRING(80), allowNull: false, defaultValue: 'general' },
      ...timestamps,
    });

    await queryInterface.createTable('gallery_images', {
      id: { type: Sequelize.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      title: { type: Sequelize.STRING(180), allowNull: false },
      category: { type: Sequelize.STRING(100), allowNull: false, defaultValue: 'manufacturing' },
      image_url: { type: Sequelize.STRING(500), allowNull: false },
      alt_text: { type: Sequelize.STRING(255), allowNull: true },
      display_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    });
  },

  async down(queryInterface) {
    const tables = [
      'gallery_images', 'website_settings', 'faqs', 'brochures',
      'job_applications', 'careers', 'blogs', 'testimonials', 'clients',
      'enquiry_notes', 'enquiries', 'services', 'industry_products',
      'industries', 'product_specifications', 'product_images',
      'products', 'product_categories', 'users', 'admins',
    ];
    for (const t of tables) {
      await queryInterface.dropTable(t);
    }
  },
};
