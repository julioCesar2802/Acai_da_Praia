document.addEventListener('DOMContentLoaded', () => {
  // 1. Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Sticky Header & Active Section Spy
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const handleScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
    let current = 'inicio';
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 140) {
        current = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 3. Mobile Drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Live Natal/RN Status (Closes at 21:00 / 9 PM)
  function updateOpenStatus() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Fortaleza',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());

      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      const mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);

      // Nordestão Ponta Negra typical operation 09:00 (540) -> 21:00 (1260)
      const isOpen = mins >= 540 && mins < 1260;
      const pill = document.getElementById('headerStatus');
      const locText = document.getElementById('locationLiveText');

      if (pill) {
        pill.classList.toggle('closed', !isOpen);
        const txt = pill.querySelector('.status-text');
        if (txt) {
          txt.textContent = isOpen ? 'Aberto · Fecha às 21h' : 'Fechado · Abre às 09h';
        }
      }
      if (locText) {
        locText.textContent = isOpen
          ? 'Aberto agora · Atendimento até as 21:00'
          : 'Fechado no momento · Atendimento diário até as 21:00';
      }
    } catch (_) {
      // Keep default text if Intl fails
    }
  }
  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);

  // 5. Catalog Filter Tabs
  const catTabs = document.querySelectorAll('.cat-tab');
  const catCards = document.querySelectorAll('.catalog-card');

  catTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      catTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const filter = tab.dataset.filter;
      catCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 6. Interactive "Monte Seu Açaí Prime" State & Live Cup Preview
  const state = {
    size: 'Copo 400ml',
    mode: 'Delivery Sem Contato',
    bases: [
      { name: 'Açaí Tradicional', color: '#4c1052' },
      { name: 'Creme de Ninho', color: '#fef3c7' }
    ],
    toppings: ['Leite em Pó', 'Confetes Coloridos', 'Granola Crocante'],
    extras: ['Leite Condensado']
  };

  function syncUI() {
    document.getElementById('sumSize').textContent = state.size;
    const modeEmoji = state.mode.includes('Delivery')
      ? '🛵 '
      : state.mode.includes('Retirada')
      ? '🚗 '
      : '🍨 ';
    document.getElementById('sumMode').textContent = modeEmoji + state.mode;

    document.getElementById('sumBases').textContent =
      state.bases.length > 0 ? state.bases.map((b) => b.name).join(' + ') : 'Açaí Tradicional';

    document.getElementById('sumToppings').textContent =
      state.toppings.length > 0 ? state.toppings.join(', ') : 'Sem acompanhamentos';

    document.getElementById('sumExtras').textContent =
      state.extras.length > 0 ? state.extras.join(', ') : 'Sem calda/extra';

    // Update Cup Layers Visually
    const c1 = state.bases[0]?.color || '#4c1052';
    const c2 = state.bases[1]?.color || c1;
    document.getElementById('cupLayer1').style.background = c1;
    document.getElementById('cupLayer2').style.background = c2;
    document.getElementById('cupLayer3').style.background = c1;
  }

  // Size clicks
  document.querySelectorAll('#sizeOptions .opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sizeOptions .opt-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.size = btn.dataset.size;
      syncUI();
    });
  });

  // Delivery mode radio clicks
  document.querySelectorAll('#modeOptions .mode-radio').forEach((label) => {
    const input = label.querySelector('input');
    input.addEventListener('change', () => {
      document.querySelectorAll('#modeOptions .mode-radio').forEach((l) => l.classList.remove('active'));
      label.classList.add('active');
      state.mode = input.value;
      syncUI();
    });
  });

  // Base selection (up to 2, minimum 1)
  document.querySelectorAll('#baseOptions .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.base;
      const color = btn.dataset.color;
      const idx = state.bases.findIndex((b) => b.name === name);

      if (idx >= 0) {
        if (state.bases.length > 1) {
          state.bases.splice(idx, 1);
          btn.classList.remove('active');
        }
      } else {
        if (state.bases.length >= 2) {
          const removed = state.bases.shift();
          document
            .querySelector(`#baseOptions .chip-btn[data-base="${removed.name}"]`)
            ?.classList.remove('active');
        }
        state.bases.push({ name, color });
        btn.classList.add('active');
      }
      syncUI();
    });
  });

  // Topping selection (up to 4)
  document.querySelectorAll('#toppingOptions .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.topping;
      const idx = state.toppings.indexOf(name);

      if (idx >= 0) {
        state.toppings.splice(idx, 1);
        btn.classList.remove('active');
      } else {
        if (state.toppings.length >= 4) {
          const removed = state.toppings.shift();
          document
            .querySelector(`#toppingOptions .chip-btn[data-topping="${removed}"]`)
            ?.classList.remove('active');
        }
        state.toppings.push(name);
        btn.classList.add('active');
      }
      syncUI();
    });
  });

  // Extras selection
  document.querySelectorAll('#extraOptions .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.extra;
      if (name === 'Sem Calda') {
        state.extras = ['Sem Calda'];
        document.querySelectorAll('#extraOptions .chip-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      } else {
        state.extras = state.extras.filter((e) => e !== 'Sem Calda');
        document.querySelector('#extraOptions .chip-btn[data-extra="Sem Calda"]')?.classList.remove('active');

        const idx = state.extras.indexOf(name);
        if (idx >= 0) {
          state.extras.splice(idx, 1);
          btn.classList.remove('active');
        } else {
          state.extras.push(name);
          btn.classList.add('active');
        }
      }
      syncUI();
    });
  });

  // Preset Quick Loader from Catalog Cards
  const presets = {
    'camadas-confete': {
      size: 'Copo 400ml',
      bases: [{ name: 'Açaí Tradicional', color: '#4c1052' }],
      toppings: ['Leite em Pó', 'Farinha Láctea', 'Confetes Coloridos'],
      extras: ['Leite Condensado']
    },
    'pote-oreo': {
      size: 'Pote / Tigela 700ml',
      bases: [
        { name: 'Açaí Tradicional', color: '#4c1052' },
        { name: 'Creme de Ovomaltine', color: '#78350f' }
      ],
      toppings: ['Biscoito Oreo', 'Chocoball', 'Confetes Coloridos'],
      extras: ['Adicional de Nutella']
    },
    'ninho-morango': {
      size: 'Copo 500ml',
      bases: [
        { name: 'Açaí Tradicional', color: '#4c1052' },
        { name: 'Creme de Ninho', color: '#fef3c7' }
      ],
      toppings: ['Leite em Pó', 'Granola Crocante', 'Banana Fresca'],
      extras: ['Calda de Morango', 'Leite Condensado']
    }
  };

  document.querySelectorAll('.btn-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = presets[btn.dataset.preset];
      if (!p) return;

      state.size = p.size;
      state.bases = [...p.bases];
      state.toppings = [...p.toppings];
      state.extras = [...p.extras];

      document.querySelectorAll('#sizeOptions .opt-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.size === state.size);
      });
      document.querySelectorAll('#baseOptions .chip-btn').forEach((b) => {
        b.classList.toggle('active', state.bases.some((x) => x.name === b.dataset.base));
      });
      document.querySelectorAll('#toppingOptions .chip-btn').forEach((b) => {
        b.classList.toggle('active', state.toppings.includes(b.dataset.topping));
      });
      document.querySelectorAll('#extraOptions .chip-btn').forEach((b) => {
        b.classList.toggle('active', state.extras.includes(b.dataset.extra));
      });

      syncUI();
      document.getElementById('montar')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Send Formatted Order to WhatsApp (84) 98735-0156
  document.getElementById('sendWhatsappBtn')?.addEventListener('click', () => {
    const note = document.getElementById('customerNote')?.value.trim();
    const lines = [
      '🍨 *NOVO PEDIDO — AÇAÍ PRIME (PONTA NEGRA)*',
      '',
      `*Modalidade:* ${state.mode}`,
      `*Tamanho:* ${state.size}`,
      `*Bases/Cremes:* ${state.bases.map((b) => b.name).join(' + ')}`,
      `*Acompanhamentos:* ${state.toppings.length ? state.toppings.join(', ') : 'Nenhum'}`,
      `*Caldas/Extras:* ${state.extras.length ? state.extras.join(', ') : 'Nenhum'}`
    ];
    if (note) {
      lines.push(`*Observação:* ${note}`);
    }
    lines.push('', 'Poderia confirmar o valor e disponibilidade, por favor?');

    const url = `https://wa.me/5584987350156?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  syncUI();

  // 7. Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }
});
