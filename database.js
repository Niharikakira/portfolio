const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Choose database dialect depending on whether a DATABASE_URL is defined.
// By default, we use SQLite for local zero-config execution.
const isProduction = process.env.NODE_ENV === 'production';
const databaseUrl = process.env.DATABASE_URL;

let sequelize;

if (databaseUrl) {
  console.log('Connecting to remote database using DATABASE_URL...');
  sequelize = new Sequelize(databaseUrl, {
    dialect: databaseUrl.startsWith('postgres') ? 'postgres' : 'mysql',
    logging: false,
    dialectOptions: databaseUrl.startsWith('postgres') ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    } : {}
  });
} else {
  console.log('Connecting to local SQLite database (portfolio.sqlite)...');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, 'portfolio.sqlite'),
    logging: false
  });
}

// Model Definitions

// 1. Project model
const Project = sequelize.define('Project', {
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING, // e.g. 'Cybersecurity', 'Web Development', 'Space Tech'
    allowNull: false
  },
  image_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  github_link: {
    type: DataTypes.STRING,
    allowNull: true
  },
  live_link: {
    type: DataTypes.STRING,
    allowNull: true
  },
  tags: {
    type: DataTypes.STRING, // Comma separated list of tags, e.g. "React,Node.js,WebSockets"
    allowNull: true
  }
});

// 2. Skill model
const Skill = sequelize.define('Skill', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING, // e.g. 'Frontend', 'Backend', 'Database', 'Cybersecurity', 'Other'
    allowNull: false
  },
  proficiency_percent: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  },
  icon_class: {
    type: DataTypes.STRING, // FontAwesome icon class name e.g. 'fa-brands fa-react'
    allowNull: true
  }
});

// 3. ContactMessage model
const ContactMessage = sequelize.define('ContactMessage', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: true
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  date: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.NOW
  }
});

module.exports = {
  sequelize,
  Project,
  Skill,
  ContactMessage
};
