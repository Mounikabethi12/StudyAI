/* ════════════════════════════════════════════
   StudyAI — script.js
   Full navigation, form logic, plan generation
════════════════════════════════════════════ */

/* ── App State ── */
const state = {
  userName: '',
  currentStep: 1,
  selections: {},
  planData: null,
  trackerChecked: {}
};

/* ── Motivation Quotes ── */
const quotes = [
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Push yourself because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Stay focused and never give up — your future self will thank you.", author: "StudyAI" },
  { text: "Education is the most powerful weapon you can use to change the world.", author: "Nelson Mandela" }
];

/* ════════════════════ NAVIGATION ════════════════════ */
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Close mobile menu if open
  document.getElementById('mobileMenu').classList.remove('open');
}

function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

/* ════════════════════ TOAST ════════════════════ */
function showToast(msg, duration = 3000) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

/* ════════════════════ AUTH ════════════════════ */
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPass').value.trim();
  if (!email || !pass) { showToast('⚠️ Please fill in all fields'); return; }
  if (!validateEmail(email)) { showToast('⚠️ Enter a valid email address'); return; }
  state.userName = email.split('@')[0];
  showToast('✅ Login successful! Let\'s build your plan.');
  setTimeout(() => { showSection('planner'); updateProgress(1); }, 900);
}

function handleRegister() {
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass  = document.getElementById('regPass').value.trim();
  if (!name || !email || !pass) { showToast('⚠️ Please fill in all fields'); return; }
  if (!validateEmail(email)) { showToast('⚠️ Enter a valid email address'); return; }
  if (pass.length < 6) { showToast('⚠️ Password must be at least 6 characters'); return; }
  state.userName = name.split(' ')[0];
  showToast(`🎉 Welcome, ${state.userName}! Let\'s get started.`);
  setTimeout(() => { showSection('planner'); updateProgress(1); }, 900);
}

function validateEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

/* ════════════════════ SELECTION BUTTONS ════════════════════ */
function selectOne(groupId, btn, value) {
  document.querySelectorAll(`#${groupId} .sel-btn`).forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  state.selections[groupId] = value;
}

/* ════════════════════ STEP NAVIGATION ════════════════════ */
function nextStep(current) {
  if (!validateStep(current)) return;
  const next = current + 1;
  document.getElementById(`step${current}`).classList.add('hidden');
  document.getElementById(`step${next}`).classList.remove('hidden');
  state.currentStep = next;
  updateProgress(next);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function prevStep(current) {
  const prev = current - 1;
  document.getElementById(`step${current}`).classList.add('hidden');
  document.getElementById(`step${prev}`).classList.remove('hidden');
  state.currentStep = prev;
  updateProgress(prev);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(step) {
  if (step === 1) {
    const degree = document.getElementById('degree').value.trim();
    const subjects = document.getElementById('subjects').value.trim();
    if (!degree) { showToast('⚠️ Please enter your degree/program'); return false; }
    if (!subjects) { showToast('⚠️ Please enter at least one subject'); return false; }
    if (!state.selections['levelGroup']) { showToast('⚠️ Please select your academic level'); return false; }
  }
  if (step === 2) {
    if (!state.selections['hoursGroup']) { showToast('⚠️ Please select daily study hours'); return false; }
    if (!state.selections['timeGroup'])  { showToast('⚠️ Please select your preferred time'); return false; }
    if (!state.selections['styleGroup']) { showToast('⚠️ Please select your study style'); return false; }
  }
  if (step === 3) {
    if (!state.selections['daysGroup'])  { showToast('⚠️ Please select preparation days'); return false; }
    if (!state.selections['marksGroup']) { showToast('⚠️ Please select target marks'); return false; }
  }
  return true;
}

/* ════════════════════ PROGRESS BAR ════════════════════ */
function updateProgress(step) {
  const pct = (step / 4) * 100;
  document.getElementById('progressFill').style.width = pct + '%';
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`ps${i}`);
    el.classList.remove('active', 'done');
    if (i === step) el.classList.add('active');
    if (i < step)  el.classList.add('done');
  }
}

/* ════════════════════ TIME FORMATTING ════════════════════ */
function formatTime(hour, minute = 0) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  const m = minute.toString().padStart(2, '0');
  const period = hour < 12 ? 'AM' : 'PM';
  return `${h}:${m} ${period}`;
}

function getStartHour(timeSlot) {
  switch (timeSlot) {
    case 'Morning':   return 6;
    case 'Afternoon': return 13;
    case 'Evening':   return 17;
    case 'Night':     return 20;
    default:          return 8;
  }
}

/* ════════════════════ PLAN GENERATION ════════════════════ */
function generatePlan() {
  const weak   = document.getElementById('weakSubjects').value.trim();
  const strong = document.getElementById('strongSubjects').value.trim();

  if (!weak) { showToast('⚠️ Please enter your weak subjects'); return; }

  // Collect all data
  const rawSubjects = document.getElementById('subjects').value;
  const allSubjects = rawSubjects.split(',').map(s => s.trim()).filter(Boolean);
  const weakList    = weak.split(',').map(s => s.trim()).filter(Boolean);
  const strongList  = strong.split(',').map(s => s.trim()).filter(Boolean);
  const degree      = document.getElementById('degree').value.trim();
  const level       = state.selections['levelGroup'] || 'Intermediate';
  const hoursRaw    = state.selections['hoursGroup'] || '3';
  const hours       = parseInt(hoursRaw) || 3;
  const timeSlot    = state.selections['timeGroup']  || 'Morning';
  const studyStyle  = state.selections['styleGroup'] || 'Mixed';
  const days        = parseInt(state.selections['daysGroup']  || '14');
  const targetMarks = state.selections['marksGroup'] || '80';

  // Build prioritized subject list (weak first)
  const prioritized = [
    ...weakList,
    ...allSubjects.filter(s => !weakList.some(w => w.toLowerCase() === s.toLowerCase())),
    ...strongList.filter(s => !allSubjects.some(a => a.toLowerCase() === s.toLowerCase()))
  ];
  const uniqueSubjects = [...new Set(prioritized.map(s => s.toLowerCase()))].map(
    s => prioritized.find(p => p.toLowerCase() === s)
  );

  // Session distribution
  const breakMins = 15;
  const startHour = getStartHour(timeSlot);
  const displayDays = Math.min(days, 7); // show up to 7 days in plan

  // Generate daily plan
  const dailyPlan = [];
  for (let d = 1; d <= displayDays; d++) {
    const sessions = [];
    let currentHour   = startHour;
    let currentMinute = 0;
    let remaining     = hours * 60; // total study minutes per day

    // Rotate subjects across days
    const daySubjects = rotateArr(uniqueSubjects, d - 1);

    // Split time — weak subjects get 40% more time
    const perSubject = distributeTime(daySubjects, weakList, remaining);

    daySubjects.forEach((sub, idx) => {
      const dur = perSubject[idx];
      if (dur <= 0) return;

      const isWeak   = weakList.some(w => w.toLowerCase() === sub.toLowerCase());
      const isStrong = strongList.some(s => s.toLowerCase() === sub.toLowerCase());
      const type     = isWeak ? 'weak' : isStrong ? 'strong' : 'review';
      const typeLabel= isWeak ? 'Focus' : isStrong ? 'Strong' : 'Review';

      sessions.push({
        time: formatTime(currentHour, currentMinute),
        subject: sub,
        duration: `${dur} min`,
        type, typeLabel
      });

      // advance time
      currentMinute += dur;
      currentHour   += Math.floor(currentMinute / 60);
      currentMinute  = currentMinute % 60;

      // Add break (except after last subject)
      if (idx < daySubjects.length - 1 && remaining > breakMins) {
        sessions.push({
          time: formatTime(currentHour, currentMinute),
          subject: '☕ Break',
          duration: `${breakMins} min`,
          type: 'break', typeLabel: 'Break'
        });
        currentMinute += breakMins;
        currentHour   += Math.floor(currentMinute / 60);
        currentMinute  = currentMinute % 60;
      }
    });

    dailyPlan.push({ day: d, sessions });
  }

  state.planData = {
    userName: state.userName, degree, allSubjects: uniqueSubjects,
    weakList, strongList, level, hours, timeSlot,
    studyStyle, days, targetMarks, dailyPlan
  };

  renderOutput(state.planData);
  showSection('planOutput');
  showToast('🎉 Your study plan is ready!');
}

function rotateArr(arr, by) {
  if (!arr.length) return arr;
  const n = by % arr.length;
  return [...arr.slice(n), ...arr.slice(0, n)];
}

function distributeTime(subjects, weakList, totalMinutes) {
  if (!subjects.length) return [];
  // Weak subjects get weight 1.5, others 1.0
  const weights = subjects.map(s =>
    weakList.some(w => w.toLowerCase() === s.toLowerCase()) ? 1.5 : 1.0
  );
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => Math.max(30, Math.round((w / totalWeight) * totalMinutes / 10) * 10));
}

/* ════════════════════ RENDER OUTPUT ════════════════════ */
function renderOutput(data) {
  // Greeting
  const greet = data.userName
    ? `Here's your personalized plan, <strong>${data.userName}</strong>! 🚀`
    : 'Here is your AI-generated study plan!';
  document.getElementById('outputGreeting').innerHTML = greet;

  // Summary Cards
  const sc = document.getElementById('summaryCards');
  sc.innerHTML = `
    <div class="s-card">
      <div class="s-card-icon c1"><i class="fas fa-graduation-cap"></i></div>
      <div class="s-card-info"><label>Program</label><span>${data.degree || 'General'}</span></div>
    </div>
    <div class="s-card">
      <div class="s-card-icon c2"><i class="fas fa-book-open"></i></div>
      <div class="s-card-info"><label>Subjects</label><span>${data.allSubjects.length} Subjects</span></div>
    </div>
    <div class="s-card">
      <div class="s-card-icon c3"><i class="fas fa-signal"></i></div>
      <div class="s-card-info"><label>Level</label><span>${data.level}</span></div>
    </div>
    <div class="s-card">
      <div class="s-card-icon c4"><i class="fas fa-clock"></i></div>
      <div class="s-card-info"><label>Daily Hours</label><span>${data.hours}h / day</span></div>
    </div>
    <div class="s-card">
      <div class="s-card-icon c2"><i class="fas fa-calendar"></i></div>
      <div class="s-card-info"><label>Duration</label><span>${data.days} Days</span></div>
    </div>
    <div class="s-card">
      <div class="s-card-icon c4"><i class="fas fa-bullseye"></i></div>
      <div class="s-card-info"><label>Target</label><span>${data.targetMarks}%+</span></div>
    </div>
    ${data.weakList.length ? `
    <div class="s-card">
      <div class="s-card-icon c5"><i class="fas fa-exclamation-circle"></i></div>
      <div class="s-card-info"><label>Weak Areas</label><span>${data.weakList.join(', ')}</span></div>
    </div>` : ''}
    ${data.strongList.length ? `
    <div class="s-card">
      <div class="s-card-icon c4"><i class="fas fa-star"></i></div>
      <div class="s-card-info"><label>Strong Areas</label><span>${data.strongList.join(', ')}</span></div>
    </div>` : ''}
  `;

  // Motivation
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  document.getElementById('motivationQuote').textContent = q.text;
  document.getElementById('quoteAuthor').textContent = `— ${q.author}`;

  // Daily Plan
  const dp = document.getElementById('dailyPlan');
  dp.innerHTML = '';
  data.dailyPlan.forEach(dayObj => {
    const card = document.createElement('div');
    card.className = 'day-card';
    const totalStudy = dayObj.sessions
      .filter(s => s.type !== 'break')
      .reduce((acc, s) => acc + parseInt(s.duration), 0);
    card.innerHTML = `
      <div class="day-header" onclick="toggleDay(${dayObj.day})">
        <div class="day-label">
          <span class="day-num">Day ${dayObj.day}</span>
          ${getDayName(dayObj.day)}
        </div>
        <div class="day-toggle">
          <span>${totalStudy} min study</span>
          <i class="fas fa-chevron-down" id="chev${dayObj.day}" style="margin-left:.5rem"></i>
        </div>
      </div>
      <div class="day-body" id="daybody${dayObj.day}">
        ${dayObj.sessions.map(s => `
          <div class="session-row">
            <span class="session-time">${s.time}</span>
            <span class="session-subject">${s.subject}</span>
            <span class="session-dur">${s.duration}</span>
            <span class="session-type ${s.type}">${s.typeLabel}</span>
          </div>
        `).join('')}
      </div>
    `;
    dp.appendChild(card);
  });

  // Progress Tracker
  renderTracker(data);
}

function getDayName(n) {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return days[(n - 1) % 7];
}

function toggleDay(day) {
  const body = document.getElementById(`daybody${day}`);
  const chev = document.getElementById(`chev${day}`);
  const hidden = body.style.display === 'none';
  body.style.display = hidden ? '' : 'none';
  chev.style.transform = hidden ? 'rotate(0deg)' : 'rotate(-90deg)';
}

function renderTracker(data) {
  const tg = document.getElementById('progressTracker');
  tg.innerHTML = '';
  state.trackerChecked = {};

  const allTasks = [];
  data.dailyPlan.forEach(dayObj => {
    dayObj.sessions.filter(s => s.type !== 'break').forEach(s => {
      const key = `d${dayObj.day}-${s.subject}`;
      allTasks.push({ key, label: `Day ${dayObj.day}: ${s.subject}`, day: dayObj.day });
    });
  });

  // Keep unique
  const seen = new Set();
  const unique = allTasks.filter(t => {
    if (seen.has(t.key)) return false;
    seen.add(t.key); return true;
  });

  unique.forEach(task => {
    state.trackerChecked[task.key] = false;
    const item = document.createElement('div');
    item.className = 'tracker-item';
    item.id = `tr-${task.key}`;
    item.innerHTML = `<i class="fas fa-circle-dot"></i> ${task.label}`;
    item.onclick = () => toggleTracker(task.key, unique.length);
    tg.appendChild(item);
  });

  document.getElementById('totalCount').textContent = unique.length;
  document.getElementById('completedCount').textContent = 0;
  document.getElementById('percentDone').textContent = '0%';
  document.getElementById('overallFill').style.width = '0%';
}

function toggleTracker(key, total) {
  state.trackerChecked[key] = !state.trackerChecked[key];
  const item = document.getElementById(`tr-${key}`);
  if (state.trackerChecked[key]) {
    item.classList.add('checked');
    item.querySelector('i').className = 'fas fa-check-circle';
  } else {
    item.classList.remove('checked');
    item.querySelector('i').className = 'fas fa-circle-dot';
  }
  const done = Object.values(state.trackerChecked).filter(Boolean).length;
  const pct  = Math.round((done / total) * 100);
  document.getElementById('completedCount').textContent = done;
  document.getElementById('percentDone').textContent = pct + '%';
  document.getElementById('overallFill').style.width = pct + '%';
  if (pct === 100) showToast('🏆 All tasks complete! Amazing work!');
}

/* ════════════════════ RESET ════════════════════ */
function resetAll() {
  // Reset state
  state.selections = {};
  state.planData   = null;
  state.trackerChecked = {};
  state.currentStep = 1;

  // Clear inputs
  ['degree','subjects','weakSubjects','strongSubjects','notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('.sel-btn').forEach(b => b.classList.remove('selected'));

  // Reset steps
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`step${i}`);
    if (el) {
      if (i === 1) el.classList.remove('hidden');
      else el.classList.add('hidden');
    }
  }
  updateProgress(1);
  showSection('planner');
  showToast('🔄 Form reset. Start fresh!');
}

/* ════════════════════ INIT ════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  showSection('home');
  updateProgress(1);

  // Highlight nav on scroll
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('topnav');
    nav.style.background = window.scrollY > 20
      ? 'rgba(6,11,23,0.92)'
      : 'rgba(6,11,23,0.72)';
  });
});
