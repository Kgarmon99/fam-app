const app = {
  currentScreen: 'splash',
  currentOnboardingSlide: 0,
  user: { name: 'Kahlil', family: 'Garmon Family' },

  init() {
    this.populateActivity();
    this.populateGoals();
    this.populateFamilyTree();
    this.populateMembers();
    this.populateNotifications();
    this.updateSimulator();
    this.drawWealthChart();
    this.drawCashflowChart();
  },

  navigate(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screen + '-screen') || document.getElementById('main-app');
    if (target) target.classList.add('active');

    if (['dashboard','family','wealth','goals','learn','profile','notifications'].includes(screen)) {
      document.getElementById('main-app').classList.add('active');
      this.showView(screen);
    }

    this.currentScreen = screen;
    window.scrollTo(0, 0);
  },

  showView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById('view-' + viewName);
    if (view) view.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const nav = document.querySelector('.nav-item[data-view="' + viewName + '"]');
    if (nav) nav.classList.add('active');
  },

  nextOnboarding() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    slides[this.currentOnboardingSlide].classList.remove('active');
    dots[this.currentOnboardingSlide].classList.remove('active');
    this.currentOnboardingSlide++;
    if (this.currentOnboardingSlide >= slides.length) {
      this.navigate('signup');
      return;
    }
    slides[this.currentOnboardingSlide].classList.add('active');
    dots[this.currentOnboardingSlide].classList.add('active');
  },

  login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    if (!email || !password) {
      this.showToast('Please fill in all fields');
      return;
    }
    this.showToast('Welcome back, ' + this.user.name + '!');
    setTimeout(() => this.navigate('dashboard'), 800);
  },

  signup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const family = document.getElementById('signup-family').value;
    if (!name || !email || !password || !family) {
      this.showToast('Please fill in all fields');
      return;
    }
    this.user.name = name;
    this.user.family = family;
    document.getElementById('user-greeting').textContent = name;
    document.getElementById('profile-name').textContent = name;
    this.showToast('Account created! Welcome to FAM');
    setTimeout(() => this.navigate('dashboard'), 800);
  },

  populateActivity() {
    const activities = [
      { icon: '🎯', title: 'Vacation Fund goal reached 75%', desc: 'Family Goals', time: '2h ago', bg: 'rgba(212,168,83,0.15)', color: '#d4a853' },
      { icon: '💰', title: 'Dad added $5,000 to investments', desc: 'Wealth Hub', time: '5h ago', bg: 'rgba(52,211,153,0.15)', color: '#34d399' },
      { icon: '📚', title: 'Sarah completed "Budgeting Basics"', desc: 'Wealth Academy', time: '1d ago', bg: 'rgba(96,165,250,0.15)', color: '#60a5fa' },
      { icon: '👋', title: 'Uncle Mike joined the family', desc: 'New Member', time: '2d ago', bg: 'rgba(167,139,250,0.15)', color: '#a78bfa' },
    ];
    const list = document.getElementById('activity-list');
    if (!list) return;
    list.innerHTML = activities.map(a => `
      <div class="activity-item">
        <div class="activity-icon" style="background:${a.bg};color:${a.color}">${a.icon}</div>
        <div class="activity-info">
          <span class="activity-title">${a.title}</span>
          <span class="activity-desc">${a.desc}</span>
        </div>
        <span class="activity-time">${a.time}</span>
      </div>
    `).join('');
  },

  populateGoals() {
    const goals = [
      { name: 'Family Vacation Fund', current: 7500, target: 10000 },
      { name: 'Emergency Fund', current: 15000, target: 20000 },
      { name: "Kids' College Fund", current: 45000, target: 100000 },
    ];
    const list = document.getElementById('goals-preview') || document.getElementById('goals-list');
    if (!list) return;
    list.innerHTML = goals.map(g => {
      const pct = Math.round((g.current / g.target) * 100);
      return `
        <div class="goal-card">
          <div class="goal-header">
            <span class="goal-name">${g.name}</span>
            <span class="goal-amount">$${g.current.toLocaleString()} / $${g.target.toLocaleString()}</span>
          </div>
          <div class="goal-progress-bg">
            <div class="goal-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="goal-meta">
            <span>${pct}% complete</span>
            <span>$${(g.target - g.current).toLocaleString()} to go</span>
          </div>
        </div>
      `;
    }).join('');
  },

  populateFamilyTree() {
    const tree = document.getElementById('family-tree');
    if (!tree) return;
    tree.innerHTML = `
      <div class="tree-root">
        <div class="tree-avatar">👑</div>
        <div class="tree-name">${this.user.name}</div>
        <div class="tree-role">Family Admin</div>
      </div>
      <div class="tree-connector"></div>
      <div class="tree-branches">
        <div class="tree-branch">
          <div class="tree-avatar">👨</div>
          <div class="tree-name">Dad</div>
        </div>
        <div class="tree-branch">
          <div class="tree-avatar">👩</div>
          <div class="tree-name">Mom</div>
        </div>
        <div class="tree-branch">
          <div class="tree-avatar">👧</div>
          <div class="tree-name">Sarah</div>
        </div>
        <div class="tree-branch">
          <div class="tree-avatar">👦</div>
          <div class="tree-name">James</div>
        </div>
        <div class="tree-branch">
          <div class="tree-avatar">👨</div>
          <div class="tree-name">Uncle Mike</div>
        </div>
      </div>
    `;
  },

  populateMembers() {
    const members = [
      { name: 'You', role: 'Admin', avatar: '👑', status: 'online' },
      { name: 'Dad', role: 'Contributor', avatar: '👨', status: 'online' },
      { name: 'Mom', role: 'Contributor', avatar: '👩', status: 'away' },
      { name: 'Sarah', role: 'Learner', avatar: '👧', status: 'offline' },
      { name: 'James', role: 'Learner', avatar: '👦', status: 'offline' },
      { name: 'Uncle Mike', role: 'Viewer', avatar: '👨', status: 'online' },
    ];
    const list = document.getElementById('member-list');
    if (!list) return;
    list.innerHTML = members.map(m => `
      <div class="member-item">
        <div class="member-avatar">${m.avatar}</div>
        <div class="member-info">
          <div class="member-name">${m.name}</div>
          <div class="member-role">${m.role}</div>
        </div>
        <div class="member-status ${m.status}"></div>
      </div>
    `).join('');
  },

  populateNotifications() {
    const notifs = [
      { icon: '🎯', title: 'Vacation Fund reached 75%', body: 'Great progress on your family goal!', time: '2h ago', unread: true },
      { icon: '💰', title: 'New investment: +$5,000', body: 'Dad added to the investment portfolio', time: '5h ago', unread: true },
      { icon: '👋', title: 'Uncle Mike joined', body: 'New family member connected', time: '2d ago', unread: true },
      { icon: '📚', title: 'New lesson available', body: 'Compound Interest — Beginner level', time: '3d ago', unread: false },
    ];
    const list = document.getElementById('notification-list');
    if (!list) return;
    list.innerHTML = notifs.map(n => `
      <div class="notification-item ${n.unread ? 'unread' : ''}">
        <div class="notif-icon">${n.icon}</div>
        <div class="notif-content">
          <span class="notif-title">${n.title}</span>
          <span class="notif-body">${n.body}</span>
        </div>
        <span class="notif-time">${n.time}</span>
      </div>
    `).join('');
  },

  showModal(type) {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal-' + type);
    if (overlay) overlay.classList.add('show');
    if (modal) modal.classList.add('show');
  },

  hideModal() {
    document.getElementById('modal-overlay').classList.remove('show');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('show'));
  },

  sendInvite() {
    const input = document.getElementById('invite-input').value;
    if (!input) {
      this.showToast('Please enter an email or phone');
      return;
    }
    this.showToast('Invite sent to ' + input);
    this.hideModal();
  },

  createGoal() {
    const name = document.getElementById('goal-name').value;
    const amount = document.getElementById('goal-amount').value;
    if (!name || !amount) {
      this.showToast('Please fill in all fields');
      return;
    }
    this.showToast('Goal "' + name + '" created!');
    this.hideModal();
  },

  sendMessage() {
    const input = document.getElementById('chat-input-field');
    const text = input.value.trim();
    if (!text) return;
    const container = document.getElementById('chat-messages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    container.innerHTML += `
      <div class="chat-msg me">
        <div class="chat-bubble"><p>${text}</p><span class="chat-time">${time}</span></div>
      </div>
    `;
    container.scrollTop = container.scrollHeight;
    input.value = '';
  },

  handleChatKey(e) {
    if (e.key === 'Enter') this.sendMessage();
  },

  startLesson() {
    this.showToast('Starting lesson: The Power of Compound Interest');
  },

  showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  },

  updateSimulator() {
    const contribution = +document.getElementById('sim-contribution').value;
    const rate = +document.getElementById('sim-return').value / 100;
    const years = +document.getElementById('sim-years').value;

    document.getElementById('sim-contribution-val').textContent = '$' + contribution.toLocaleString();
    document.getElementById('sim-return-val').textContent = (rate * 100).toFixed(0) + '%';
    document.getElementById('sim-years-val').textContent = years + ' years';

    const monthly = contribution;
    const n = 12;
    const r = rate / n;
    const totalMonths = years * n;
    const futureValue = monthly * ((Math.pow(1 + r, totalMonths) - 1) / r);

    document.getElementById('sim-result').textContent = '$' + Math.round(futureValue).toLocaleString();
  },

  drawWealthChart() {
    const canvas = document.getElementById('wealthChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const data = [620000, 680000, 710000, 750000, 780000, 820000, 847293];
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    ctx.clearRect(0, 0, w, h);

    // Area fill
    ctx.beginPath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(212,168,83,0.22)');
    grad.addColorStop(1, 'rgba(212,168,83,0)');
    ctx.fillStyle = grad;
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * (w - 24) + 12;
      const y = h - 14 - ((val - min) / range) * (h - 28);
      if (i === 0) { ctx.moveTo(x, y); ctx.lineTo(x, h - 14); }
      else { ctx.lineTo(x, y); }
    });
    ctx.lineTo(w - 12, h - 14);
    ctx.lineTo(12, h - 14);
    ctx.closePath();
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.strokeStyle = '#d4a853';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * (w - 24) + 12;
      const y = h - 14 - ((val - min) / range) * (h - 28);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Dots
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * (w - 24) + 12;
      const y = h - 14 - ((val - min) / range) * (h - 28);
      ctx.beginPath();
      ctx.fillStyle = '#d4a853';
      ctx.arc(x, y, i === data.length - 1 ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
      if (i === data.length - 1) {
        ctx.beginPath();
        ctx.fillStyle = 'rgba(212,168,83,0.3)';
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  },

  drawCashflowChart() {
    const canvas = document.getElementById('cashflowChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const income = [12000, 12500, 12300, 13000, 12800, 13500];
    const expenses = [8500, 8200, 8800, 8600, 8400, 8700];
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const max = 15000;

    ctx.clearRect(0, 0, w, h);
    const pad = 30;
    const chartW = w - pad * 2;
    const chartH = h - pad * 2;
    const barGap = 6;
    const groupW = chartW / income.length;
    const barW = (groupW - barGap) / 2;

    income.forEach((val, i) => {
      const x = pad + i * groupW + barGap / 2;
      const ih = (val / max) * chartH;
      const eh = (expenses[i] / max) * chartH;

      // Income bar
      ctx.fillStyle = '#34d399';
      this.roundRect(ctx, x, pad + chartH - ih, barW, ih, 4);
      ctx.fill();

      // Expense bar
      ctx.fillStyle = '#f87171';
      this.roundRect(ctx, x + barW + 2, pad + chartH - eh, barW, eh, 4);
      ctx.fill();

      // Label
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW, pad + chartH + 16);
    });

    // Legend
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(w - 130, 14, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('Income', w - 120, 18);

    ctx.fillStyle = '#f87171';
    ctx.beginPath(); ctx.arc(w - 60, 14, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('Expenses', w - 50, 18);
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
