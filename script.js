(() => {
  const steps = Array.from(document.querySelectorAll('.step'));
  const showStep = (n) => {
    steps.forEach((s, i) => s.classList.toggle('active', i === n - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 1: runaway "No"
  const btnNo = document.getElementById('btn-no');
  const btnYes1 = document.getElementById('btn-yes-1');
  const actionsDuo = document.getElementById('actions-duo');

  const moveNoButton = () => {
    if (!btnNo) return;
    if (btnNo.parentElement !== document.body) {
      document.body.appendChild(btnNo);
    }
    btnNo.classList.add('is-running');
    const b = btnNo.getBoundingClientRect();
    const pad = 16;
    const maxX = window.innerWidth - b.width - pad;
    const maxY = window.innerHeight - b.height - pad;
    const x = pad + Math.random() * Math.max(0, maxX - pad);
    const y = pad + Math.random() * Math.max(0, maxY - pad);
    btnNo.style.left = `${x}px`;
    btnNo.style.top = `${y}px`;
  };

  const dodgeIfNear = (clientX, clientY) => {
    if (!btnNo || btnNo.style.display === 'none') return;
    const r = btnNo.getBoundingClientRect();
    if (r.width === 0) return;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dist = Math.hypot(clientX - cx, clientY - cy);
    if (dist < 140) moveNoButton();
  };

  if (btnNo) {
    document.addEventListener('pointermove', (e) => dodgeIfNear(e.clientX, e.clientY));
    btnNo.addEventListener('pointerenter', moveNoButton);
    btnNo.addEventListener('pointerdown', (e) => { e.preventDefault(); moveNoButton(); });
    btnNo.addEventListener('click', (e) => { e.preventDefault(); moveNoButton(); });
    // On small touch devices, also dodge on touchstart anywhere near
    document.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      if (t) dodgeIfNear(t.clientX, t.clientY);
    }, { passive: true });
  }

  window.addEventListener('resize', () => {
    if (!btnNo || !btnNo.classList.contains('is-running') || btnNo.style.display === 'none') return;
    const b = btnNo.getBoundingClientRect();
    const pad = 16;
    const maxX = window.innerWidth - b.width - pad;
    const maxY = window.innerHeight - b.height - pad;
    const x = Math.min(Math.max(pad, b.left), Math.max(pad, maxX));
    const y = Math.min(Math.max(pad, b.top), Math.max(pad, maxY));
    btnNo.style.left = `${x}px`;
    btnNo.style.top = `${y}px`;
  });

  btnYes1?.addEventListener('click', () => {
    if (btnNo) btnNo.style.display = 'none';
    showStep(2);
  });

  // Step 2
  document.getElementById('btn-yes-2')?.addEventListener('click', () => showStep(3));

  // Step 3
  const dateInput = document.getElementById('date-input');
  const timeInput = document.getElementById('time-input');
  const dateError = document.getElementById('date-error');
  document.getElementById('btn-date')?.addEventListener('click', () => {
    if (!dateInput.value || !timeInput.value) {
      dateError.textContent = 'Без даты и времени даже кутёж не состоится';
      dateError.classList.add('visible');
      (!dateInput.value ? dateInput : timeInput).focus();
      return;
    }
    dateError.classList.remove('visible');
    showStep(4);
  });
  [dateInput, timeInput].forEach(el => el?.addEventListener('input', () => dateError.classList.remove('visible')));

  // Step 4: multi-select food
  const foodCards = Array.from(document.querySelectorAll('.food-card'));
  const foodError = document.getElementById('food-error');
  foodCards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      const selected = card.classList.contains('selected');
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
      foodError.classList.remove('visible');
    });
    card.setAttribute('aria-pressed', 'false');
  });

  document.getElementById('btn-food')?.addEventListener('click', () => {
    const selected = foodCards.filter(c => c.classList.contains('selected')).map(c => c.dataset.food);
    if (selected.length === 0) {
      foodError.textContent = 'Выбери хоть что-нибудь, мы же не просто так собрались';
      foodError.classList.add('visible');
      return;
    }
    foodError.classList.remove('visible');

    // Final date/time
    const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
    if (dateInput.value) {
      const d = new Date(dateInput.value + 'T00:00:00');
      document.getElementById('final-date').textContent = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
    if (timeInput.value) {
      document.getElementById('final-time').textContent = timeInput.value;
    }

    // Final food chips
    const wrap = document.getElementById('final-food');
    wrap.innerHTML = '';
    selected.forEach(name => {
      const chip = document.createElement('span');
      chip.className = 'food-chip';
      chip.textContent = name;
      wrap.appendChild(chip);
    });

    // Save to localStorage
    const payload = {
      date: dateInput.value,
      time: timeInput.value,
      foods: selected,
      savedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem('date-invite-response', JSON.stringify(payload));
      const note = document.getElementById('save-note');
      if (note) note.textContent = 'Ответ записан. Отмазки больше не принимаются 🍻';
    } catch (_) {
      const note = document.getElementById('save-note');
      if (note) note.textContent = 'Браузер отказался сохранять. Даже он переживает за нас';
    }

    showStep(5);
  });
})();