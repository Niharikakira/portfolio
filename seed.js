const { sequelize, Project, Skill } = require('./database');

async function seed() {
  try {
    console.log('Synchronizing database schema and resetting tables...');
    // Force true resets the database, which is exactly what we want for seeding.
    await sequelize.sync({ force: true });
    console.log('Database synchronized successfully.');

    // 1. Seed Projects
    console.log('Inserting default project profiles...');
    await Project.bulkCreate([
      {
        title: 'Chandrayaan 3 Mission Explorer',
        description: 'An interactive, visually rich mission visualization web explorer that tracks and displays the key trajectory phases, spacecraft parameters, orbital maneuvers, and lunar landing of India\'s historic Chandrayaan-3 mission. Features telemetry graphs, live velocity curves, and orbit transitions in real time.',
        category: 'Space Systems Simulation',
        image_url: 'chandrayaan3_preview.png',
        github_link: 'https://github.com/Niharikakira/chandrayaan3-explorer',
        live_link: '#',
        tags: 'HTML5 Canvas, CSS Grid, JavaScript, Space Dynamics, Telemetry Graphs'
      },
      {
        title: 'Defend the Server',
        description: 'An advanced cybersecurity intrusion detection and real-time defense dashboard designed to identify, visualize, and block harmful network attacks such as DDoS, SQL Injection, and Brute-force. Contains an interactive terminal enabling users to deploy firewall scripts and mitigate active threats dynamically.',
        category: 'Cybersecurity & Web Security',
        image_url: 'defend_server_preview.png',
        github_link: 'https://github.com/Niharikakira/defend-the-server',
        live_link: '#',
        tags: 'Node.js, Express.js, WebSockets, IP Filtering, Network Security, Interactive Canvas'
      },
      {
        title: 'Premium E-Commerce Platform',
        description: 'A modern, high-performance, full-stack e-commerce marketplace featuring fully responsive product grids, user authentication, multi-criteria filtering, and an active shopping cart with local state caching. Built for visual appeal, SEO compliance, and speed.',
        category: 'Full-Stack Web Development',
        image_url: 'ecommerce_preview.png',
        github_link: 'https://github.com/Niharikakira/ecommerce-platform',
        live_link: '#',
        tags: 'React.js, Node.js, Express, SQLite, RESTful API, State Management'
      },
      {
        title: 'Dynamic Blog Platform',
        description: 'A clean, responsive publishing platform with dynamic Markdown compiling, categorized filtering, built-in reading time calculators, comments functionality, and a secure dashboard for adding, editing, and deleting posts.',
        category: 'Web Applications',
        image_url: 'blog_preview.png',
        github_link: 'https://github.com/Niharikakira/blog-platform',
        live_link: '#',
        tags: 'Node.js, Express, Sequelize, Markdown Parser, Secure Cookie Authentication'
      }
    ]);
    console.log('Project profiles seeded successfully.');

    // 2. Seed Skills
    console.log('Inserting tech skills profile...');
    await Skill.bulkCreate([
      // Frontend
      {
        name: 'React.js',
        category: 'Frontend',
        proficiency_percent: 92,
        icon_class: 'fa-brands fa-react'
      },
      {
        name: 'HTML5 & CSS3',
        category: 'Frontend',
        proficiency_percent: 95,
        icon_class: 'fa-brands fa-css3-alt'
      },
      {
        name: 'JavaScript (ES6+)',
        category: 'Frontend',
        proficiency_percent: 93,
        icon_class: 'fa-brands fa-js'
      },
      // Backend
      {
        name: 'Node.js',
        category: 'Backend',
        proficiency_percent: 90,
        icon_class: 'fa-brands fa-node-js'
      },
      {
        name: 'Express.js',
        category: 'Backend',
        proficiency_percent: 88,
        icon_class: 'fa-solid fa-server'
      },
      {
        name: 'Python / Flask / Django',
        category: 'Backend',
        proficiency_percent: 80,
        icon_class: 'fa-brands fa-python'
      },
      // Database
      {
        name: 'SQL (SQLite, MySQL, PostgreSQL)',
        category: 'Database',
        proficiency_percent: 85,
        icon_class: 'fa-solid fa-database'
      },
      {
        name: 'MongoDB',
        category: 'Database',
        proficiency_percent: 80,
        icon_class: 'fa-solid fa-leaf'
      },
      // Cybersecurity
      {
        name: 'Intrusion Detection & Firewalls',
        category: 'Cybersecurity',
        proficiency_percent: 86,
        icon_class: 'fa-solid fa-shield-halved'
      },
      {
        name: 'Web Application Pentesting',
        category: 'Cybersecurity',
        proficiency_percent: 78,
        icon_class: 'fa-solid fa-bug-slash'
      }
    ]);
    console.log('Tech skills seeded successfully.');

    console.log('Seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
