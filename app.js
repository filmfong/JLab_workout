// JLab Workout — Main Application Logic

(function () {
  const STORAGE_KEY = 'jlab_workout_v2_state';
  let state = loadState();
  let timerInterval = null;
  let timerRemaining = 0;
  let sessionTimerInterval = null;
  let calcPlates = { p2: 1, p15: 1, p125: 0 };
  let modalPlates = { p2: 1, p15: 0, p125: 0 };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.currentSession) {
          if (!parsed.geminiModel || parsed.geminiModel === 'gemini-2.5-flash' || parsed.geminiModel === 'gemini-2.5-pro') {
            parsed.geminiModel = 'gemini-3.5-flash-lite';
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved state, using seed.', e);
    }
    return window.createSeedState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // --- Sound & Vibration for Timer ---
  function beepAlert() {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 280);
    } catch (_) {}
  }

  // --- Tabs ---
  function switchTab(tabName) {
    document.querySelectorAll('.tab-view').forEach((el) => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach((el) => el.classList.remove('active'));
    document.getElementById(`view-${tabName}`).classList.add('active');
    document.querySelector(`.nav-item[data-tab="${tabName}"]`).classList.add('active');

    if (tabName === 'coach') {
      scrollChatBottom();
    }
  }

  // --- Render Day Selector & Header ---
  function renderHeaderAndDays() {
    document.getElementById('streak-count').textContent = state.streak;
    const selector = document.getElementById('day-selector');
    selector.innerHTML = '';
    ['1', '2', '3', '4', '5', '6', '7'].forEach((d) => {
      const split = window.JLAB_SPLIT[d];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-pill${state.activeDay === d ? ' active' : ''}${split.isRest ? ' rest-day' : ''}`;
      btn.textContent = split.isRest ? `D${d} พัก` : `D${d}`;
      btn.addEventListener('click', () => selectDay(d));
      selector.appendChild(btn);
    });
  }

  function renderWarmup() {
    const list = document.getElementById('warmup-list');
    const prog = document.getElementById('warmup-progress');
    if (!state.warmupDone) state.warmupDone = {};
    let doneCount = 0;
    list.innerHTML = '';
    window.JLAB_WARMUP.forEach((w) => {
      const checked = !!state.warmupDone[w.id];
      if (checked) doneCount += 1;
      const label = document.createElement('label');
      label.className = 'warmup-item';
      label.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''} data-wid="${w.id}" /><span>${w.text}</span>`;
      label.querySelector('input').addEventListener('change', (e) => {
        state.warmupDone[w.id] = e.target.checked;
        saveState();
        renderWarmup();
      });
      list.appendChild(label);
    });
    prog.textContent = `${doneCount}/${window.JLAB_WARMUP.length}`;
  }

  function updateSessionElapsedUI() {
    const el = document.getElementById('session-elapsed');
    const btn = document.getElementById('btn-session-timer');
    if (!state.currentSession.startedAt) {
      el.textContent = '00:00 / 60:00';
      el.className = 'mono text-blue';
      btn.textContent = 'เริ่มจับเวลา';
      return;
    }
    const elapsedSec = Math.max(0, Math.floor((Date.now() - state.currentSession.startedAt) / 1000));
    el.textContent = `${formatClock(elapsedSec)} / 60:00`;
    el.className = elapsedSec >= 3300 ? 'mono text-spark' : 'mono text-blue';
    btn.textContent = 'รีเซ็ตเวลา';
  }

  function startSessionTimerIfNeeded() {
    if (!state.currentSession.startedAt) {
      state.currentSession.startedAt = Date.now();
      saveState();
    }
    if (!sessionTimerInterval) {
      sessionTimerInterval = setInterval(updateSessionElapsedUI, 1000);
    }
    updateSessionElapsedUI();
  }

  let focusMode = true;
  let focusIndex = 0;

  function selectDay(dayKey) {
    if (dayKey === 'mvw' && state.activeDay !== 'mvw') {
      state.mvwSourceDay = state.activeDay;
    }
    state.activeDay = dayKey;
    focusIndex = 0;
    if (state.currentSession.day !== dayKey) {
      state.currentSession = { day: dayKey, date: todayISO(), startedAt: null, logs: {} };
    }
    saveState();
    renderAll();
  }

  function getActiveSplit() {
    if (state.activeDay === 'mvw') {
      const srcDay = state.mvwSourceDay || '1';
      const srcSplit = window.JLAB_SPLIT[srcDay];
      if (srcSplit && !srcSplit.isRest) {
        return {
          code: `MVW // LIGHT DAY ${srcDay}`,
          title: `เล่นเบาๆ ของ Day ${srcDay} (จบแล้วค้าง Day ${srcDay} ไว้ซ้ำพรุ่งนี้)`,
          isRest: false,
          exercises: srcSplit.exercises.slice(0, 2).map((e) => ({
            ...e,
            defaultTarget: '2 × เบาๆ (MVW)'
          }))
        };
      }
      return window.JLAB_SPLIT.mvw;
    }
    return window.JLAB_SPLIT[state.activeDay] || window.JLAB_SPLIT['5'];
  }

  function getResolvedExercise(ex) {
    const custom = state.customExercises && state.customExercises[ex.id];
    if (!custom) return ex;
    return { ...ex, ...custom, isCustomized: true };
  }

  // --- Render Exercises ---
  function renderExercises() {
    const split = getActiveSplit();
    document.getElementById('active-day-code').textContent = split.code;
    document.getElementById('active-day-title').textContent = split.title;

    const listEl = document.getElementById('exercise-list');
    listEl.innerHTML = '';

    const totalEx = split.exercises.length;
    if (focusIndex >= totalEx) focusIndex = Math.max(0, totalEx - 1);

    const focusNav = document.getElementById('focus-nav-controls');
    const toggleFocusBtn = document.getElementById('btn-toggle-focus');
    if (focusNav && toggleFocusBtn) {
      focusNav.classList.toggle('hidden', !focusMode || totalEx <= 1);
      toggleFocusBtn.textContent = focusMode ? 'ดูทั้งหมด' : 'โหมดทีละท่า';
      document.getElementById('focus-counter').textContent = `ท่าที่ ${focusIndex + 1} / ${totalEx}`;
      document.getElementById('btn-prev-ex').disabled = focusIndex === 0;
      document.getElementById('btn-next-ex').disabled = focusIndex >= totalEx - 1;
    }

    const visibleExercises = focusMode ? [split.exercises[focusIndex]].filter(Boolean) : split.exercises;
    visibleExercises.forEach((rawEx) => {
      const ex = getResolvedExercise(rawEx);
      const last = state.lastByExercise[ex.id];
      const todayLogs = state.currentSession.logs[ex.id] || [];
      const targetText = window.calcTargetHint(ex, last);

      let lastText = 'ยังไม่มีสถิติเดิม';
      if (last && last.sets && last.sets.length) {
        const s0 = last.sets[0];
        const repsList = last.sets.map((s) => s.reps).join('/');
        const plateInfo = ex.type === 'dumbbell' && s0.plates ? ` · ${window.formatPlates(s0.plates)}` : '';
        lastText = `${last.sets.length} เซต (${repsList}${ex.unit === 'sec' ? 'วิ' : ''})${plateInfo}`;
      }

      const card = document.createElement('article');
      card.className = `ex-card${ex.weakAlert ? ' weak-alert' : ''}`;

      const setsHtml = todayLogs.length
        ? `<div class="today-sets">${todayLogs
            .map((s, idx) => {
              const p = ex.type === 'dumbbell' && s.plates ? ` @ ${window.formatPlates(s.plates)}` : '';
              const cls = s.feel === 'forearm' || s.feel === 'pain' ? 'set-pill forearm' : 'set-pill';
              return `<span class="${cls}">S${idx + 1}: ${s.reps}${ex.unit === 'sec' ? 's' : 'r'}${p}</span>`;
            })
            .join('')}</div>`
        : '';

      card.innerHTML = `
        <div class="ex-head">
          <div class="ex-name">${ex.name}</div>
          <span class="ex-badge${ex.weakAlert ? ' weak' : ''}">${ex.weakAlert ? 'WEAK LINK CARE' : ex.type.toUpperCase()}</span>
        </div>
        <div class="ex-compare">
          <div class="compare-box">
            <span class="lbl">LAST SESSION</span>
            <span class="val">${lastText}</span>
          </div>
          <div class="compare-box target">
            <span class="lbl">TODAY'S TARGET</span>
            <span class="val">${targetText}</span>
          </div>
        </div>
        <p class="ex-tip">💡 ${ex.tip}</p>
        ${ex.img ? `
          <div class="ex-photo-strip hidden" id="photos-${ex.id}">
            <div class="ex-photo-box">
              <img loading="lazy" src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ex.img}/0.jpg" alt="${ex.name} start" onerror="this.closest('.ex-photo-strip').classList.add('hidden')" />
              <span class="ex-photo-tag">START</span>
            </div>
            <div class="ex-photo-box">
              <img loading="lazy" src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ex.img}/1.jpg" alt="${ex.name} end" />
              <span class="ex-photo-tag">END</span>
            </div>
          </div>` : ''}
        ${setsHtml}
        <div class="ex-actions" style="flex-direction:column; align-items:stretch;">
          <button type="button" class="btn-primary-sm btn-log-ex btn-log-hero" data-ex-id="${ex.id}">+ บันทึกเซตนี้</button>
          <div class="ex-actions-secondary">
            ${ex.img ? `<button type="button" class="btn-outline btn-photo-ex" data-ex-id="${ex.id}">📷 รูปท่า</button>` : ''}
            <a class="btn-outline" style="text-decoration:none; display:inline-flex; align-items:center;" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' proper form')}" target="_blank" rel="noopener">▶ คลิป</a>
            <button type="button" class="btn-ghost-xs btn-copy-ex" data-ex-name="${ex.name}">📋 ก๊อปชื่อ</button>
            <button type="button" class="btn-outline btn-ask-ex" data-ex-id="${ex.id}">ถามโค้ช</button>
            <button type="button" class="btn-ghost-xs btn-swap-ex" data-ex-id="${ex.id}">ปรับท่า</button>
          </div>
        </div>
      `;

      listEl.appendChild(card);
    });

    listEl.querySelectorAll('.btn-log-ex').forEach((btn) => {
      btn.addEventListener('click', () => openLogModal(btn.dataset.exId));
    });
    listEl.querySelectorAll('.btn-photo-ex').forEach((btn) => {
      btn.addEventListener('click', () => {
        const strip = document.getElementById(`photos-${btn.dataset.exId}`);
        if (strip) strip.classList.toggle('hidden');
      });
    });
    listEl.querySelectorAll('.btn-copy-ex').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.exName);
          btn.textContent = '✓ ก๊อปแล้ว';
          setTimeout(() => { btn.textContent = '📋 ก๊อปชื่อ'; }, 1200);
        } catch (e) {}
      });
    });
    listEl.querySelectorAll('.btn-ask-ex').forEach((btn) => {
      btn.addEventListener('click', () => askCoachAboutExercise(btn.dataset.exId));
    });
    listEl.querySelectorAll('.btn-swap-ex').forEach((btn) => {
      btn.addEventListener('click', () => openSwapModal(btn.dataset.exId));
    });
  }

  // --- Modal Logic ---
  function findExerciseById(exId) {
    for (const key of Object.keys(window.JLAB_SPLIT)) {
      const found = window.JLAB_SPLIT[key].exercises.find((e) => e.id === exId);
      if (found) return getResolvedExercise(found);
    }
    return null;
  }

  function openSwapModal(exId) {
    const ex = findExerciseById(exId);
    if (!ex) return;
    document.getElementById('swap-ex-id').value = ex.id;
    document.getElementById('swap-preset').value = '';
    document.getElementById('swap-name').value = ex.name;
    document.getElementById('swap-type').value = ex.type;
    document.getElementById('swap-tip').value = ex.tip || '';
    document.getElementById('swap-modal').classList.remove('hidden');
  }

  function closeSwapModal() {
    document.getElementById('swap-modal').classList.add('hidden');
  }

  function openLogModal(exId) {
    const ex = findExerciseById(exId);
    if (!ex) return;

    document.getElementById('modal-ex-id').value = ex.id;
    document.getElementById('modal-ex-type').textContent = ex.type.toUpperCase();
    document.getElementById('modal-ex-name').textContent = ex.name;
    document.getElementById('modal-reps-label').textContent =
      ex.unit === 'sec' ? 'เวลาค้าง (วินาที)' : 'จำนวนครั้ง (Reps)';

    const todayLogs = state.currentSession.logs[ex.id] || [];
    const last = state.lastByExercise[ex.id];
    const refSet = todayLogs[todayLogs.length - 1] || (last && last.sets && last.sets[0]);

    document.getElementById('modal-reps').value = refSet ? refSet.reps : ex.unit === 'sec' ? 15 : 10;
    document.getElementById('modal-feel').value = 'solid';
    document.getElementById('modal-note').value = '';

    const plateSection = document.getElementById('modal-plate-section');
    if (ex.type === 'dumbbell') {
      plateSection.classList.remove('hidden');
      modalPlates = refSet && refSet.plates ? { ...refSet.plates } : { p2: 1, p15: 0, p125: 0 };
      renderModalPlates();
    } else {
      plateSection.classList.add('hidden');
    }

    document.getElementById('log-modal').classList.remove('hidden');
  }

  function closeLogModal() {
    document.getElementById('log-modal').classList.add('hidden');
  }

  function renderModalPlates() {
    document.getElementById('m-p2').textContent = modalPlates.p2;
    document.getElementById('m-p15').textContent = modalPlates.p15;
    document.getElementById('m-p125').textContent = modalPlates.p125;
    const barKg = parseFloat(document.getElementById('calc-bar-kg')?.value || 1) || 0;
    const sideKg = +(modalPlates.p2 * 2 + modalPlates.p15 * 1.5 + modalPlates.p125 * 1.25).toFixed(2);
    const totalKg = +(sideKg * 2 + barKg).toFixed(2);
    document.getElementById('modal-plate-summary').textContent = `${window.formatPlates(modalPlates)} · รวมแกน ${totalKg} kg`;
  }

  function saveSetFromModal(andAskCoach) {
    const exId = document.getElementById('modal-ex-id').value;
    const ex = findExerciseById(exId);
    if (!ex) return;

    const reps = Math.max(1, parseInt(document.getElementById('modal-reps').value || '1', 10));
    const feel = document.getElementById('modal-feel').value;
    const note = document.getElementById('modal-note').value.trim();

    const entry = { reps, feel, note };
    if (ex.type === 'dumbbell') {
      entry.plates = { ...modalPlates };
    }

    if (!state.currentSession.logs[exId]) {
      state.currentSession.logs[exId] = [];
    }
    state.currentSession.logs[exId].push(entry);

    // Also update lastByExercise benchmark immediately so progress is never lost
    state.lastByExercise[exId] = {
      date: todayISO(),
      sets: [...state.currentSession.logs[exId]]
    };

    saveState();
    closeLogModal();
    startSessionTimerIfNeeded();
    renderExercises();

    // Auto-start 90s rest timer on regular set
    startTimer(90, 'REST TIMER');

    if (andAskCoach) {
      const setNum = state.currentSession.logs[exId].length;
      const plateTxt = ex.type === 'dumbbell' ? ` น้ำหนัก ${window.formatPlates(entry.plates)}` : '';
      const feelMap = {
        solid: 'ฟอร์มเป๊ะ โดนกล้ามเนื้อเป้าหมาย',
        hard: 'หนักตึงกำลังดี (ใกล้หมดแรง)',
        not_hit: 'ไม่ค่อยโดนกล้ามเนื้อเป้าหมาย อยากปรับท่า',
        forearm: 'นิ้ว/Forearm ล้าก่อน',
        pain: 'เจ็บข้อ/ควรหยุด'
      };
      const prompt = `เพิ่งจบ ${ex.name} เซตที่ ${setNum}: ทำได้ ${reps}${ex.unit === 'sec' ? ' วินาที' : ' ครั้ง'}${plateTxt} อาการ: ${feelMap[feel]}${note ? ` (${note})` : ''} — เซตต่อไปหรือท่าต่อไปควรทำยังไงครับ?`;
      switchTab('coach');
      sendChatMessage(prompt);
    }
  }

  // --- Finish Session ---
  function finishSession() {
    const logs = state.currentSession.logs;
    const keys = Object.keys(logs);
    if (keys.length === 0) {
      alert('ยังไม่ได้บันทึกเซตในเซสชันนี้เลยครับ');
      return;
    }

    const summaryParts = keys.map((exId) => {
      const ex = findExerciseById(exId);
      const sets = logs[exId];
      const first = sets[0];
      const plateStr = ex && ex.type === 'dumbbell' && first.plates ? ` (${window.formatPlates(first.plates)})` : '';
      return `${ex ? ex.name : exId}: ${sets.length} เซต [${sets.map((s) => s.reps).join('/')}]${plateStr}`;
    });

    const today = todayISO();
    if (state.lastSessionDate !== today) {
      state.streak += 1;
      state.lastSessionDate = today;
    }

    state.history.unshift({
      id: `sess_${Date.now()}`,
      date: today,
      day: state.activeDay,
      summary: summaryParts.join(' · '),
      logsCount: keys.reduce((acc, k) => acc + logs[k].length, 0)
    });

    if (state.activeDay === 'mvw' && state.mvwSourceDay) {
      state.activeDay = state.mvwSourceDay;
    }
    state.currentSession = { day: state.activeDay, date: today, startedAt: null, logs: {} };
    saveState();
    renderAll();
    alert('บันทึกเซสชันเรียบร้อย! Streak ปัจจุบัน: ' + state.streak + ' วัน');
  }

  // --- Timer ---
  function formatClock(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer(seconds, label) {
    clearInterval(timerInterval);
    timerRemaining = seconds;
    const clockEl = document.getElementById('timer-clock');
    document.getElementById('timer-mode-label').textContent = label;
    document.getElementById('btn-timer-stop').classList.remove('hidden');
    clockEl.classList.add('running');
    clockEl.textContent = formatClock(timerRemaining);

    timerInterval = setInterval(() => {
      timerRemaining -= 1;
      clockEl.textContent = formatClock(Math.max(0, timerRemaining));
      if (timerRemaining <= 0) {
        stopTimer();
        beepAlert();
      }
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById('timer-clock').classList.remove('running');
    document.getElementById('btn-timer-stop').classList.add('hidden');
  }

  // --- Gemini AI Coach & Fallback ---
  function updateAiBadge() {
    const badge = document.getElementById('ai-connection-badge');
    if (state.geminiKey && state.geminiKey.trim().length > 10) {
      badge.textContent = `Gemini Connected (${state.geminiModel})`;
      badge.className = 'status-pill online';
    } else {
      badge.textContent = 'Offline Rule Mode (ใส่ API Key ใน Setup เพื่อเปิด AI)';
      badge.className = 'status-pill offline';
    }
  }

  function buildWorkoutContextText() {
    const split = getActiveSplit();
    const todayLines = split.exercises.map((ex) => {
      const todaySets = state.currentSession.logs[ex.id] || [];
      const last = state.lastByExercise[ex.id];
      const todayStr = todaySets.length
        ? todaySets.map((s, i) => `S${i + 1}:${s.reps}${ex.unit === 'sec' ? 's' : 'r'}${s.plates ? ' ' + window.formatPlates(s.plates) : ''} [${s.feel}]`).join(', ')
        : 'ยังไม่เริ่ม';
      const lastStr = last && last.sets
        ? last.sets.map((s) => `${s.reps}${ex.unit === 'sec' ? 's' : 'r'}${s.plates ? ' ' + window.formatPlates(s.plates) : ''}`).join('/')
        : 'ไม่มีข้อมูลเดิม';
      return `- ${ex.name}: วันนี้=[${todayStr}] | รอบก่อน=[${lastStr}]`;
    });

    return `สถานะปัจจุบัน (${todayISO()}): กำลังเล่น ${split.code} (${split.title}), Streak ${state.streak} วัน\n${todayLines.join('\n')}`;
  }

  function localFallbackReply(userText) {
    const t = userText.toLowerCase();
    if (t.includes('ไม่โดน') || t.includes('ปรับท่า') || t.includes('power tower') || t.includes('นิ้ว') || t.includes('forearm')) {
      return '🛑 ถ้านิ้วล้าก่อนหรือเล่นบน Power Tower แล้วไม่โดนหลัง:\n1) กดปุ่ม "ปรับท่า" บนการ์ดท่านั้น แล้วเปลี่ยนเป็น Chest-Supported Incline Row (นอนคว่ำบนม้านั่งเอียง) หรือ Single-Arm DB Row (ค้ำม้านั่ง) ได้เลยครับ — โดนหลังล้วนๆ ไม่โหลดนิ้ว!\n2) ท่าท้องบนบาร์เปลี่ยนเป็น Captain\'s Chair (ค้ำศอก) แทนได้ทันทีครับ';
    }
    if (t.includes('ขยับวันพัก') || t.includes('เหนื่อย') || t.includes('เลื่อน')) {
      return '🔄 ขยับวันพักได้เลยครับ! กดเลือก D4 พัก หรือ D7 พัก ด้านบนวันนี้ แล้วค่อยกลับมาต่อคิววันเดิมพรุ่งนี้ หรือถ้าอยากขยับ 5 นาทีไม่ให้เสียจังหวะ กดปุ่ม 5m MVW มุมขวาบนได้เลยครับ';
    }
    if (t.includes('1 ชม') || t.includes('ชั่วโมง') || t.includes('เวลา')) {
      return '⏱️ เพื่อคุมให้จบใน 60 นาที: วอร์มอัพ 5-7 นาที + ตัดท่าหลักเหลือท่าละ 3 เซต พัก 60-75 วินาที และจับคู่ท่าแขน/ไหล่เป็น Superset ครับ';
    }
    if (t.includes('mvw') || t.includes('5 นาที')) {
      return '⚡ เปิดโหมด 5m MVW มุมขวาบนได้เลยครับ: Push-ups 2×10 + Yellow Band Rows 2×15 + R-Gripper 2×12 วิ/ข้าง จบใน 5 นาที!';
    }
    return 'รับทราบครับ! กด "+ บันทึกเซต" เพื่อเก็บสถิติ หรือกด "ปรับท่า" เพื่อเปลี่ยนเป็นท่าที่โดนกล้ามเนื้อที่สุด (ใส่ Gemini API Key ใน Setup เพื่อคุยปรับแผนแบบ AI เต็มรูปแบบครับ)';
  }

  async function callGeminiAPI(userText) {
    const apiKey = (state.geminiKey || '').trim();
    if (!apiKey) {
      return localFallbackReply(userText);
    }

    const model = state.geminiModel || 'gemini-3.5-flash-lite';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    // Build valid alternating user/model turns ending with 'user' (exclude loading placeholder)
    const rawTurns = state.chatHistory
      .filter((m) => m.text && m.text !== 'กำลังประเมินข้อมูล...' && !m.text.startsWith('⚠️ เชื่อมต่อ Gemini ไม่สำเร็จ'))
      .slice(-10)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

    // Ensure first turn is 'user'
    while (rawTurns.length > 0 && rawTurns[0].role !== 'user') {
      rawTurns.shift();
    }

    // Merge consecutive same-role turns so user/model strictly alternate
    const recentMsgs = [];
    for (const turn of rawTurns) {
      const prev = recentMsgs[recentMsgs.length - 1];
      if (prev && prev.role === turn.role) {
        prev.parts[0].text += '\n' + turn.parts[0].text;
      } else {
        recentMsgs.push(turn);
      }
    }

    // Ensure last turn is 'user'
    if (recentMsgs.length === 0 || recentMsgs[recentMsgs.length - 1].role !== 'user') {
      recentMsgs.push({ role: 'user', parts: [{ text: userText }] });
    }

    const payload = {
      systemInstruction: {
        parts: [{ text: `${window.JLAB_COACH_PROMPT}\n\n--- LIVE WORKOUT CONTEXT ---\n${buildWorkoutContextText()}` }]
      },
      contents: recentMsgs,
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 500
      }
    };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || 'โค้ชไม่ได้รับข้อความตอบกลับ ลองถามใหม่อีกครั้งครับ';
    } catch (err) {
      return `⚠️ เชื่อมต่อ Gemini ไม่สำเร็จ (${err.message})\n\n[Fallback]: ${localFallbackReply(userText)}`;
    }
  }

  async function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean) return;

    state.chatHistory.push({ role: 'user', text: clean });
    saveState();
    renderChat();

    const loadingMsg = { role: 'coach', text: 'กำลังประเมินข้อมูล...' };
    state.chatHistory.push(loadingMsg);
    renderChat();

    const reply = await callGeminiAPI(clean);
    state.chatHistory[state.chatHistory.length - 1] = { role: 'coach', text: reply };
    saveState();
    renderChat();
  }

  function askCoachAboutExercise(exId) {
    const ex = findExerciseById(exId);
    if (!ex) return;
    switchTab('coach');
    sendChatMessage(`ช่วยแนะนำเป้าหมายและฟอร์มของท่า ${ex.name} วันนี้หน่อยครับ (เทียบกับสถิติล่าสุดให้ด้วย)`);
  }

  function renderChat() {
    const container = document.getElementById('chat-messages');
    container.innerHTML = '';
    state.chatHistory.forEach((m) => {
      const div = document.createElement('div');
      div.className = `msg ${m.role === 'user' ? 'user' : 'coach'}`;
      div.textContent = m.text;
      container.appendChild(div);
    });
    scrollChatBottom();
  }

  function scrollChatBottom() {
    const container = document.getElementById('chat-messages');
    container.scrollTop = container.scrollHeight;
  }

  // --- History & Plate Builder ---
  function renderCalcPlates() {
    document.getElementById('calc-p2').textContent = calcPlates.p2;
    document.getElementById('calc-p15').textContent = calcPlates.p15;
    document.getElementById('calc-p125').textContent = calcPlates.p125;
    const barKg = parseFloat(document.getElementById('calc-bar-kg')?.value || 1) || 0;
    const sideKg = +(calcPlates.p2 * 2 + calcPlates.p15 * 1.5 + calcPlates.p125 * 1.25).toFixed(2);
    const totalKg = +(sideKg * 2 + barKg).toFixed(2);
    document.getElementById('calc-total').textContent = `${window.formatPlates(calcPlates)} · รวมแกน ${totalKg} kg`;
  }

  function solveAndApplyCalc() {
    const target = parseFloat(document.getElementById('calc-target-kg').value || 0);
    const bar = parseFloat(document.getElementById('calc-bar-kg').value || 0);
    const solved = window.solvePlates(target, bar);
    calcPlates = { p2: solved.p2, p15: solved.p15, p125: solved.p125 };
    renderCalcPlates();
  }

  function renderHistory() {
    const list = document.getElementById('history-list');
    if (!state.history.length) {
      list.innerHTML = '<p class="muted-sm">ยังไม่มีประวัติเซสชันที่จบแล้ว</p>';
      return;
    }
    list.innerHTML = state.history
      .map(
        (h) => `
      <div class="history-item">
        <div class="history-item-head">
          <span class="mono">${h.date} · DAY ${h.day}</span>
          <span class="mono">${h.logsCount} sets</span>
        </div>
        <div class="history-item-body">${h.summary}</div>
      </div>`
      )
      .join('');
  }

  function renderAll() {
    renderHeaderAndDays();
    renderWarmup();
    updateSessionElapsedUI();
    renderExercises();
    renderChat();
    renderHistory();
    renderCalcPlates();
    updateAiBadge();
    document.getElementById('gemini-key-input').value = state.geminiKey || '';
    document.getElementById('gemini-model-select').value = state.geminiModel || 'gemini-3.5-flash-lite';
  }

  // --- Event Bindings ---
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('btn-mvw').addEventListener('click', () => selectDay('mvw'));
    document.getElementById('btn-prev-ex').addEventListener('click', () => {
      if (focusIndex > 0) { focusIndex--; renderExercises(); }
    });
    document.getElementById('btn-next-ex').addEventListener('click', () => {
      const split = getActiveSplit();
      if (focusIndex < split.exercises.length - 1) { focusIndex++; renderExercises(); }
    });
    document.getElementById('btn-toggle-focus').addEventListener('click', () => {
      focusMode = !focusMode;
      renderExercises();
    });
    document.getElementById('btn-finish-session').addEventListener('click', finishSession);
    document.getElementById('btn-session-timer').addEventListener('click', () => {
      if (state.currentSession.startedAt) {
        state.currentSession.startedAt = null;
        clearInterval(sessionTimerInterval);
        sessionTimerInterval = null;
        saveState();
        updateSessionElapsedUI();
      } else {
        startSessionTimerIfNeeded();
      }
    });

    // Swap Exercise Modal
    document.getElementById('btn-close-swap').addEventListener('click', closeSwapModal);
    document.getElementById('swap-backdrop').addEventListener('click', closeSwapModal);
    document.getElementById('swap-preset').addEventListener('change', (e) => {
      if (!e.target.value) return;
      const [name, type, tip] = e.target.value.split('|');
      document.getElementById('swap-name').value = name;
      document.getElementById('swap-type').value = type;
      document.getElementById('swap-tip').value = tip;
    });
    document.getElementById('swap-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const exId = document.getElementById('swap-ex-id').value;
      if (!state.customExercises) state.customExercises = {};
      state.customExercises[exId] = {
        name: document.getElementById('swap-name').value.trim(),
        type: document.getElementById('swap-type').value,
        tip: document.getElementById('swap-tip').value.trim()
      };
      saveState();
      closeSwapModal();
      renderExercises();
    });
    document.getElementById('btn-reset-ex').addEventListener('click', () => {
      const exId = document.getElementById('swap-ex-id').value;
      if (state.customExercises && state.customExercises[exId]) {
        delete state.customExercises[exId];
        saveState();
      }
      closeSwapModal();
      renderExercises();
    });

    document.querySelectorAll('.timer-controls .btn-chip[data-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = parseInt(btn.dataset.sec, 10);
        const mode = btn.dataset.timer === 'hang' ? 'ACTIVE HANG TIMER' : 'REST TIMER';
        startTimer(sec, mode);
      });
    });
    document.getElementById('btn-timer-stop').addEventListener('click', stopTimer);

    // Modal
    document.getElementById('btn-close-modal').addEventListener('click', closeLogModal);
    document.querySelector('.modal-backdrop').addEventListener('click', closeLogModal);
    document.getElementById('log-set-form').addEventListener('submit', (e) => {
      e.preventDefault();
      saveSetFromModal(false);
    });
    document.getElementById('btn-save-and-ask').addEventListener('click', () => saveSetFromModal(true));

    document.querySelectorAll('.m-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.plate === '2' ? 'p2' : btn.dataset.plate === '1.5' ? 'p15' : 'p125';
        modalPlates[key] = Math.max(0, modalPlates[key] + parseInt(btn.dataset.delta, 10));
        renderModalPlates();
      });
    });

    // Quick Calc in Setup tab
    document.getElementById('calc-target-kg').addEventListener('input', solveAndApplyCalc);
    document.getElementById('calc-bar-kg').addEventListener('input', solveAndApplyCalc);
    document.getElementById('modal-target-kg').addEventListener('input', (e) => {
      const target = parseFloat(e.target.value || 0);
      const bar = parseFloat(document.getElementById('calc-bar-kg')?.value || 1) || 0;
      const solved = window.solvePlates(target, bar);
      modalPlates = { p2: solved.p2, p15: solved.p15, p125: solved.p125 };
      renderModalPlates();
    });

    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.plate === '2' ? 'p2' : btn.dataset.plate === '1.5' ? 'p15' : 'p125';
        calcPlates[key] = Math.max(0, calcPlates[key] + parseInt(btn.dataset.delta, 10));
        renderCalcPlates();
      });
    });

    // Chat
    document.getElementById('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const val = input.value;
      input.value = '';
      sendChatMessage(val);
    });

    document.querySelectorAll('.quick-chip').forEach((btn) => {
      btn.addEventListener('click', () => sendChatMessage(btn.dataset.prompt));
    });

    document.getElementById('btn-clear-chat').addEventListener('click', () => {
      state.chatHistory = [
        { role: 'coach', text: 'เล่นได้แล้ว ถ้าไม่มาเตรียมเริ่มนับ 1 ใหม่เลย — พร้อมลุย Day ไหนบอกผมได้เลยครับ!' }
      ];
      saveState();
      renderChat();
    });

    // Settings & Backup
    document.getElementById('btn-save-key').addEventListener('click', () => {
      state.geminiKey = document.getElementById('gemini-key-input').value.trim();
      state.geminiModel = document.getElementById('gemini-model-select').value;
      saveState();
      updateAiBadge();
      alert('บันทึกการตั้งค่า Gemini API ในเครื่องเรียบร้อยแล้ว');
    });

    document.getElementById('gemini-model-select').addEventListener('change', (e) => {
      state.geminiModel = e.target.value;
      saveState();
      updateAiBadge();
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jlab_workout_backup_${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.currentSession || !parsed.lastByExercise) throw new Error('Invalid format');
          state = parsed;
          saveState();
          renderAll();
          alert('นำเข้าข้อมูลสำเร็จ!');
        } catch (err) {
          alert('ไฟล์ JSON ไม่ถูกต้อง: ' + err.message);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reset-data').addEventListener('click', () => {
      if (confirm('รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้น (Day 5 ล่าสุด)?')) {
        state = window.createSeedState();
        saveState();
        renderAll();
      }
    });
  }

  bindEvents();
  renderAll();
})();
