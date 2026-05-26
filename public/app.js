/* ==========================================================================
   PORTFOLIO INTERACTIVE APP SCRIPT - JATTI.NIHARIKA
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- Constants & Global Elements ---
  const API_BASE = window.location.origin;

  // Typing effect elements
  const typingTextElement = document.getElementById('typing-text');
  const roles = [
    'Full Stack Developer',
    'Cybersecurity Enthusiast',
    'Space Tech Explorer',
    'Problem Solver'
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  // Mobile menu elements
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  // Year dynamic update
  document.getElementById('current-year').textContent = new Date().getFullYear();

  // Scrollspy Navigation
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  // --- Initialize Scripts ---
  initTypewriter();
  initMobileMenu();
  setupScrollspy();
  fetchStats();
  fetchProjects();
  fetchSkills();
  initCyberPlayground();
  initSpacePlayground();
  initContactForm();
  initModals();

  // --- 1. Typewriter Hero Animation ---
  function initTypewriter() {
    const currentRole = roles[roleIndex];
    
    if (isDeleting) {
      typingTextElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50;
    } else {
      typingTextElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 120;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      typingSpeed = 2000; // Pause at the end of word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 500; // Pause before next word
    }

    setTimeout(initTypewriter, typingSpeed);
  }

  // --- 2. Mobile Navbar Toggle ---
  function initMobileMenu() {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (navMenu.classList.contains('active')) {
        icon.classList.replace('fa-bars-staggered', 'fa-xmark');
      } else {
        icon.classList.replace('fa-xmark', 'fa-bars-staggered');
      }
    });

    // Close menu when clicking nav links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        mobileToggle.querySelector('i').classList.replace('fa-xmark', 'fa-bars-staggered');
      });
    });
  }

  // --- 3. Scrollspy Navbar Tracker ---
  function setupScrollspy() {
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 150) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    });
  }

  // --- 4. Fetch Dynamic Seeding - Stats ---
  async function fetchStats() {
    try {
      const response = await fetch(`${API_BASE}/api/stats`);
      if (response.ok) {
        const data = await response.json();
        document.getElementById('block-counter').textContent = data.attacksDefended.toLocaleString();
        document.getElementById('telemetry-orbits').textContent = data.lunarOrbits.toLocaleString();
      }
    } catch (err) {
      console.warn('Could not connect to database endpoints for stats. Using defaults.', err);
    }
  }

  // --- 5. Fetch Projects from REST APIs ---
  async function fetchProjects() {
    const loader = document.getElementById('projects-loader');
    const grid = document.getElementById('projects-grid');

    try {
      const response = await fetch(`${API_BASE}/api/projects`);
      if (!response.ok) throw new Error('API query failed');
      
      const projects = await response.json();
      loader.classList.add('hide');
      grid.classList.remove('hide');
      grid.innerHTML = '';

      if (projects.length === 0) {
        grid.innerHTML = '<p class="section-subtitle">No projects found. Seed the database!</p>';
        return;
      }

      projects.forEach(project => {
        const tagsArr = project.tags ? project.tags.split(',') : [];
        const cardHtml = `
          <div class="project-card glass-card">
            <div class="project-header">
              <span class="project-badge">${project.category}</span>
              <div class="project-links">
                ${project.github_link ? `<a href="${project.github_link}" target="_blank" aria-label="GitHub"><i class="fa-brands fa-github"></i></a>` : ''}
                ${project.live_link && project.live_link !== '#' ? `<a href="${project.live_link}" target="_blank" aria-label="Live Demo"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
              </div>
            </div>
            <h3>${project.title}</h3>
            <p class="project-desc">${project.description}</p>
            <div class="project-tags">
              ${tagsArr.map(tag => `<span class="tag-badge">${tag.trim()}</span>`).join('')}
            </div>
            <a href="#" class="project-link view-details-btn" data-project-id="${project.id}">
              Learn More <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        `;
        grid.insertAdjacentHTML('beforeend', cardHtml);
      });

      // Re-assign listeners for the newly injected project buttons
      setupProjectDetails(projects);

    } catch (err) {
      console.error('Projects fetch error:', err);
      loader.innerHTML = `
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; color: #ef4444;"></i>
        <p>Unable to retrieve live projects from REST servers. Make sure Node API is running.</p>
      `;
    }
  }

  // --- 6. Fetch Skills & Tab Categories ---
  let allSkillsData = [];

  async function fetchSkills() {
    const grid = document.getElementById('skills-grid');
    try {
      const response = await fetch(`${API_BASE}/api/skills`);
      if (!response.ok) throw new Error('Skills API failed');
      
      allSkillsData = await response.json();
      renderSkills('all');
      setupSkillsTabs();

    } catch (err) {
      console.error('Skills fetch error:', err);
      grid.innerHTML = '<p class="section-subtitle">Failed to load skills profile.</p>';
    }
  }

  function renderSkills(category) {
    const grid = document.getElementById('skills-grid');
    grid.innerHTML = '';

    const filtered = category === 'all' 
      ? allSkillsData 
      : allSkillsData.filter(s => s.category.toLowerCase() === category.toLowerCase());

    filtered.forEach(skill => {
      const itemHtml = `
        <div class="skill-item">
          <div class="skill-info">
            <div class="skill-title-block">
              <i class="${skill.icon_class || 'fa-solid fa-code'} skill-icon"></i>
              <span>${skill.name}</span>
            </div>
            <span class="skill-percent">${skill.proficiency_percent}%</span>
          </div>
          <div class="skill-bar-bg">
            <div class="skill-bar-fill" data-percent="${skill.proficiency_percent}"></div>
          </div>
        </div>
      `;
      grid.insertAdjacentHTML('beforeend', itemHtml);
    });

    // Trigger skills bar animation after insertion
    setTimeout(() => {
      const bars = grid.querySelectorAll('.skill-bar-fill');
      bars.forEach(bar => {
        const percent = bar.getAttribute('data-percent');
        bar.style.width = `${percent}%`;
      });
    }, 100);
  }

  function setupSkillsTabs() {
    const tabs = document.querySelectorAll('.skill-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const cat = tab.getAttribute('data-category');
        renderSkills(cat);
      });
    });
  }

  // --- 7. Interactive Cybersecurity Playground ---
  function initCyberPlayground() {
    const terminal = document.getElementById('cyber-terminal');
    const firewallBtn = document.getElementById('btn-firewall');
    const resetBtn = document.getElementById('btn-reset-terminal');
    const blockCounterElement = document.getElementById('block-counter');
    
    let simulatedThreats = [
      { ip: '185.220.101.5', attack: 'DDoS Flood attempt on index router', severity: 'HIGH' },
      { ip: '45.143.201.78', attack: 'SQL Injection in REST gateway /api/projects?id=;DROP TABLE', severity: 'CRITICAL' },
      { ip: '82.102.23.41', attack: 'SSH Brute Force credential sweep on port 22', severity: 'MEDIUM' },
      { ip: '198.51.100.12', attack: 'Cross-Site Scripting (XSS) script payload injection', severity: 'HIGH' }
    ];

    // Log printer helper
    function printTerminalLog(text, className = '') {
      const line = document.createElement('div');
      line.className = `terminal-line ${className}`;
      
      const time = new Date().toLocaleTimeString();
      line.textContent = `[${time}] ${text}`;
      
      terminal.appendChild(line);
      terminal.scrollTop = terminal.scrollHeight;

      // Keep logs length in check
      while (terminal.childElementCount > 30) {
        terminal.removeChild(terminal.firstElementChild);
      }
    }

    // Launch periodic alerts
    let attackInterval = setInterval(() => {
      const threat = simulatedThreats[Math.floor(Math.random() * simulatedThreats.length)];
      printTerminalLog(`[ATTACK WARNING] Incoming threat from IP ${threat.ip}: ${threat.attack} (${threat.severity})`, 'attack-line');
    }, 4500);

    // Firewall Trigger button
    firewallBtn.addEventListener('click', async () => {
      // API call to increment database counter
      try {
        const response = await fetch(`${API_BASE}/api/stats/block-attack`, { method: 'POST' });
        if (response.ok) {
          const result = await response.json();
          blockCounterElement.textContent = result.attacksDefended.toLocaleString();
        } else {
          // Increment locally if offline
          const current = parseInt(blockCounterElement.textContent.replace(/,/g, '')) || 0;
          blockCounterElement.textContent = (current + 1).toLocaleString();
        }
      } catch (err) {
        const current = parseInt(blockCounterElement.textContent.replace(/,/g, '')) || 0;
        blockCounterElement.textContent = (current + 1).toLocaleString();
      }

      printTerminalLog(`[FIREWALL ACTION] Deploying stateful filters and IP rate limiters...`, 'system-line');
      
      setTimeout(() => {
        printTerminalLog(`[SUCCESS] Malicious packets dropped successfully. Intrusions mitigated!`, 'success-line');
        // Visual flash overlay
        terminal.style.boxShadow = 'inset 0 0 30px rgba(52, 211, 153, 0.2)';
        setTimeout(() => {
          terminal.style.boxShadow = 'inset 0 0 20px rgba(0, 0, 0, 0.8)';
        }, 300);
      }, 600);
    });

    // Reset logs
    resetBtn.addEventListener('click', () => {
      terminal.innerHTML = '';
      printTerminalLog('[SYSTEM] Terminal logs cleared. Analyzer running...', 'system-line');
    });
  }

  // --- 8. Interactive Chandrayaan 3 Space Orbit Canvas ---
  function initSpacePlayground() {
    const canvas = document.getElementById('space-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const thrustBtn = document.getElementById('btn-thrust');
    const resetBtn = document.getElementById('btn-reset-space');
    
    const velText = document.getElementById('telemetry-vel');
    const altText = document.getElementById('telemetry-alt');
    const orbitsText = document.getElementById('telemetry-orbits');

    // Simulation Physics State
    let spacecraft = {
      x: 0,
      y: 0,
      orbitRadius: 60,
      orbitSpeed: 0.03,
      angle: 0,
      state: 'earth-orbit', // 'earth-orbit', 'transition', 'moon-orbit'
      transitionProgress: 0,
      pulseSize: 1
    };

    // Body positions
    const earth = { x: 120, y: 140, r: 24, color: '#00c6ff' };
    const moon = { x: 360, y: 140, r: 10, color: '#94a3b8' };

    let isThrustActive = false;
    let animationId = null;

    function draw() {
      // Clear Canvas with a transparent fade
      ctx.fillStyle = 'rgba(2, 3, 8, 0.35)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Orbit Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      
      // Earth Orbit track
      ctx.beginPath();
      ctx.arc(earth.x, earth.y, 60, 0, Math.PI * 2);
      ctx.stroke();

      // Moon Orbit track
      ctx.beginPath();
      ctx.arc(moon.x, moon.y, 25, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Stars (static simple background details)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      for (let i = 0; i < 8; i++) {
        let starX = (Math.sin(i * 99) * 0.5 + 0.5) * canvas.width;
        let starY = (Math.cos(i * 123) * 0.5 + 0.5) * canvas.height;
        ctx.fillRect(starX, starY, 1.5, 1.5);
      }

      // Draw Earth
      const earthGlow = ctx.createRadialGradient(earth.x, earth.y, 5, earth.x, earth.y, earth.r * 2);
      earthGlow.addColorStop(0, '#00f2fe');
      earthGlow.addColorStop(0.5, '#00c6ff');
      earthGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = earthGlow;
      ctx.beginPath();
      ctx.arc(earth.x, earth.y, earth.r * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(earth.x, earth.y, earth.r, 0, Math.PI * 2);
      ctx.fill();

      // Draw Moon
      const moonGlow = ctx.createRadialGradient(moon.x, moon.y, 2, moon.x, moon.y, moon.r * 1.8);
      moonGlow.addColorStop(0, '#e2e8f0');
      moonGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moon.x, moon.y, moon.r * 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
      ctx.fill();

      // Update Spacecraft Orbit Math
      if (spacecraft.state === 'earth-orbit') {
        spacecraft.angle += spacecraft.orbitSpeed;
        spacecraft.x = earth.x + Math.cos(spacecraft.angle) * spacecraft.orbitRadius;
        spacecraft.y = earth.y + Math.sin(spacecraft.angle) * spacecraft.orbitRadius;
        
        velText.textContent = (4.1 + Math.sin(spacecraft.angle) * 0.1).toFixed(2);
        altText.textContent = Math.floor(180 + Math.cos(spacecraft.angle) * 8);

      } else if (spacecraft.state === 'transition') {
        spacecraft.transitionProgress += 0.015;
        
        // Bezier interpolation from Earth orbit track to Moon orbit capture
        const startX = earth.x + Math.cos(spacecraft.angle) * spacecraft.orbitRadius;
        const startY = earth.y + Math.sin(spacecraft.angle) * spacecraft.orbitRadius;
        
        const controlX = 240;
        const controlY = 100;
        
        const endX = moon.x - 25; // Capture point
        const endY = moon.y;
        
        const t = spacecraft.transitionProgress;
        
        // Standard Quadratic Bezier Curve logic
        spacecraft.x = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * controlX + t * t * endX;
        spacecraft.y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * controlY + t * t * endY;
        
        // Speed changes in orbital transfer
        velText.textContent = (4.2 + t * 6.5).toFixed(2);
        altText.textContent = Math.floor(180 + t * 38200);

        if (spacecraft.transitionProgress >= 1) {
          spacecraft.state = 'moon-orbit';
          spacecraft.angle = Math.PI; // Capture angle
          isThrustActive = false;
          thrustBtn.disabled = true;
          triggerOrbitComplete();
        }

      } else if (spacecraft.state === 'moon-orbit') {
        spacecraft.angle += 0.06; // Faster orbital speed around small moon
        spacecraft.x = moon.x + Math.cos(spacecraft.angle) * 25;
        spacecraft.y = moon.y + Math.sin(spacecraft.angle) * 25;
        
        velText.textContent = (1.68 + Math.sin(spacecraft.angle) * 0.05).toFixed(2);
        altText.textContent = Math.floor(100 + Math.cos(spacecraft.angle) * 5);
      }

      // Draw Engine Fire trail when active
      if (isThrustActive) {
        ctx.fillStyle = 'rgba(236, 0, 140, 0.8)';
        ctx.beginPath();
        ctx.arc(spacecraft.x - Math.cos(spacecraft.angle)*6, spacecraft.y - Math.sin(spacecraft.angle)*6, 5 + Math.sin(Date.now()/50)*2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Spacecraft dot
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#00f2fe';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(spacecraft.x, spacecraft.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // reset glow

      animationId = requestAnimationFrame(draw);
    }

    // Submit orbit completed to REST API
    async function triggerOrbitComplete() {
      try {
        const response = await fetch(`${API_BASE}/api/stats/complete-orbit`, { method: 'POST' });
        if (response.ok) {
          const result = await response.json();
          orbitsText.textContent = result.lunarOrbits.toLocaleString();
        } else {
          // Increment locally if offline
          const current = parseInt(orbitsText.textContent.replace(/,/g, '')) || 0;
          orbitsText.textContent = (current + 1).toLocaleString();
        }
      } catch (err) {
        const current = parseInt(orbitsText.textContent.replace(/,/g, '')) || 0;
        orbitsText.textContent = (current + 1).toLocaleString();
      }
    }

    // Thrust control
    thrustBtn.addEventListener('click', () => {
      if (spacecraft.state === 'earth-orbit') {
        isThrustActive = true;
        spacecraft.state = 'transition';
        spacecraft.transitionProgress = 0;
        thrustBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Fuel Burning...';
      }
    });

    // Reset simulator
    resetBtn.addEventListener('click', () => {
      spacecraft.state = 'earth-orbit';
      spacecraft.transitionProgress = 0;
      isThrustActive = false;
      thrustBtn.disabled = false;
      thrustBtn.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i> Ignite Trans-Lunar Burn';
    });

    // Begin Animation Loop
    draw();
  }

  // --- 9. Secure Contact Form Logic & DB Dispatch ---
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const spinner = document.getElementById('submit-spinner');
    const btnText = document.getElementById('btn-text');
    const submitBtn = document.getElementById('btn-submit');

    // Input elements
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    // Reset error text
    function clearErrors() {
      document.getElementById('name-error').textContent = '';
      document.getElementById('email-error').textContent = '';
      document.getElementById('message-error').textContent = '';
      feedback.className = 'form-feedback';
      feedback.textContent = '';
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors();

      let hasError = false;

      // 1. Name validation
      if (!nameInput.value.trim()) {
        document.getElementById('name-error').textContent = 'Please enter your name.';
        hasError = true;
      }

      // 2. Email Validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim()) {
        document.getElementById('email-error').textContent = 'Please enter your email.';
        hasError = true;
      } else if (!emailRegex.test(emailInput.value.trim())) {
        document.getElementById('email-error').textContent = 'Please enter a valid email address.';
        hasError = true;
      }

      // 3. Message Validation
      if (!messageInput.value.trim()) {
        document.getElementById('message-error').textContent = 'Please enter your message details.';
        hasError = true;
      }

      if (hasError) return;

      // Submit form via fetch API
      submitBtn.disabled = true;
      spinner.classList.remove('hide');
      btnText.textContent = 'Encrypting & Dispatching...';

      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: document.getElementById('subject').value.trim() || 'General Inquiry',
        message: messageInput.value.trim()
      };

      try {
        const response = await fetch(`${API_BASE}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Success
          feedback.className = 'form-feedback success active';
          feedback.textContent = result.message;
          form.reset();
        } else {
          // Failure
          feedback.className = 'form-feedback error active';
          feedback.textContent = result.error || 'Server rejected message payload.';
        }

      } catch (err) {
        console.error('Submit contact error:', err);
        feedback.className = 'form-feedback error active';
        feedback.textContent = 'Connection timeout. SQLite storage local pipeline offline.';
      } finally {
        submitBtn.disabled = false;
        spinner.classList.add('hide');
        btnText.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Launch Secure Message';
      }
    });
  }

  // --- 10. Modal Details Setup ---
  let projectsCache = [];

  function initModals() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
    });

    // Close when clicking modal backdrop
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('open');
      }
    });
  }

  function setupProjectDetails(projects) {
    projectsCache = projects;
    const viewButtons = document.querySelectorAll('.view-details-btn');
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body-content');

    viewButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pId = parseInt(btn.getAttribute('data-project-id'));
        const project = projectsCache.find(p => p.id === pId);

        if (project) {
          const tagsArr = project.tags ? project.tags.split(',') : [];
          
          modalBody.innerHTML = `
            <div class="modal-project-details">
              <span class="project-badge" style="display:inline-block; margin-bottom:12px;">${project.category}</span>
              <h2 style="font-family:var(--font-heading); font-size:1.8rem; margin-bottom:16px;">${project.title}</h2>
              
              <div class="modal-meta-grid" style="display:grid; grid-template-columns:1fr; gap:16px; margin-bottom:24px;">
                <p style="color:var(--text-muted); font-size:1rem; line-height:1.6;">${project.description}</p>
                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-glass); border-radius:8px; padding:16px;">
                  <h4 style="font-family:var(--font-heading); margin-bottom:8px; color:var(--primary);">System Integration Architecture</h4>
                  <ul style="color:var(--text-muted); font-size:0.88rem; list-style:disc; margin-left:20px; display:flex; flex-direction:column; gap:6px;">
                    <li>Data stored dynamically in persistent SQLite relations.</li>
                    <li>Connected via Sequelize models for transaction logging.</li>
                    <li>APIs exposed via CORS compliant REST endpoints in Express.js.</li>
                  </ul>
                </div>
              </div>

              <div class="project-tags" style="margin-bottom:24px;">
                ${tagsArr.map(tag => `<span class="tag-badge">${tag.trim()}</span>`).join('')}
              </div>

              <div style="display:flex; gap:16px;">
                ${project.github_link ? `<a href="${project.github_link}" target="_blank" class="btn btn-primary" style="padding: 10px 20px; font-size:0.85rem;"><i class="fa-brands fa-github"></i> Repository</a>` : ''}
                ${project.live_link && project.live_link !== '#' ? `<a href="${project.live_link}" target="_blank" class="btn btn-secondary" style="padding: 10px 20px; font-size:0.85rem;"><i class="fa-solid fa-arrow-up-right-from-square"></i> Launch Live</a>` : ''}
              </div>
            </div>
          `;
          
          modal.classList.add('open');
        }
      });
    });
  }
});
