  // =====================
  // MOCK USER DATABASE
  // =====================
  const USERS_KEY = 'authflow_users';
  const TOKEN_KEY = 'authflow_token';
  const USER_KEY = 'authflow_user';

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [
        { name: 'Demo User', email: 'demo@authflow.com', password: 'Demo1234!' }
      ];
    } catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // Mock JWT generator
  function generateToken(user) {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.email,
      name: user.name,
      iat: Date.now(),
      exp: Date.now() + 3600000
    }));
    const signature = btoa(user.email + 'secret_key_never_do_this_in_production');
    return `${header}.${payload}.${signature}`;
  }

  // Check if already logged in on page load
  window.addEventListener('load', () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = localStorage.getItem(USER_KEY);
    if (token && user) {
      loadDashboard(JSON.parse(user));
      showPage('dashboardPage');
    }
  });

  // =====================
  // PAGE NAVIGATION
  // =====================
  function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    clearAlerts();
  }

  function clearAlerts() {
    document.querySelectorAll('.alert').forEach(a => a.classList.remove('show'));
    document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('input').forEach(i => i.classList.remove('error-input'));
  }

  // =====================
  // TOGGLE PASSWORD
  // =====================
  function togglePw(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = 'Hide';
    } else {
      input.type = 'password';
      btn.textContent = 'Show';
    }
  }

  // =====================
  // PASSWORD STRENGTH
  // =====================
  function checkStrength(val) {
    const bar = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');
    const wrap = document.getElementById('pwStrength');

    if (!val) { wrap.classList.remove('show'); return; }
    wrap.classList.add('show');

    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const levels = [
      { w: '25%', color: '#c0392b', text: 'Too weak' },
      { w: '50%', color: '#e67e22', text: 'Weak' },
      { w: '75%', color: '#f1c40f', text: 'Good' },
      { w: '100%', color: '#2d8c5e', text: 'Strong' },
    ];

    const level = levels[score - 1] || levels[0];
    bar.style.width = level.w;
    bar.style.background = level.color;
    label.textContent = level.text;
    label.style.color = level.color;
  }

  // =====================
  // VALIDATION HELPERS
  // =====================
  function showError(inputId, errorId, msg) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(errorId);
    input.classList.add('error-input');
    if (msg) error.textContent = msg;
    error.classList.add('show');
    return false;
  }

  function clearError(inputId, errorId) {
    document.getElementById(inputId).classList.remove('error-input');
    document.getElementById(errorId).classList.remove('show');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // =====================
  // HANDLE LOGIN
  // =====================
  function handleLogin() {
    clearAlerts();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    let valid = true;

    if (!email || !isValidEmail(email)) {
      showError('loginEmail', 'loginEmailError', 'Please enter a valid email address.');
      valid = false;
    }
    if (!password) {
      showError('loginPassword', 'loginPasswordError', 'Password is required.');
      valid = false;
    }
    if (!valid) return;

    // Loading state
    const btn = document.getElementById('loginBtn');
    btn.classList.add('loading');
    btn.innerHTML = '<span class="spinner"></span>Signing in...';

    // Simulate API delay
    setTimeout(() => {
      const users = getUsers();
      const user = users.find(u => u.email === email && u.password === password);

      btn.classList.remove('loading');
      btn.textContent = 'Sign in';

      if (!user) {
        document.getElementById('loginErrorMsg').textContent = 'Invalid email or password. Try demo@authflow.com / Demo1234!';
        document.getElementById('loginError').classList.add('show');
        return;
      }

      // Generate and store token
      const token = generateToken(user);
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      document.getElementById('loginSuccess').classList.add('show');

      setTimeout(() => {
        loadDashboard(user);
        showPage('dashboardPage');
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
      }, 1000);

    }, 1200);
  }

  // =====================
  // HANDLE SIGNUP
  // =====================
  function handleSignup() {
    clearAlerts();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    const terms = document.getElementById('terms').checked;
    let valid = true;

    if (!name || name.length < 2) {
      showError('signupName', 'signupNameError', 'Please enter your full name.');
      valid = false;
    }
    if (!email || !isValidEmail(email)) {
      showError('signupEmail', 'signupEmailError', 'Please enter a valid email address.');
      valid = false;
    }
    if (!password || password.length < 8) {
      showError('signupPassword', 'signupPasswordError', 'Password must be at least 8 characters.');
      valid = false;
    }
    if (password !== confirm) {
      showError('signupConfirm', 'signupConfirmError', 'Passwords do not match.');
      valid = false;
    }
    if (!terms) {
      document.getElementById('signupErrorMsg').textContent = 'Please accept the Terms of Service to continue.';
      document.getElementById('signupError').classList.add('show');
      valid = false;
    }
    if (!valid) return;

    const btn = document.getElementById('signupBtn');
    btn.classList.add('loading');
    btn.innerHTML = '<span class="spinner"></span>Creating account...';

    setTimeout(() => {
      const users = getUsers();
      btn.classList.remove('loading');
      btn.textContent = 'Create account';

      if (users.find(u => u.email === email)) {
        document.getElementById('signupErrorMsg').textContent = 'An account with this email already exists.';
        document.getElementById('signupError').classList.add('show');
        return;
      }

      users.push({ name, email, password });
      saveUsers(users);

      document.getElementById('signupSuccess').classList.add('show');

      setTimeout(() => {
        showPage('loginPage');
        document.getElementById('loginEmail').value = email;
        document.querySelectorAll('#signupPage input').forEach(i => i.value = '');
        document.getElementById('terms').checked = false;
      }, 1500);
    }, 1200);
  }

  // =====================
  // LOAD DASHBOARD
  // =====================
  let sessionStart = Date.now();
  let sessionTimer;

  function loadDashboard(user) {
    const firstName = user.name.split(' ')[0];
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);

    document.getElementById('dashUserName').textContent = user.name;
    document.getElementById('dashUserEmail').textContent = user.email;
    document.getElementById('dashAvatar').textContent = initials;
    document.getElementById('welcomeTitle').textContent = `Good to see you, ${firstName}! 👋`;

    sessionStart = Date.now();
    clearInterval(sessionTimer);
    sessionTimer = setInterval(() => {
      const mins = Math.floor((Date.now() - sessionStart) / 60000);
      const secs = Math.floor(((Date.now() - sessionStart) % 60000) / 1000);
      document.getElementById('sessionTime').textContent = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    }, 1000);
  }

  // =====================
  // HANDLE LOGOUT
  // =====================
  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    clearInterval(sessionTimer);
    showPage('loginPage');
  }

  // Enter key support
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (document.getElementById('loginPage').classList.contains('active')) handleLogin();
    if (document.getElementById('signupPage').classList.contains('active')) handleSignup();
  });
