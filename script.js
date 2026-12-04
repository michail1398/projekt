(() => {
  // Runaway "No"
  const btnNo = document.getElementById('btn-no');
  const btnYes = document.getElementById('btn-yes-1');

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
    const yesRect = btnYes ? btnYes.getBoundingClientRect() : null;

    let x = pad;
    let y = pad;
    for (let i = 0; i < 20; i++) {
      x = pad + Math.random() * Math.max(0, maxX - pad);
      y = pad + Math.random() * Math.max(0, maxY - pad);
      const noRect = { left: x, top: y, right: x + b.width, bottom: y + b.height };
      const overlapsYes = yesRect && !(
        noRect.right < yesRect.left - 12 ||
        noRect.left > yesRect.right + 12 ||
        noRect.bottom < yesRect.top - 12 ||
        noRect.top > yesRect.bottom + 12
      );
      if (!overlapsYes) break;
    }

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

  const handleYes = () => {
    if (!btnYes || btnYes.disabled) return;
    if (btnNo) btnNo.style.display = 'none';
    btnYes.disabled = true;
    btnYes.innerHTML = '<span>Отлично! Печень уже празднует 🎉</span>';
    btnYes.style.cursor = 'default';
  };

  btnYes?.addEventListener('click', handleYes);
  btnYes?.addEventListener('pointerup', (e) => { e.preventDefault(); handleYes(); });
})();