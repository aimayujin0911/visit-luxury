// Header scroll state
const header = document.getElementById('siteHeader');
const onScroll = () => {
  if (window.scrollY > 40) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll
const revealTargets = document.querySelectorAll(
  '.section-head, .concept-text, .pillars li, .sig-card, .menu-row, .owner-photo, .owner-text, .faq-list details, .access-info, .access-contact'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
);
revealTargets.forEach(el => io.observe(el));

// ============ Reservation Modal ============
(function () {
  const modal = document.getElementById('bookingModal');
  if (!modal) return;
  const form = document.getElementById('bookingForm');
  const steps = Array.from(modal.querySelectorAll('.step'));
  const stepperItems = Array.from(modal.querySelectorAll('.stepper li'));
  const prevBtn = modal.querySelector('#prevBtn');
  const nextBtn = modal.querySelector('#nextBtn');
  const stepNow = modal.querySelector('#stepNow');
  const actions = modal.querySelector('#modalActions');
  const confirmList = modal.querySelector('#confirmList');
  let current = 1;
  const TOTAL = 4;

  const labels = {
    menu: 'メニュー',
    date: '希望日',
    time: '希望時間',
    alt: '第二希望',
    name: 'お名前',
    kana: 'フリガナ',
    tel: '電話番号',
    email: 'メール',
    visit: 'ご来店',
    note: 'ご要望'
  };

  const setStep = n => {
    current = n;
    steps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === n));
    stepperItems.forEach(li => {
      const k = Number(li.dataset.step);
      li.classList.toggle('active', k === n);
      li.classList.toggle('done', k < n);
    });
    prevBtn.disabled = n <= 1;
    if (n >= TOTAL) {
      nextBtn.textContent = '送信する';
    } else {
      nextBtn.textContent = '次へ';
    }
    if (stepNow) stepNow.textContent = Math.min(n, TOTAL);
    actions.style.display = n > TOTAL ? 'none' : 'flex';
  };

  const validateStep = n => {
    if (n === 1) {
      const v = form.menu.value;
      if (!v) { alert('メニューをお選びください。'); return false; }
    }
    if (n === 2) {
      if (!form.date.value) { alert('ご希望日を入力してください。'); return false; }
      if (!form.time.value) { alert('ご希望時間をお選びください。'); return false; }
    }
    if (n === 3) {
      if (!form.name.value.trim()) { alert('お名前をご入力ください。'); return false; }
      if (!form.tel.value.trim()) { alert('電話番号をご入力ください。'); return false; }
    }
    return true;
  };

  const buildConfirm = () => {
    const data = new FormData(form);
    confirmList.innerHTML = '';
    Object.keys(labels).forEach(key => {
      const val = (data.get(key) || '').toString().trim();
      if (!val) return;
      const row = document.createElement('div');
      row.innerHTML = `<dt>${labels[key]}</dt><dd>${val.replace(/</g,'&lt;')}</dd>`;
      confirmList.appendChild(row);
    });
  };

  const submitReservation = () => {
    const data = new FormData(form);
    const body = ['【VISIT ご予約】'];
    Object.keys(labels).forEach(k => {
      const v = data.get(k);
      if (v) body.push(`${labels[k]}： ${v}`);
    });
    const mail = `mailto:?subject=${encodeURIComponent('VISIT ご予約')}&body=${encodeURIComponent(body.join('\n'))}`;
    try { window.location.href = mail; } catch (_) {}
    setStep(5);
  };

  nextBtn.addEventListener('click', () => {
    if (!validateStep(current)) return;
    if (current === 3) buildConfirm();
    if (current >= TOTAL) { submitReservation(); return; }
    setStep(current + 1);
  });
  prevBtn.addEventListener('click', () => {
    if (current > 1) setStep(current - 1);
  });

  const open = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setStep(1);
  };
  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  document.querySelectorAll('[data-open-booking]').forEach(btn => {
    btn.addEventListener('click', e => { e.preventDefault(); open(); });
  });
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) close();
  });

  // Default date to tomorrow
  const dateInput = form.date;
  if (dateInput) {
    const d = new Date(); d.setDate(d.getDate() + 1);
    dateInput.min = d.toISOString().slice(0, 10);
  }
})();

// Smooth anchor offset for fixed header
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
