const STORAGE_KEY = 'fam-garmon-v1';

const ASSET_TYPES = [
  { id: 'real_estate', label: 'Real Estate', icon: '🏠' },
  { id: 'investments', label: 'Investments', icon: '📈' },
  { id: 'cash', label: 'Cash & Savings', icon: '💵' },
  { id: 'vehicles', label: 'Vehicles & Assets', icon: '🚗' },
  { id: 'business', label: 'Business', icon: '💼' },
  { id: 'other', label: 'Other', icon: '📦' },
];

const ROLES = ['Admin', 'Contributor', 'Learner', 'Viewer'];

const LESSONS = [
  {
    id: 'compound',
    title: 'The Power of Compound Interest',
    level: 'Beginner',
    minutes: 5,
    path: 'Investing 101',
    body: [
      'Compound interest is interest earned on both your original money and the interest you’ve already earned. It’s how small, steady contributions become generational wealth.',
      'Example: Invest $500/month at 8% for 30 years. You put in $180,000 — but it can grow to roughly $745,000. Time does most of the work.',
      'Family tip: Automate contributions into a shared goal. Consistency beats timing the market. Celebrate milestones together so the habit sticks across generations.',
    ],
  },
  {
    id: 'emergency',
    title: 'Building an Emergency Fund',
    level: 'Beginner',
    minutes: 4,
    path: 'Homeownership',
    body: [
      'An emergency fund is cash set aside for surprises — job loss, medical bills, car repairs — so you don’t raid investments or go into high-interest debt.',
      'Aim for 3–6 months of essential expenses in a high-yield savings account. Start with a $1,000 mini-fund if you’re just beginning.',
      'Family tip: Track the fund as a shared goal in FAM. Each member can contribute what they can. Progress becomes visible and motivating.',
    ],
  },
  {
    id: 'budgeting',
    title: 'Budgeting as a Family',
    level: 'Beginner',
    minutes: 6,
    path: 'Homeownership',
    body: [
      'A family budget isn’t about restriction — it’s about agreeing where money should go so goals get funded first.',
      'Try: Needs (50%), Wants (30%), Goals/giving/debt (20%). Adjust the split to fit your household, then review monthly together.',
      'Family tip: Assign one “money meeting” night a month. Update assets and goals in FAM, then decide one action for the next 30 days.',
    ],
  },
  {
    id: 'estate',
    title: 'Why Wills & Beneficiaries Matter',
    level: 'Intermediate',
    minutes: 5,
    path: 'Trusts & Estates',
    body: [
      'Generational wealth fails without a transfer plan. A will, named beneficiaries, and clear ownership decide who gets what — and how hard it is.',
      'Start simple: confirm beneficiaries on retirement accounts and life insurance. Then draft a basic will. Update after marriage, kids, or major assets.',
      'Family tip: Talk openly about wishes. Document digital accounts, property titles, and who holds keys to what. Clarity today prevents conflict later.',
    ],
  },
];

const Store = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },

  blank(name, familyName) {
    const now = Date.now();
    const you = {
      id: uid(),
      name: name || 'You',
      role: 'Admin',
      avatar: '👑',
      relation: 'Self',
      createdAt: now,
    };
    return {
      version: 1,
      familyName: familyName || 'Our Family',
      currentMemberId: you.id,
      members: [you],
      assets: [],
      goals: [],
      activity: [
        {
          id: uid(),
          icon: '✨',
          title: `${you.name} started the family hub`,
          desc: familyName || 'Our Family',
          time: now,
        },
      ],
      chat: [],
      completedLessons: [],
      netWorthHistory: [{ t: now, v: 0 }],
      createdAt: now,
      updatedAt: now,
    };
  },
};

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function money(n) {
  const v = Math.round(Number(n) || 0);
  return '$' + v.toLocaleString();
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 604800) return Math.floor(s / 86400) + 'd ago';
  return new Date(ts).toLocaleDateString();
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const app = {
  state: null,
  currentScreen: 'splash',
  currentOnboardingSlide: 0,
  editingAssetId: null,
  activeLessonId: null,

  init() {
    this.state = Store.load();
    if (this.state) {
      this.navigate('dashboard');
      this.renderAll();
    } else {
      this.navigate('splash');
    }
  },

  persist(activity) {
    if (!this.state) return;
    this.state.updatedAt = Date.now();
    if (activity) {
      this.state.activity.unshift({
        id: uid(),
        time: Date.now(),
        ...activity,
      });
      this.state.activity = this.state.activity.slice(0, 40);
    }
    this.recordNetWorth();
    Store.save(this.state);
  },

  recordNetWorth() {
    const v = this.netWorth();
    const hist = this.state.netWorthHistory || [];
    const last = hist[hist.length - 1];
    if (!last || Math.abs(last.v - v) > 0.5 || Date.now() - last.t > 86400000) {
      hist.push({ t: Date.now(), v });
      this.state.netWorthHistory = hist.slice(-24);
    } else {
      last.v = v;
      last.t = Date.now();
    }
  },

  netWorth() {
    return (this.state?.assets || []).reduce((s, a) => s + (Number(a.value) || 0), 0);
  },

  currentMember() {
    return this.state?.members.find((m) => m.id === this.state.currentMemberId) || this.state?.members[0];
  },

  navigate(screen) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(screen + '-screen') || document.getElementById('main-app');
    if (target) target.classList.add('active');

    if (['dashboard', 'family', 'wealth', 'goals', 'learn', 'profile', 'notifications', 'lesson'].includes(screen)) {
      document.getElementById('main-app').classList.add('active');
      if (screen === 'lesson') {
        this.showView('learn');
        document.getElementById('lesson-panel')?.classList.add('open');
      } else {
        document.getElementById('lesson-panel')?.classList.remove('open');
        this.showView(screen === 'notifications' ? 'notifications' : screen);
      }
      this.renderAll();
    }

    this.currentScreen = screen;
    window.scrollTo(0, 0);
  },

  showView(viewName) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const view = document.getElementById('view-' + viewName);
    if (view) view.classList.add('active');

    document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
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

  signup() {
    const name = document.getElementById('signup-name').value.trim();
    const family = document.getElementById('signup-family').value.trim();
    if (!name || !family) {
      this.showToast('Add your name and family name');
      return;
    }
    this.state = Store.blank(name, family);
    Store.save(this.state);
    this.showToast('Welcome to ' + family);
    setTimeout(() => this.navigate('dashboard'), 500);
  },

  continueAsGuest() {
    this.state = Store.blank('Kahlil', 'Garmon Family');
    Store.save(this.state);
    this.navigate('dashboard');
  },

  login() {
    // Local app: if data exists, open it; otherwise send to setup
    const existing = Store.load();
    if (existing) {
      this.state = existing;
      this.navigate('dashboard');
      return;
    }
    this.showToast('No family data yet — create one');
    this.navigate('signup');
  },

  signOut() {
    this.navigate('splash');
  },

  resetAll() {
    if (!confirm('Erase all family data on this device? This cannot be undone.')) return;
    Store.clear();
    this.state = null;
    this.showToast('Family data cleared');
    this.navigate('splash');
  },

  /* ---------- RENDER ---------- */

  renderAll() {
    if (!this.state) return;
    this.renderHeader();
    this.renderDashboard();
    this.renderFamily();
    this.renderWealth();
    this.renderGoals();
    this.renderLearn();
    this.renderProfile();
    this.renderNotifications();
    this.renderChat();
  },

  renderHeader() {
    const me = this.currentMember();
    const greet = document.getElementById('user-greeting');
    const label = document.querySelector('.greeting-label');
    if (greet) greet.textContent = me?.name || 'Family';
    if (label) label.textContent = greeting() + ',';
    const avatar = document.querySelector('.family-avatar span');
    if (avatar) avatar.textContent = me?.avatar || '👑';
    const badge = document.getElementById('notif-badge');
    if (badge) {
      const n = (this.state.activity || []).filter((a) => Date.now() - a.time < 86400000 * 2).length;
      badge.textContent = n || '';
      badge.style.display = n ? 'flex' : 'none';
    }
  },

  renderDashboard() {
    const nw = this.netWorth();
    const el = document.getElementById('net-worth');
    if (el) el.textContent = money(nw);

    const hist = this.state.netWorthHistory || [];
    const trend = document.getElementById('wealth-trend');
    if (trend) {
      if (hist.length >= 2) {
        const first = hist[0].v;
        const pct = first ? ((nw - first) / Math.abs(first)) * 100 : 0;
        trend.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';
        trend.className = 'wealth-trend ' + (pct >= 0 ? 'up' : 'down');
      } else {
        trend.textContent = 'Getting started';
        trend.className = 'wealth-trend';
      }
    }

    const list = document.getElementById('activity-list');
    if (list) {
      const items = (this.state.activity || []).slice(0, 5);
      list.innerHTML = items.length
        ? items
            .map(
              (a) => `
        <div class="activity-item">
          <div class="activity-icon">${a.icon || '•'}</div>
          <div class="activity-info">
            <span class="activity-title">${escapeHtml(a.title)}</span>
            <span class="activity-desc">${escapeHtml(a.desc || '')}</span>
          </div>
          <span class="activity-time">${timeAgo(a.time)}</span>
        </div>`
            )
            .join('')
        : `<div class="empty-state"><p>No activity yet. Add an asset or create a goal to get started.</p></div>`;
    }

    this.populateGoalsPreview();
    this.drawWealthChart();
  },

  populateGoalsPreview() {
    const goals = (this.state.goals || []).slice(0, 3);
    const list = document.getElementById('goals-preview');
    if (!list) return;
    if (!goals.length) {
      list.innerHTML = `<div class="empty-state compact"><p>No goals yet. Create your first family goal.</p></div>`;
      return;
    }
    list.innerHTML = goals.map((g) => goalCardHtml(g)).join('');
  },

  renderFamily() {
    const tree = document.getElementById('family-tree');
    const members = this.state.members || [];
    if (tree) {
      const admin = members.find((m) => m.role === 'Admin') || members[0];
      const others = members.filter((m) => m.id !== admin?.id);
      tree.innerHTML = `
        <div class="tree-root">
          <div class="tree-avatar">${admin?.avatar || '👑'}</div>
          <div class="tree-name">${escapeHtml(admin?.name || 'You')}</div>
          <div class="tree-role">${escapeHtml(admin?.role || 'Admin')}</div>
        </div>
        ${
          others.length
            ? `<div class="tree-connector"></div>
        <div class="tree-branches">
          ${others
            .map(
              (m) => `
            <div class="tree-branch" onclick="app.switchMember('${m.id}')" title="Act as ${escapeHtml(m.name)}">
              <div class="tree-avatar">${m.avatar}</div>
              <div class="tree-name">${escapeHtml(m.name)}</div>
            </div>`
            )
            .join('')}
        </div>`
            : `<p class="empty-hint">Invite family to grow the tree.</p>`
        }`;
    }

    const list = document.getElementById('member-list');
    if (list) {
      list.innerHTML = members
        .map((m) => {
          const active = m.id === this.state.currentMemberId;
          return `
        <div class="member-item ${active ? 'active' : ''}" onclick="app.switchMember('${m.id}')">
          <div class="member-avatar">${m.avatar}</div>
          <div class="member-info">
            <div class="member-name">${escapeHtml(m.name)}${active ? ' · you' : ''}</div>
            <div class="member-role">${escapeHtml(m.role)} · ${escapeHtml(m.relation || '')}</div>
          </div>
          <button class="icon-tiny" onclick="event.stopPropagation();app.removeMember('${m.id}')" title="Remove">✕</button>
        </div>`;
        })
        .join('');
    }

    const famLabel = document.getElementById('family-name-label');
    if (famLabel) famLabel.textContent = this.state.familyName;
  },

  renderWealth() {
    const breakdown = document.getElementById('wealth-breakdown');
    if (breakdown) {
      const byType = {};
      ASSET_TYPES.forEach((t) => (byType[t.id] = 0));
      (this.state.assets || []).forEach((a) => {
        byType[a.type] = (byType[a.type] || 0) + (Number(a.value) || 0);
      });
      const total = this.netWorth() || 1;
      breakdown.innerHTML = ASSET_TYPES.filter((t) => byType[t.id] > 0 || ['real_estate', 'investments', 'cash', 'vehicles'].includes(t.id))
        .map((t) => {
          const val = byType[t.id] || 0;
          const pct = ((val / total) * 100).toFixed(0);
          return `
          <div class="breakdown-card">
            <div class="breakdown-icon">${t.icon}</div>
            <div class="breakdown-info">
              <span class="breakdown-label">${t.label}</span>
              <span class="breakdown-amount">${money(val)}</span>
              <span class="breakdown-change">${val ? pct + '% of net worth' : 'Add assets'}</span>
            </div>
          </div>`;
        })
        .join('');
    }

    const assetList = document.getElementById('asset-list');
    if (assetList) {
      const assets = this.state.assets || [];
      assetList.innerHTML = assets.length
        ? assets
            .map((a) => {
              const type = ASSET_TYPES.find((t) => t.id === a.type) || ASSET_TYPES[5];
              return `
            <div class="asset-row">
              <div class="asset-row-icon">${type.icon}</div>
              <div class="asset-row-info">
                <span class="asset-row-title">${escapeHtml(a.name)}</span>
                <span class="asset-row-meta">${type.label}${a.owner ? ' · ' + escapeHtml(a.owner) : ''}</span>
              </div>
              <div class="asset-row-right">
                <span class="asset-row-value">${money(a.value)}</span>
                <div class="row-actions">
                  <button onclick="app.editAsset('${a.id}')">Edit</button>
                  <button class="danger" onclick="app.deleteAsset('${a.id}')">Delete</button>
                </div>
              </div>
            </div>`;
            })
            .join('')
        : `<div class="empty-state"><p>No assets yet. Add homes, accounts, cash, and more to see real net worth.</p></div>`;
    }

    this.updateSimulator();
  },

  renderGoals() {
    const list = document.getElementById('goals-list');
    if (!list) return;
    const goals = this.state.goals || [];
    list.innerHTML = goals.length
      ? goals
          .map(
            (g) => `
        ${goalCardHtml(g, true)}
        <div class="goal-actions">
          <button class="btn-ghost slim" onclick="app.openContribute('${g.id}')">+ Contribute</button>
          <button class="btn-ghost slim danger-text" onclick="app.deleteGoal('${g.id}')">Delete</button>
        </div>`
          )
          .join('')
      : `<div class="empty-state"><p>Set shared goals — vacation, emergency fund, college, home down payment.</p></div>`;
  },

  renderLearn() {
    const paths = document.getElementById('paths-grid');
    const recent = document.getElementById('lessons-list');
    const featured = document.getElementById('featured-lesson');
    const done = new Set(this.state.completedLessons || []);

    if (featured) {
      const lesson = LESSONS.find((l) => !done.has(l.id)) || LESSONS[0];
      featured.dataset.id = lesson.id;
      featured.querySelector('h3').textContent = lesson.title;
      featured.querySelector('.lesson-meta').innerHTML = `<span>⏱ ${lesson.minutes} min</span><span>📊 ${lesson.level}</span>`;
    }

    if (paths) {
      const groups = {};
      LESSONS.forEach((l) => {
        groups[l.path] = groups[l.path] || { total: 0, done: 0 };
        groups[l.path].total++;
        if (done.has(l.id)) groups[l.path].done++;
      });
      const icons = {
        'Investing 101': '📈',
        Homeownership: '🏠',
        'Trusts & Estates': '🏦',
        'Business Ownership': '💼',
      };
      paths.innerHTML = Object.entries(groups)
        .map(
          ([name, g]) => `
        <div class="path-card" onclick="app.openPath('${escapeHtml(name)}')">
          <span class="path-icon">${icons[name] || '📚'}</span>
          <span class="path-title">${escapeHtml(name)}</span>
          <span class="path-progress">${g.done}/${g.total} lessons</span>
        </div>`
        )
        .join('');
    }

    if (recent) {
      const completed = LESSONS.filter((l) => done.has(l.id));
      recent.innerHTML = completed.length
        ? completed
            .map(
              (l) => `
          <div class="lesson-row" onclick="app.openLesson('${l.id}')">
            <span class="lesson-row-icon">✅</span>
            <div class="lesson-row-info">
              <span class="lesson-row-title">${escapeHtml(l.title)}</span>
              <span class="lesson-row-date">Completed</span>
            </div>
          </div>`
            )
            .join('')
        : `<div class="empty-state compact"><p>Complete a lesson to track your progress here.</p></div>`;
    }
  },

  renderProfile() {
    const me = this.currentMember();
    const name = document.getElementById('profile-name');
    const role = document.querySelector('.profile-role');
    const av = document.querySelector('.profile-avatar');
    if (name) name.textContent = me?.name || '';
    if (role) role.textContent = (me?.role || '') + ' · ' + (this.state.familyName || '');
    if (av) av.textContent = me?.avatar || '👑';

    const lessons = document.getElementById('pstat-lessons');
    const contrib = document.getElementById('pstat-contrib');
    const fam = document.getElementById('pstat-family');
    if (lessons) lessons.textContent = String((this.state.completedLessons || []).length);
    if (fam) fam.textContent = String((this.state.members || []).length);
    if (contrib) {
      const total = (this.state.goals || []).reduce((s, g) => s + (Number(g.current) || 0), 0);
      contrib.textContent = total >= 1000 ? '$' + Math.round(total / 1000) + 'K' : money(total);
    }

    const switcher = document.getElementById('member-switcher');
    if (switcher) {
      switcher.innerHTML = (this.state.members || [])
        .map(
          (m) =>
            `<option value="${m.id}" ${m.id === this.state.currentMemberId ? 'selected' : ''}>${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`
        )
        .join('');
    }
  },

  renderNotifications() {
    const list = document.getElementById('notification-list');
    if (!list) return;
    const items = this.state.activity || [];
    list.innerHTML = items.length
      ? items
          .map(
            (n) => `
        <div class="notification-item ${Date.now() - n.time < 172800000 ? 'unread' : ''}">
          <div class="notif-icon">${n.icon || '•'}</div>
          <div class="notif-content">
            <span class="notif-title">${escapeHtml(n.title)}</span>
            <span class="notif-body">${escapeHtml(n.desc || '')}</span>
          </div>
          <span class="notif-time">${timeAgo(n.time)}</span>
        </div>`
          )
          .join('')
      : `<div class="empty-state"><p>You're all caught up.</p></div>`;
  },

  renderChat() {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const msgs = this.state.chat || [];
    const me = this.currentMember();
    container.innerHTML = msgs.length
      ? msgs
          .map((m) => {
            const mine = m.memberId === me?.id;
            return `
        <div class="chat-msg ${mine ? 'me' : ''}">
          ${mine ? '' : `<span class="chat-avatar">${m.avatar || '👤'}</span>`}
          <div class="chat-bubble">
            ${mine ? '' : `<span class="chat-name">${escapeHtml(m.name)}</span>`}
            <p>${escapeHtml(m.text)}</p>
            <span class="chat-time">${timeAgo(m.time)}</span>
          </div>
        </div>`;
          })
          .join('')
      : `<div class="empty-state compact"><p>Start the family conversation.</p></div>`;
    container.scrollTop = container.scrollHeight;
  },

  /* ---------- ACTIONS ---------- */

  switchMember(id) {
    if (!this.state.members.find((m) => m.id === id)) return;
    this.state.currentMemberId = id;
    this.persist();
    this.renderAll();
    this.showToast('Now acting as ' + this.currentMember().name);
  },

  onMemberSwitch(sel) {
    this.switchMember(sel.value);
  },

  showModal(type) {
    if (type === 'add-asset' && !this.editingAssetId) {
      document.getElementById('asset-modal-title').textContent = 'Add Asset';
      document.getElementById('asset-name').value = '';
      document.getElementById('asset-value').value = '';
      document.getElementById('asset-owner').value = '';
      document.getElementById('asset-type').value = 'cash';
    }
    if (type === 'add-goal') {
      document.getElementById('goal-name').value = '';
      document.getElementById('goal-amount').value = '';
      document.getElementById('goal-date').value = '';
      document.getElementById('goal-current').value = '0';
    }
    if (type === 'invite') {
      document.getElementById('invite-name').value = '';
      document.getElementById('invite-relation').value = 'Parent';
      document.getElementById('invite-role').value = 'Contributor';
    }
    if (type === 'contribute') {
      document.getElementById('contribute-amount').value = '';
    }
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal-' + type);
    if (overlay) overlay.classList.add('show');
    if (modal) modal.classList.add('show');
  },

  hideModal() {
    document.getElementById('modal-overlay')?.classList.remove('show');
    document.querySelectorAll('.modal').forEach((m) => m.classList.remove('show'));
    this.editingAssetId = null;
  },

  sendInvite() {
    const name = document.getElementById('invite-name').value.trim();
    const relation = document.getElementById('invite-relation').value;
    const role = document.getElementById('invite-role').value;
    if (!name) {
      this.showToast('Enter their name');
      return;
    }
    const avatars = ['👨', '👩', '👧', '👦', '🧓', '🧔', '👩‍🦱', '👨‍🦳'];
    const member = {
      id: uid(),
      name,
      role,
      relation,
      avatar: avatars[this.state.members.length % avatars.length],
      createdAt: Date.now(),
    };
    this.state.members.push(member);
    this.persist({
      icon: '👋',
      title: `${name} joined the family`,
      desc: relation + ' · ' + role,
    });
    this.hideModal();
    this.renderAll();
    this.showToast(name + ' added');

    const link = location.href.split('#')[0];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
  },

  removeMember(id) {
    if (this.state.members.length <= 1) {
      this.showToast("Can't remove the last member");
      return;
    }
    const m = this.state.members.find((x) => x.id === id);
    if (!confirm(`Remove ${m?.name}?`)) return;
    this.state.members = this.state.members.filter((x) => x.id !== id);
    if (this.state.currentMemberId === id) this.state.currentMemberId = this.state.members[0].id;
    this.persist({ icon: '👋', title: `${m.name} was removed`, desc: 'Family' });
    this.renderAll();
  },

  createGoal() {
    const name = document.getElementById('goal-name').value.trim();
    const target = Number(document.getElementById('goal-amount').value);
    const current = Number(document.getElementById('goal-current').value) || 0;
    const date = document.getElementById('goal-date').value;
    if (!name || !target) {
      this.showToast('Name and target amount required');
      return;
    }
    this.state.goals.push({
      id: uid(),
      name,
      target,
      current,
      date: date || null,
      createdAt: Date.now(),
    });
    this.persist({
      icon: '🎯',
      title: `Goal created: ${name}`,
      desc: money(target) + ' target',
    });
    this.hideModal();
    this.renderAll();
    this.showToast('Goal created');
  },

  openContribute(goalId) {
    document.getElementById('contribute-goal-id').value = goalId;
    const g = this.state.goals.find((x) => x.id === goalId);
    document.getElementById('contribute-label').textContent = g ? g.name : 'Goal';
    this.showModal('contribute');
  },

  contributeGoal() {
    const id = document.getElementById('contribute-goal-id').value;
    const amount = Number(document.getElementById('contribute-amount').value);
    if (!amount || amount <= 0) {
      this.showToast('Enter an amount');
      return;
    }
    const g = this.state.goals.find((x) => x.id === id);
    if (!g) return;
    g.current = (Number(g.current) || 0) + amount;
    const me = this.currentMember();
    this.persist({
      icon: '💰',
      title: `${me.name} added ${money(amount)} to ${g.name}`,
      desc: 'Family Goals',
    });
    this.hideModal();
    this.renderAll();
    this.showToast('Contribution saved');
  },

  deleteGoal(id) {
    const g = this.state.goals.find((x) => x.id === id);
    if (!confirm(`Delete goal "${g?.name}"?`)) return;
    this.state.goals = this.state.goals.filter((x) => x.id !== id);
    this.persist({ icon: '🗑️', title: `Goal removed: ${g.name}`, desc: 'Family Goals' });
    this.renderAll();
  },

  saveAsset() {
    const name = document.getElementById('asset-name').value.trim();
    const value = Number(document.getElementById('asset-value').value);
    const type = document.getElementById('asset-type').value;
    const owner = document.getElementById('asset-owner').value.trim();
    if (!name || !value) {
      this.showToast('Name and value required');
      return;
    }
    const me = this.currentMember();
    if (this.editingAssetId) {
      const a = this.state.assets.find((x) => x.id === this.editingAssetId);
      if (a) {
        a.name = name;
        a.value = value;
        a.type = type;
        a.owner = owner;
      }
      this.persist({
        icon: '✏️',
        title: `${me.name} updated ${name}`,
        desc: money(value),
      });
      this.editingAssetId = null;
    } else {
      this.state.assets.push({
        id: uid(),
        name,
        value,
        type,
        owner: owner || me.name,
        createdAt: Date.now(),
      });
      this.persist({
        icon: '💰',
        title: `${me.name} added asset: ${name}`,
        desc: money(value),
      });
    }
    this.hideModal();
    this.renderAll();
    this.showToast('Asset saved');
  },

  editAsset(id) {
    const a = this.state.assets.find((x) => x.id === id);
    if (!a) return;
    this.editingAssetId = id;
    document.getElementById('asset-modal-title').textContent = 'Edit Asset';
    document.getElementById('asset-name').value = a.name;
    document.getElementById('asset-value').value = a.value;
    document.getElementById('asset-type').value = a.type;
    document.getElementById('asset-owner').value = a.owner || '';
    this.showModal('add-asset');
  },

  deleteAsset(id) {
    const a = this.state.assets.find((x) => x.id === id);
    if (!confirm(`Delete "${a?.name}"?`)) return;
    this.state.assets = this.state.assets.filter((x) => x.id !== id);
    this.persist({ icon: '🗑️', title: `Removed asset: ${a.name}`, desc: money(a.value) });
    this.renderAll();
  },

  sendMessage() {
    const input = document.getElementById('chat-input-field');
    const text = input.value.trim();
    if (!text) return;
    const me = this.currentMember();
    this.state.chat = this.state.chat || [];
    this.state.chat.push({
      id: uid(),
      memberId: me.id,
      name: me.name,
      avatar: me.avatar,
      text,
      time: Date.now(),
    });
    this.persist();
    input.value = '';
    this.renderChat();
  },

  handleChatKey(e) {
    if (e.key === 'Enter') this.sendMessage();
  },

  openLesson(id) {
    const lesson = LESSONS.find((l) => l.id === id) || LESSONS[0];
    this.activeLessonId = lesson.id;
    const panel = document.getElementById('lesson-panel');
    document.getElementById('lesson-title').textContent = lesson.title;
    document.getElementById('lesson-meta-line').textContent = `${lesson.minutes} min · ${lesson.level} · ${lesson.path}`;
    document.getElementById('lesson-body').innerHTML = lesson.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    const done = (this.state.completedLessons || []).includes(lesson.id);
    const btn = document.getElementById('lesson-complete-btn');
    btn.textContent = done ? 'Completed ✓' : 'Mark Complete';
    btn.disabled = done;
    panel.classList.add('open');
    this.navigate('learn');
    panel.classList.add('open');
  },

  startLesson() {
    const featured = document.getElementById('featured-lesson');
    this.openLesson(featured?.dataset.id || 'compound');
  },

  closeLesson() {
    document.getElementById('lesson-panel')?.classList.remove('open');
  },

  completeLesson() {
    const id = this.activeLessonId;
    if (!id) return;
    this.state.completedLessons = this.state.completedLessons || [];
    if (!this.state.completedLessons.includes(id)) {
      this.state.completedLessons.push(id);
      const lesson = LESSONS.find((l) => l.id === id);
      const me = this.currentMember();
      this.persist({
        icon: '📚',
        title: `${me.name} completed "${lesson?.title}"`,
        desc: 'Wealth Academy',
      });
    }
    this.closeLesson();
    this.renderAll();
    this.showToast('Lesson complete');
  },

  openPath(name) {
    const lesson = LESSONS.find((l) => l.path === name);
    if (lesson) this.openLesson(lesson.id);
  },

  exportData() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (this.state.familyName || 'family').replace(/\s+/g, '-').toLowerCase() + '-fam-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    this.showToast('Backup downloaded');
  },

  importData() {
    document.getElementById('import-file').click();
  },

  handleImport(input) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data.members || !data.familyName) throw new Error('Invalid file');
        this.state = data;
        Store.save(this.state);
        this.renderAll();
        this.navigate('dashboard');
        this.showToast('Family data imported');
      } catch {
        this.showToast('Could not import that file');
      }
      input.value = '';
    };
    reader.readAsText(file);
  },

  copyShareLink() {
    const link = location.href.split('#')[0];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).then(() => this.showToast('Link copied — share with family'));
    } else {
      prompt('Copy this link:', link);
    }
  },

  showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  },

  updateSimulator() {
    const cEl = document.getElementById('sim-contribution');
    if (!cEl) return;
    const contribution = +cEl.value;
    const rate = +document.getElementById('sim-return').value / 100;
    const years = +document.getElementById('sim-years').value;

    document.getElementById('sim-contribution-val').textContent = money(contribution);
    document.getElementById('sim-return-val').textContent = (rate * 100).toFixed(0) + '%';
    document.getElementById('sim-years-val').textContent = years + ' years';

    const n = 12;
    const r = rate / n;
    const totalMonths = years * n;
    const futureValue = contribution * ((Math.pow(1 + r, totalMonths) - 1) / r);
    const starting = this.netWorth();
    const grownStart = starting * Math.pow(1 + rate, years);
    document.getElementById('sim-result').textContent = money(futureValue + grownStart);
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
    let data = (this.state?.netWorthHistory || []).map((p) => p.v);
    if (data.length < 2) data = [0, this.netWorth()];
    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = max - min || 1;

    ctx.clearRect(0, 0, w, h);

    ctx.beginPath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(212,168,83,0.22)');
    grad.addColorStop(1, 'rgba(212,168,83,0)');
    ctx.fillStyle = grad;
    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * (w - 24) + 12;
      const y = h - 14 - ((val - min) / range) * (h - 28);
      if (i === 0) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, h - 14);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.lineTo(w - 12, h - 14);
    ctx.lineTo(12, h - 14);
    ctx.closePath();
    ctx.fill();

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

    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * (w - 24) + 12;
      const y = h - 14 - ((val - min) / range) * (h - 28);
      ctx.beginPath();
      ctx.fillStyle = '#d4a853';
      ctx.arc(x, y, i === data.length - 1 ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });
  },
};

function goalCardHtml(g, detailed) {
  const pct = Math.min(100, Math.round(((Number(g.current) || 0) / (Number(g.target) || 1)) * 100));
  return `
    <div class="goal-card">
      <div class="goal-header">
        <span class="goal-name">${escapeHtml(g.name)}</span>
        <span class="goal-amount">${money(g.current)} / ${money(g.target)}</span>
      </div>
      <div class="goal-progress-bg">
        <div class="goal-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="goal-meta">
        <span>${pct}% complete</span>
        <span>${money(Math.max(0, g.target - g.current))} to go${g.date ? ' · by ' + g.date : ''}</span>
      </div>
    </div>`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => app.init());
window.addEventListener('resize', () => app.drawWealthChart());
