const STORAGE_KEY = 'fam-walker-v2';
const LEGACY_KEYS = ['fam-garmon-v1'];

const MATRIARCH = {
  id: 'cora-mae-walker',
  name: 'Cora Mae Walker',
  role: 'Matriarch',
  avatar: 'CM',
  relation: 'Matriarch',
  parentId: null,
  isMatriarch: true,
};

const CHART = { stroke: '#2f4f3e', fillTop: 'rgba(47,79,62,0.22)', fillBottom: 'rgba(47,79,62,0)' };

const FAMILY_DEFAULT = 'Descendants of Cora Mae Walker';

const ASSET_TYPES = [
  { id: 'real_estate', label: 'Real Estate', icon: 'RE' },
  { id: 'investments', label: 'Investments', icon: 'INV' },
  { id: 'cash', label: 'Cash & Savings', icon: 'CASH' },
  { id: 'vehicles', label: 'Vehicles & Assets', icon: 'VEH' },
  { id: 'business', label: 'Business', icon: 'BIZ' },
  { id: 'other', label: 'Other', icon: 'OTH' },
];

const ROLES = ['Admin', 'Contributor', 'Learner', 'Viewer'];

const GEN_LABELS = [
  'Matriarch',
  'Children',
  'Grandchildren',
  'Great-grandchildren',
  '2nd Great-grandchildren',
  '3rd Great-grandchildren',
  '4th Great-grandchildren',
  '5th Great-grandchildren',
];

function initials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const portraitUrls = {}; // memberId -> object URL
const photoUrls = {}; // photoId -> object URL

function avatarMarkup(member, extra = '') {
  const url = member?.id && portraitUrls[member.id];
  const cls = `avatar${member?.isMatriarch ? ' avatar-matriarch' : ''}${url ? ' has-photo' : ''}${extra ? ' ' + extra : ''}`;
  if (url) {
    return `<span class="${cls}" style="background-image:url('${url}')" role="img" aria-label="${escapeHtml(member.name)}"></span>`;
  }
  return `<span class="${cls}">${escapeHtml(initials(member?.name || member?.avatar || '?'))}</span>`;
}

function activityMark(icon) {
  const raw = String(icon || '•').replace(/[^\w]/g, '').slice(0, 3).toUpperCase();
  return raw || 'FAM';
}

const PhotoDB = {
  db: null,
  name: 'fam-walker-photos',

  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(this.name, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos');
      };
      req.onsuccess = () => {
        this.db = req.result;
        resolve(this.db);
      };
      req.onerror = () => reject(req.error);
    });
  },

  async put(id, blob) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async get(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('photos', 'readonly');
      const req = tx.objectStore('photos').get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  },

  async delete(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async clear() {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
};

function compressImage(file, maxEdge = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('compress failed'))),
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image load failed'));
    };
    img.src = url;
  });
}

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
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const key of LEGACY_KEYS) {
          raw = localStorage.getItem(key);
          if (raw) break;
        }
      }
      if (!raw) return null;
      return this.normalize(JSON.parse(raw));
    } catch {
      return null;
    }
  },

  save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  },

  ensureMatriarch(members) {
    const list = Array.isArray(members) ? members.slice() : [];
    let cora = list.find((m) => m.isMatriarch || m.id === MATRIARCH.id || m.name === MATRIARCH.name);
    if (!cora) {
      cora = { ...MATRIARCH, createdAt: Date.now() };
      list.unshift(cora);
    } else {
      cora.isMatriarch = true;
      cora.parentId = null;
      cora.name = MATRIARCH.name;
      cora.avatar = cora.avatar || MATRIARCH.avatar;
      cora.role = 'Matriarch';
      cora.relation = 'Matriarch';
      if (cora.id !== MATRIARCH.id) {
        const oldId = cora.id;
        cora.id = MATRIARCH.id;
        list.forEach((m) => {
          if (m.parentId === oldId) m.parentId = MATRIARCH.id;
        });
      }
    }
    list.forEach((m) => {
      if (m.id === MATRIARCH.id) return;
      if (m.parentId === undefined) m.parentId = null;
    });
    return list;
  },

  normalize(state) {
    if (!state || typeof state !== 'object') return null;
    state.version = 2;
    state.familyName = state.familyName || FAMILY_DEFAULT;
    state.matriarchName = MATRIARCH.name;
    state.members = this.ensureMatriarch(state.members);
    if (!state.members.find((m) => m.id === state.currentMemberId)) {
      const admin = state.members.find((m) => m.role === 'Admin' && !m.isMatriarch);
      state.currentMemberId = admin?.id || state.members.find((m) => !m.isMatriarch)?.id || MATRIARCH.id;
    }
    state.assets = state.assets || [];
    state.goals = state.goals || [];
    state.photos = state.photos || [];
    state.activity = state.activity || [];
    state.chat = state.chat || [];
    state.completedLessons = state.completedLessons || [];
    state.netWorthHistory = state.netWorthHistory || [{ t: Date.now(), v: 0 }];
    return state;
  },

  blank(name, familyName, attachToMatriarch = true) {
    const now = Date.now();
    const cora = { ...MATRIARCH, createdAt: now };
    const you = {
      id: uid(),
      name: name || 'You',
      role: 'Admin',
      avatar: initials(name || 'You'),
      relation: 'Descendant',
      parentId: attachToMatriarch ? MATRIARCH.id : null,
      createdAt: now,
    };
    return this.normalize({
      version: 2,
      familyName: familyName || FAMILY_DEFAULT,
      currentMemberId: you.id,
      members: [cora, you],
      assets: [],
      goals: [],
      photos: [],
      activity: [
        {
          id: uid(),
          icon: 'CM',
          title: `In honor of ${MATRIARCH.name}`,
          desc: 'Matriarch of this family line',
          time: now,
        },
        {
          id: uid(),
          icon: 'NEW',
          title: `${you.name} opened the descendant hub`,
          desc: familyName || FAMILY_DEFAULT,
          time: now,
        },
      ],
      chat: [],
      completedLessons: [],
      netWorthHistory: [{ t: now, v: 0 }],
      createdAt: now,
      updatedAt: now,
    });
  },
};

function generationOf(member, members, memo = {}) {
  if (!member) return 0;
  if (member.isMatriarch || member.id === MATRIARCH.id || !member.parentId) {
    return member.isMatriarch || member.id === MATRIARCH.id ? 0 : -1;
  }
  if (memo[member.id] != null) return memo[member.id];
  memo[member.id] = -2; // cycle guard
  const parent = members.find((m) => m.id === member.parentId);
  const g = generationOf(parent, members, memo);
  memo[member.id] = g < 0 ? -1 : g + 1;
  return memo[member.id];
}

function generationLabel(g) {
  if (g < 0) return 'Lineage to place';
  return GEN_LABELS[g] || `Generation ${g}`;
}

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
  lightboxPhotoId: null,
  pendingPhotoFiles: [],

  async init() {
    try {
      await PhotoDB.open();
    } catch (e) {
      console.warn('PhotoDB unavailable', e);
    }
    this.state = Store.load();
    if (this.state) {
      await this.hydratePhotoUrls();
      this.navigate('dashboard');
    } else {
      this.navigate('splash');
    }
  },

  async hydratePhotoUrls() {
    Object.keys(photoUrls).forEach((id) => {
      URL.revokeObjectURL(photoUrls[id]);
      delete photoUrls[id];
    });
    Object.keys(portraitUrls).forEach((id) => {
      URL.revokeObjectURL(portraitUrls[id]);
      delete portraitUrls[id];
    });
    const photos = this.state?.photos || [];
    for (const p of photos) {
      try {
        const blob = await PhotoDB.get(p.id);
        if (!blob) continue;
        const url = URL.createObjectURL(blob);
        photoUrls[p.id] = url;
        if (p.portraitFor) portraitUrls[p.portraitFor] = url;
      } catch {
        /* skip broken */
      }
    }
    // Prefer explicit portraitFor; else first tagged photo per member
    (this.state?.members || []).forEach((m) => {
      if (portraitUrls[m.id]) return;
      const hit = photos.find((p) => (p.memberIds || []).includes(m.id) && photoUrls[p.id]);
      if (hit) portraitUrls[m.id] = photoUrls[hit.id];
    });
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

    if (['dashboard', 'family', 'wealth', 'goals', 'learn', 'profile', 'notifications', 'lesson', 'photos'].includes(screen)) {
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
    const family = document.getElementById('signup-family').value.trim() || FAMILY_DEFAULT;
    if (!name) {
      this.showToast('Add your name');
      return;
    }
    this.state = Store.blank(name, family, false);
    Store.save(this.state);
    this.showToast('Welcome — place yourself under ' + MATRIARCH.name + "'s line");
    setTimeout(() => this.navigate('family'), 500);
  },

  continueAsGuest() {
    this.state = Store.blank('Kahlil', FAMILY_DEFAULT, false);
    Store.save(this.state);
    this.navigate('family');
  },

  login() {
    const existing = Store.load();
    if (existing) {
      this.state = existing;
      Store.save(this.state);
      this.navigate('dashboard');
      return;
    }
    this.showToast('No family data yet — create one');
    this.navigate('signup');
  },

  signOut() {
    this.navigate('splash');
  },

  async resetAll() {
    if (!confirm('Erase all family data and photos on this device? This cannot be undone.')) return;
    Store.clear();
    try {
      await PhotoDB.clear();
    } catch {
      /* ignore */
    }
    Object.keys(photoUrls).forEach((id) => URL.revokeObjectURL(photoUrls[id]));
    Object.keys(portraitUrls).forEach((id) => URL.revokeObjectURL(portraitUrls[id]));
    Object.keys(photoUrls).forEach((id) => delete photoUrls[id]);
    Object.keys(portraitUrls).forEach((id) => delete portraitUrls[id]);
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
    this.renderPhotos();
    this.renderPhotoStrip();
  },

  renderHeader() {
    const me = this.currentMember();
    const greet = document.getElementById('user-greeting');
    if (greet) greet.textContent = me?.name || 'Family';
    const avatar = document.getElementById('header-avatar');
    if (avatar) {
      const url = me?.id && portraitUrls[me.id];
      avatar.className = 'avatar' + (me?.isMatriarch ? ' avatar-matriarch' : '') + (url ? ' has-photo' : '');
      if (url) {
        avatar.textContent = '';
        avatar.style.backgroundImage = `url('${url}')`;
      } else {
        avatar.textContent = initials(me?.name || 'FW');
        avatar.style.backgroundImage = '';
      }
    }
    const badge = document.getElementById('notif-badge');
    if (badge) {
      const n = (this.state.activity || []).filter((a) => Date.now() - a.time < 86400000 * 2).length;
      badge.textContent = n || '';
      badge.style.display = n ? 'flex' : 'none';
    }
  },

  nextStepGuide() {
    const members = this.state.members || [];
    const photos = this.state.photos || [];
    const goals = this.state.goals || [];
    const assets = this.state.assets || [];
    const me = this.currentMember();
    const unplaced = members.filter((m) => !m.isMatriarch && generationOf(m, members) < 0);

    if (unplaced.length) {
      return {
        kicker: 'Place yourself',
        title: `Connect ${unplaced[0].name.split(' ')[0]} to the line`,
        body: `Put someone under ${MATRIARCH.name} so the tree starts telling the real story.`,
        cta: 'Open the tree',
        action: "app.navigate('family')",
      };
    }
    if (members.filter((m) => !m.isMatriarch).length < 2) {
      return {
        kicker: 'Grow the line',
        title: 'Add the next descendant',
        body: 'Start with a parent, child, or sibling you know well.',
        cta: 'Add descendant',
        action: "app.showModal('invite')",
      };
    }
    if (!photos.length) {
      return {
        kicker: 'Make it personal',
        title: 'Add the first family photo',
        body: 'A face on the tree changes everything. Tag who’s in it, then set a portrait.',
        cta: 'Add a photo',
        action: 'app.triggerPhotoPick()',
      };
    }
    if (!goals.length) {
      return {
        kicker: 'Build together',
        title: 'Create one shared goal',
        body: 'Vacation, emergency fund, reunion — pick something the family can fund side by side.',
        cta: 'Create goal',
        action: "app.showModal('add-goal')",
      };
    }
    if (!assets.length) {
      return {
        kicker: 'See the full picture',
        title: 'Log a family asset',
        body: 'Homes, savings, investments — net worth becomes real when the line is counted.',
        cta: 'Add asset',
        action: "app.showModal('add-asset')",
      };
    }
    return {
      kicker: greeting() + (me ? ', ' + me.name.split(' ')[0] : ''),
      title: 'Keep the line moving',
      body: 'Add a memory, check a goal, or invite another cousin into the hub.',
      cta: 'Open album',
      action: "app.navigate('photos')",
    };
  },

  renderDashboard() {
    const hero = document.getElementById('home-hero');
    if (hero) {
      const n = (this.state.members || []).filter((m) => !m.isMatriarch).length;
      const photos = this.state.photos || [];
      const cover = photos.find((p) => photoUrls[p.id]);
      const coverUrl = cover ? photoUrls[cover.id] : '';
      hero.className = 'home-hero' + (coverUrl ? ' has-cover' : '');
      hero.innerHTML = `
        <div class="home-hero-bg" ${coverUrl ? `style="background-image:url('${coverUrl}')"` : ''}></div>
        <div class="home-hero-content">
          <span class="home-kicker">Descendants of</span>
          <h1>${escapeHtml(MATRIARCH.name)}</h1>
          <p>${n} descendant${n === 1 ? '' : 's'} · ${(photos || []).length} photo${(photos || []).length === 1 ? '' : 's'} · building wealth together</p>
          <div class="home-hero-actions">
            <button class="btn-primary sm" onclick="app.navigate('family')">View tree</button>
            <button class="btn-ghost sm light" onclick="app.triggerPhotoPick()">Add photo</button>
          </div>
        </div>`;
    }

    const step = document.getElementById('next-step');
    if (step) {
      const g = this.nextStepGuide();
      step.innerHTML = `
        <div class="next-step-copy">
          <span class="next-kicker">${escapeHtml(g.kicker)}</span>
          <strong>${escapeHtml(g.title)}</strong>
          <p>${escapeHtml(g.body)}</p>
        </div>
        <button class="btn-primary sm" onclick="${g.action}">${escapeHtml(g.cta)}</button>`;
    }

    const nw = this.netWorth();
    const el = document.getElementById('net-worth');
    if (el) el.textContent = money(nw);

    const hist = this.state.netWorthHistory || [];
    const trend = document.getElementById('wealth-trend');
    if (trend) {
      if (hist.length >= 2) {
        const first = hist[0].v;
        const pct = first ? ((nw - first) / Math.abs(first)) * 100 : 0;
        trend.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '% since you started';
        trend.className = 'wealth-trend ' + (pct >= 0 ? 'up' : 'down');
      } else {
        trend.textContent = nw ? 'Tap for details' : 'Add assets to begin';
        trend.className = 'wealth-trend';
      }
    }

    const list = document.getElementById('activity-list');
    if (list) {
      const items = (this.state.activity || []).slice(0, 4);
      list.innerHTML = items.length
        ? items
            .map(
              (a) => `
        <div class="activity-item">
          <div class="activity-icon">${activityMark(a.icon)}</div>
          <div class="activity-info">
            <span class="activity-title">${escapeHtml(a.title)}</span>
            <span class="activity-desc">${escapeHtml(a.desc || '')}</span>
          </div>
          <span class="activity-time">${timeAgo(a.time)}</span>
        </div>`
            )
            .join('')
        : `<div class="empty-state compact"><p>Your family’s story will show up here.</p></div>`;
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
    const memo = {};
    const withGen = members.map((m) => ({ ...m, gen: generationOf(m, members, memo) }));

    if (tree) {
      const placed = withGen.filter((m) => m.gen >= 0).sort((a, b) => a.gen - b.gen || a.name.localeCompare(b.name));
      const unplaced = withGen.filter((m) => m.gen < 0);
      const maxGen = placed.reduce((n, m) => Math.max(n, m.gen), 0);
      const gens = [];
      for (let g = 0; g <= maxGen; g++) gens.push(placed.filter((m) => m.gen === g));

      tree.innerHTML = `
        <div class="tree-dedication">
          <span class="tree-dedication-label">Genealogy</span>
          <h3>Line of ${escapeHtml(MATRIARCH.name)}</h3>
          <p>${members.length} on the tree · tap a face to place or act as them</p>
        </div>
        <div class="genealogy">
          ${gens
            .map((group, g) => {
              if (!group.length) return '';
              return `
            <div class="gen-row" data-gen="${g}">
              <div class="gen-label">${escapeHtml(generationLabel(g))}</div>
              ${g > 0 ? '<div class="gen-rail"></div>' : ''}
              <div class="gen-people">
                ${group
                  .map((m) => {
                    const kids = members.filter((c) => c.parentId === m.id).length;
                    const active = m.id === this.state.currentMemberId;
                    return `
                  <button type="button" class="gen-node ${m.isMatriarch ? 'matriarch' : ''} ${active ? 'active' : ''}"
                    onclick="app.openPerson('${m.id}')">
                    ${avatarMarkup(m)}
                    <span class="gen-name">${escapeHtml(m.name)}</span>
                    <span class="gen-meta">${m.isMatriarch ? 'Head of the line' : escapeHtml(m.relation || 'Descendant')}${kids ? ' · ' + kids + ' child' + (kids > 1 ? 'ren' : '') : ''}</span>
                  </button>`;
                  })
                  .join('')}
              </div>
            </div>`;
            })
            .join('')}
        </div>
        ${
          unplaced.length
            ? `<div class="unplaced-box">
            <h4>Still to place on the tree</h4>
            <p>Connect these descendants to a parent so they appear under ${escapeHtml(MATRIARCH.name)}.</p>
            <div class="gen-people">
              ${unplaced
                .map(
                  (m) => `
                <button type="button" class="gen-node" onclick="app.openPerson('${m.id}')">
                  ${avatarMarkup(m)}
                  <span class="gen-name">${escapeHtml(m.name)}</span>
                  <span class="gen-meta">Tap to set parent</span>
                </button>`
                )
                .join('')}
            </div>
          </div>`
            : ''
        }
        ${
          maxGen < 1
            ? `<p class="empty-hint">Add ${escapeHtml(MATRIARCH.name)}'s children, then grandchildren — grow the line.</p>`
            : ''
        }`;
    }

    const list = document.getElementById('member-list');
    if (list) {
      const sorted = withGen.slice().sort((a, b) => {
        const ag = a.gen < 0 ? 999 : a.gen;
        const bg = b.gen < 0 ? 999 : b.gen;
        return ag - bg || a.name.localeCompare(b.name);
      });
      list.innerHTML = sorted
        .map((m) => {
          const active = m.id === this.state.currentMemberId;
          const parent = members.find((p) => p.id === m.parentId);
          return `
        <div class="member-item ${active ? 'active' : ''} ${m.isMatriarch ? 'matriarch-row' : ''}" onclick="app.openPerson('${m.id}')">
          ${avatarMarkup(m)}
          <div class="member-info">
            <div class="member-name">${escapeHtml(m.name)}${active ? ' · you' : ''}${m.isMatriarch ? ' · matriarch' : ''}</div>
            <div class="member-role">${escapeHtml(generationLabel(m.gen))}${parent ? ' · child of ' + escapeHtml(parent.name) : ''}</div>
          </div>
          ${
            m.isMatriarch
              ? ''
              : `<button class="icon-tiny" onclick="event.stopPropagation();app.removeMember('${m.id}')" title="Remove">✕</button>`
          }
        </div>`;
        })
        .join('');
    }

    const famLabel = document.getElementById('family-name-label');
    if (famLabel) famLabel.textContent = this.state.familyName || FAMILY_DEFAULT;

    const countEl = document.getElementById('descendant-count');
    if (countEl) {
      const descendants = members.filter((m) => !m.isMatriarch).length;
      countEl.textContent = descendants + ' descendant' + (descendants === 1 ? '' : 's');
    }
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
      featured.querySelector('.lesson-meta').innerHTML = `<span>${lesson.minutes} min</span><span>${lesson.level}</span>`;
    }

    if (paths) {
      const groups = {};
      LESSONS.forEach((l) => {
        groups[l.path] = groups[l.path] || { total: 0, done: 0 };
        groups[l.path].total++;
        if (done.has(l.id)) groups[l.path].done++;
      });
      const icons = {
        'Investing 101': 'INV',
        Homeownership: 'HOME',
        'Trusts & Estates': 'WILL',
        'Business Ownership': 'BIZ',
      };
      paths.innerHTML = Object.entries(groups)
        .map(
          ([name, g]) => `
        <div class="path-card" onclick="app.openPath('${escapeHtml(name)}')">
          <span class="path-icon">${icons[name] || 'LEARN'}</span>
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
            <span class="path-icon">DONE</span>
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
    const av = document.getElementById('profile-avatar');
    if (name) name.textContent = me?.name || '';
    if (role) role.textContent = (me?.role || '') + ' · ' + (this.state.familyName || '');
    if (av) {
      const url = me?.id && portraitUrls[me.id];
      av.className = 'avatar lg' + (me?.isMatriarch ? ' avatar-matriarch' : '') + (url ? ' has-photo' : '');
      if (url) {
        av.textContent = '';
        av.style.backgroundImage = `url('${url}')`;
      } else {
        av.textContent = initials(me?.name || 'FW');
        av.style.backgroundImage = '';
      }
    }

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
          <div class="notif-icon">${activityMark(n.icon)}</div>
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
          ${mine ? '' : avatarMarkup({ name: m.name, id: m.memberId })}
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

  renderPhotoStrip() {
    const strip = document.getElementById('home-photo-strip');
    if (!strip) return;
    const photos = (this.state.photos || []).filter((p) => photoUrls[p.id]).slice(0, 5);
    if (!photos.length) {
      strip.innerHTML = `
        <button type="button" class="photo-empty-cta" onclick="app.triggerPhotoPick()">
          <span class="photo-empty-title">Start the family album</span>
          <span class="photo-empty-sub">Drop in a reunion shot or a portrait — then pin it to someone on the tree.</span>
        </button>`;
      return;
    }
    const main = photos[0];
    const rest = photos.slice(1, 5);
    strip.innerHTML = `
      <div class="photo-strip-head">
        <h3>Memories</h3>
        <a onclick="app.navigate('photos')">All photos</a>
      </div>
      <div class="photo-mosaic">
        <button type="button" class="mosaic-main" style="background-image:url('${photoUrls[main.id]}')" onclick="app.openLightbox('${main.id}')" aria-label="${escapeHtml(main.caption || 'Family photo')}">
          <span>${escapeHtml(main.caption || 'Family moment')}</span>
        </button>
        <div class="mosaic-side">
          ${rest
            .map(
              (p) =>
                `<button type="button" class="mosaic-tile" style="background-image:url('${photoUrls[p.id]}')" onclick="app.openLightbox('${p.id}')" aria-label="${escapeHtml(p.caption || 'Family photo')}"></button>`
            )
            .join('')}
          <button type="button" class="mosaic-tile add" onclick="app.triggerPhotoPick()" aria-label="Add photo">+</button>
        </div>
      </div>`;
  },

  renderPhotos() {
    const grid = document.getElementById('photo-grid');
    const count = document.getElementById('photo-count');
    if (count) {
      const n = (this.state.photos || []).length;
      count.textContent = n ? n + ' photo' + (n === 1 ? '' : 's') + ' in the family album' : 'No photos yet — add the first one';
    }
    if (!grid) return;
    const photos = this.state.photos || [];
    if (!photos.length) {
      grid.innerHTML = `
        <div class="photo-hero-empty">
          <h3>Keep their faces close</h3>
          <p>Save reunions, kitchen-table moments, and portraits of Cora Mae Walker’s descendants. Photos stay on this device.</p>
          <button class="btn-primary" onclick="app.triggerPhotoPick()">Add first photo</button>
        </div>`;
      return;
    }
    grid.innerHTML = photos
      .map((p) => {
        const url = photoUrls[p.id];
        if (!url) return '';
        const people = (p.memberIds || [])
          .map((id) => this.state.members.find((m) => m.id === id)?.name)
          .filter(Boolean)
          .slice(0, 3)
          .join(', ');
        return `
        <button type="button" class="photo-card" onclick="app.openLightbox('${p.id}')">
          <span class="photo-card-img" style="background-image:url('${url}')"></span>
          <span class="photo-card-meta">
            <strong>${escapeHtml(p.caption || 'Untitled moment')}</strong>
            <em>${people || 'Family'} · ${timeAgo(p.createdAt)}</em>
          </span>
        </button>`;
      })
      .join('');
  },

  triggerPhotoPick() {
    document.getElementById('photo-file-input')?.click();
  },

  async onPhotoFilesSelected(input) {
    const files = Array.from(input.files || []).filter((f) => f.type.startsWith('image/'));
    input.value = '';
    if (!files.length) return;
    if (files.length === 1) {
      this.pendingPhotoFiles = files;
      this.showModal('add-photo');
      const preview = document.getElementById('photo-preview');
      if (preview) {
        const url = URL.createObjectURL(files[0]);
        preview.style.backgroundImage = `url('${url}')`;
        preview.dataset.previewUrl = url;
      }
      this.fillPhotoTagSelect();
      document.getElementById('photo-caption').value = '';
      document.getElementById('photo-as-portrait').checked = false;
      return;
    }
    // Multi-upload: save quickly with default captions
    this.showToast('Saving ' + files.length + ' photos…');
    for (const file of files) {
      await this.savePhotoBlob(file, '', [], false);
    }
    await this.hydratePhotoUrls();
    this.persist({ icon: 'PIC', title: `${files.length} photos added to the album`, desc: 'Family Photos' });
    this.renderAll();
    this.showToast('Photos saved');
  },

  fillPhotoTagSelect() {
    const wrap = document.getElementById('photo-tag-chips');
    if (!wrap) return;
    wrap.innerHTML = (this.state.members || [])
      .map(
        (m) => `
      <button type="button" class="tag-chip" data-id="${m.id}" onclick="this.classList.toggle('on')">
        ${avatarMarkup(m)}
        <span>${escapeHtml(m.name.split(' ')[0])}</span>
      </button>`
      )
      .join('');
  },

  async savePhotoFromModal() {
    const file = this.pendingPhotoFiles?.[0];
    if (!file) {
      this.showToast('Choose a photo first');
      return;
    }
    const caption = document.getElementById('photo-caption').value.trim();
    const memberIds = Array.from(document.querySelectorAll('#photo-tag-chips .tag-chip.on')).map(
      (el) => el.dataset.id
    );
    const asPortrait = document.getElementById('photo-as-portrait').checked;
    const portraitFor = asPortrait && memberIds[0] ? memberIds[0] : null;
    await this.savePhotoBlob(file, caption, memberIds, portraitFor);
    const preview = document.getElementById('photo-preview');
    if (preview?.dataset.previewUrl) {
      URL.revokeObjectURL(preview.dataset.previewUrl);
      delete preview.dataset.previewUrl;
    }
    this.pendingPhotoFiles = [];
    this.hideModal();
    await this.hydratePhotoUrls();
    this.persist({
      icon: 'PIC',
      title: `New photo${caption ? ': ' + caption : ''}`,
      desc: 'Family Photos',
    });
    this.renderAll();
    this.navigate('photos');
    this.showToast('Photo saved to the album');
  },

  async savePhotoBlob(file, caption, memberIds, portraitFor) {
    const id = uid();
    const blob = await compressImage(file);
    await PhotoDB.put(id, blob);
    if (portraitFor) {
      (this.state.photos || []).forEach((p) => {
        if (p.portraitFor === portraitFor) p.portraitFor = null;
      });
    }
    this.state.photos = this.state.photos || [];
    this.state.photos.unshift({
      id,
      caption: caption || '',
      memberIds: memberIds || [],
      portraitFor: portraitFor || null,
      createdAt: Date.now(),
    });
    Store.save(this.state);
  },

  openLightbox(id) {
    const photo = (this.state.photos || []).find((p) => p.id === id);
    const url = photoUrls[id];
    if (!photo || !url) return;
    this.lightboxPhotoId = id;
    const lb = document.getElementById('photo-lightbox');
    const img = document.getElementById('lightbox-image');
    const cap = document.getElementById('lightbox-caption');
    const tags = document.getElementById('lightbox-tags');
    if (img) img.style.backgroundImage = `url('${url}')`;
    if (cap) cap.textContent = photo.caption || 'Family moment';
    if (tags) {
      const names = (photo.memberIds || [])
        .map((mid) => this.state.members.find((m) => m.id === mid)?.name)
        .filter(Boolean);
      tags.textContent = names.length ? names.join(' · ') : 'Untagged';
    }
    lb?.classList.add('open');
  },

  closeLightbox() {
    document.getElementById('photo-lightbox')?.classList.remove('open');
    this.lightboxPhotoId = null;
  },

  async setLightboxAsPortrait() {
    const id = this.lightboxPhotoId;
    const photo = (this.state.photos || []).find((p) => p.id === id);
    if (!photo) return;
    const memberId = photo.memberIds?.[0] || this.state.currentMemberId;
    if (!memberId) {
      this.showToast('Tag someone in this photo first');
      return;
    }
    (this.state.photos || []).forEach((p) => {
      if (p.portraitFor === memberId) p.portraitFor = null;
    });
    photo.portraitFor = memberId;
    if (!(photo.memberIds || []).includes(memberId)) {
      photo.memberIds = [...(photo.memberIds || []), memberId];
    }
    this.persist({ icon: 'PIC', title: 'Portrait updated on the tree', desc: 'Family Photos' });
    await this.hydratePhotoUrls();
    this.renderAll();
    this.showToast('Portrait set');
  },

  async deleteLightboxPhoto() {
    const id = this.lightboxPhotoId;
    if (!id || !confirm('Remove this photo from the family album?')) return;
    this.state.photos = (this.state.photos || []).filter((p) => p.id !== id);
    try {
      await PhotoDB.delete(id);
    } catch {
      /* ignore */
    }
    if (photoUrls[id]) {
      URL.revokeObjectURL(photoUrls[id]);
      delete photoUrls[id];
    }
    this.persist({ icon: 'DEL', title: 'Photo removed from album', desc: 'Family Photos' });
    await this.hydratePhotoUrls();
    this.closeLightbox();
    this.renderAll();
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
      document.getElementById('invite-relation').value = 'Child';
      document.getElementById('invite-role').value = 'Contributor';
      document.getElementById('invite-year').value = '';
      this.fillParentSelect('invite-parent', MATRIARCH.id);
      document.getElementById('person-editor')?.classList.add('hidden');
      document.getElementById('invite-form')?.classList.remove('hidden');
      document.getElementById('modal-invite-title').textContent = 'Add Descendant';
      document.getElementById('invite-submit').textContent = 'Add to Tree';
      document.getElementById('invite-submit').onclick = () => app.sendInvite();
    }
    if (type === 'person') {
      document.getElementById('invite-form')?.classList.add('hidden');
      document.getElementById('person-editor')?.classList.remove('hidden');
    }
    if (type === 'contribute') {
      document.getElementById('contribute-amount').value = '';
    }
    if (type === 'add-photo') {
      this.fillPhotoTagSelect();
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
    document.getElementById('invite-form')?.classList.remove('hidden');
    document.getElementById('person-editor')?.classList.add('hidden');
  },

  fillParentSelect(selectId, selectedId) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const members = this.state.members || [];
    const options = members
      .map((m) => {
        const g = generationOf(m, members);
        const label = g < 0 ? `${m.name} (unplaced)` : `${m.name} · ${generationLabel(g)}`;
        return `<option value="${m.id}" ${m.id === selectedId ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      })
      .join('');
    sel.innerHTML = `<option value="">— Not placed yet —</option>` + options;
    if (selectedId) sel.value = selectedId;
  },

  sendInvite() {
    const name = document.getElementById('invite-name').value.trim();
    const relation = document.getElementById('invite-relation').value;
    const role = document.getElementById('invite-role').value;
    const parentId = document.getElementById('invite-parent').value || null;
    const year = document.getElementById('invite-year').value.trim();
    if (!name) {
      this.showToast('Enter their name');
      return;
    }
    if (parentId === null || parentId === '') {
      // allow unplaced
    }
    const member = {
      id: uid(),
      name,
      role,
      relation,
      parentId: parentId || null,
      birthYear: year ? Number(year) : null,
      avatar: initials(name),
      createdAt: Date.now(),
    };
    this.state.members.push(member);
    const parent = this.state.members.find((m) => m.id === parentId);
    this.persist({
      icon: 'TREE',
      title: `${name} added to the family tree`,
      desc: parent ? `Child of ${parent.name}` : 'Lineage to place',
    });
    this.hideModal();
    this.renderAll();
    this.showToast(name + ' added to the tree');
  },

  openPerson(id) {
    const m = this.state.members.find((x) => x.id === id);
    if (!m) return;
    if (!m.isMatriarch) this.switchMember(id);

    this.showModal('invite');
    // Reconfigure modal as person editor
    document.getElementById('invite-form')?.classList.add('hidden');
    document.getElementById('person-editor')?.classList.remove('hidden');
    document.getElementById('modal-invite-title').textContent = m.isMatriarch ? 'Matriarch' : 'Edit Descendant';
    document.getElementById('person-id').value = m.id;
    document.getElementById('person-name-display').textContent = m.name;
    const pav = document.getElementById('person-avatar-display');
    if (pav) {
      pav.textContent = initials(m.name);
      pav.className = 'avatar' + (m.isMatriarch ? ' avatar-matriarch' : '');
    }
    document.getElementById('person-detail').textContent = m.isMatriarch
      ? 'Head of this family line — every descendant branches from Cora Mae Walker.'
      : `${m.relation || 'Descendant'} · ${m.role || ''}`;

    const parentWrap = document.getElementById('person-parent-wrap');
    const saveBtn = document.getElementById('person-save');
    const actBtn = document.getElementById('person-act');
    if (m.isMatriarch) {
      parentWrap?.classList.add('hidden');
      saveBtn?.classList.add('hidden');
      if (actBtn) {
        actBtn.classList.remove('hidden');
        actBtn.textContent = 'Close';
        actBtn.onclick = () => app.hideModal();
      }
    } else {
      parentWrap?.classList.remove('hidden');
      saveBtn?.classList.remove('hidden');
      this.fillParentSelectSafe('person-parent', m.id, m.parentId);
      document.getElementById('person-relation').value = m.relation || 'Descendant';
      document.getElementById('person-year').value = m.birthYear || '';
      if (actBtn) {
        actBtn.classList.remove('hidden');
        actBtn.textContent = 'Act as ' + m.name.split(' ')[0];
        actBtn.onclick = () => {
          app.switchMember(m.id);
          app.hideModal();
        };
      }
    }
  },

  fillParentSelectSafe(selectId, excludeId, selectedId) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const members = this.state.members || [];
    const banned = new Set([excludeId]);
    // Ban all descendants of excludeId to prevent cycles
    let changed = true;
    while (changed) {
      changed = false;
      members.forEach((m) => {
        if (m.parentId && banned.has(m.parentId) && !banned.has(m.id)) {
          banned.add(m.id);
          changed = true;
        }
      });
    }
    const options = members
      .filter((m) => !banned.has(m.id))
      .map((m) => {
        const g = generationOf(m, members);
        const label = g < 0 ? `${m.name} (unplaced)` : `${m.name} · ${generationLabel(g)}`;
        return `<option value="${m.id}">${escapeHtml(label)}</option>`;
      })
      .join('');
    sel.innerHTML = `<option value="">— Not placed yet —</option>` + options;
    if (selectedId && !banned.has(selectedId)) sel.value = selectedId;
  },

  savePersonLineage() {
    const id = document.getElementById('person-id').value;
    const m = this.state.members.find((x) => x.id === id);
    if (!m || m.isMatriarch) return;
    const parentId = document.getElementById('person-parent').value || null;
    const relation = document.getElementById('person-relation').value;
    const year = document.getElementById('person-year').value.trim();
    m.parentId = parentId;
    m.relation = relation;
    m.birthYear = year ? Number(year) : null;
    const parent = this.state.members.find((x) => x.id === parentId);
    this.persist({
      icon: 'TREE',
      title: `${m.name}'s place on the tree updated`,
      desc: parent ? `Now under ${parent.name}` : 'Unplaced',
    });
    this.hideModal();
    this.renderAll();
    this.showToast('Tree updated');
  },

  removeMember(id) {
    const m = this.state.members.find((x) => x.id === id);
    if (!m) return;
    if (m.isMatriarch || m.id === MATRIARCH.id) {
      this.showToast(`${MATRIARCH.name} stays at the head of the tree`);
      return;
    }
    const kids = this.state.members.filter((x) => x.parentId === id);
    if (kids.length) {
      this.showToast('Move or remove their children on the tree first');
      return;
    }
    if (!confirm(`Remove ${m.name} from the tree?`)) return;
    this.state.members = this.state.members.filter((x) => x.id !== id);
    if (this.state.currentMemberId === id) {
      this.state.currentMemberId =
        this.state.members.find((x) => !x.isMatriarch)?.id || MATRIARCH.id;
    }
    this.persist({ icon: 'OUT', title: `${m.name} was removed`, desc: 'Family tree' });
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
      icon: 'GOAL',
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
      icon: 'ADD',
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
    this.persist({ icon: 'DEL', title: `Goal removed: ${g.name}`, desc: 'Family Goals' });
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
        icon: 'EDIT',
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
        icon: 'ASSET',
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
    this.persist({ icon: 'DEL', title: `Removed asset: ${a.name}`, desc: money(a.value) });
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
        icon: 'LEARN',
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
    grad.addColorStop(0, CHART.fillTop);
    grad.addColorStop(1, CHART.fillBottom);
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
    ctx.strokeStyle = CHART.stroke;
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
      ctx.fillStyle = CHART.stroke;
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
