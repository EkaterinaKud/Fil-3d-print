// Проверка подключения JavaScript для практической №3.
function reportComponents() {
  const components = document.querySelectorAll('[data-component]');
  const diagnostics = document.querySelector('[data-diagnostics]');

  console.log('FIL: найдено компонентов:', components.length);
  diagnostics.textContent = `JavaScript подключён. Компонентов: ${components.length}.`;
}

// Некоторые браузеры ограничивают localStorage при открытии файла напрямую.
function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Тема и уведомление продолжат работать до перезагрузки страницы.
  }
}

// Применяем сохранённую тему и обновляем состояние кнопки.
function initTheme() {
  const page = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');

  function setTheme(theme) {
    const isDark = theme === 'dark';
    page.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(isDark));

    if (isDark) {
      button.setAttribute('aria-label', 'Включить светлую тему');
    } else {
      button.setAttribute('aria-label', 'Включить тёмную тему');
    }
  }

  if (readPreference('fil-theme') === 'dark') {
    setTheme('dark');
  }

  button.addEventListener('click', () => {
    let nextTheme = 'light';

    if (page.dataset.theme === 'light') {
      nextTheme = 'dark';
    }

    setTheme(nextTheme);
    savePreference('fil-theme', nextTheme);
  });
}

// Скрываем шапку при прокрутке вниз и возвращаем при прокрутке вверх.
function initHeader() {
  const header = document.querySelector('.site-header');
  let previousScroll = Math.max(0, window.scrollY);

  window.addEventListener('scroll', () => {
    const scroll = Math.max(0, window.scrollY);

    if (scroll <= header.offsetHeight || scroll < previousScroll) {
      header.classList.remove('is-scrolled-down');
    } else if (scroll > previousScroll) {
      header.classList.add('is-scrolled-down');
    }

    previousScroll = scroll;
  }, { passive: true });
}

// Управляем мобильным меню и возвращаем фокус при закрытии клавишей Esc.
function initMobileMenu() {
  const button = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  const contacts = menu.querySelector('[data-contacts-menu]');
  const desktop = window.matchMedia('(min-width: 1024px)');

  function setMenuOpen(isOpen) {
    menu.hidden = !isOpen;
    if (!isOpen) contacts.open = false;
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  }

  button.addEventListener('click', () => {
    setMenuOpen(menu.hidden);
  });

  menu.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
      const section = document.querySelector(link.hash);
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !menu.hidden) {
      setMenuOpen(false);
      button.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  desktop.addEventListener('change', () => {
    if (desktop.matches) {
      setMenuOpen(false);
    }
  });
}

// Закрываем список контактов при выборе ссылки, клике снаружи или нажатии Esc.
function initContactMenus() {
  const menus = document.querySelectorAll('[data-contacts-menu]');
  const desktopMenu = document.querySelector('.desktop-nav [data-contacts-menu]');

  desktopMenu.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      desktopMenu.open = false;
      const section = document.querySelector(link.hash);
      section.setAttribute('tabindex', '-1');
      section.focus({ preventScroll: true });
    });
  });

  menus.forEach((menu) => {
    const toggle = menu.querySelector('summary');
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        event.preventDefault();
        menu.open = false;
        toggle.focus();
      }
    });
  });

  document.addEventListener('click', (event) => {
    menus.forEach((menu) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  });

  window.matchMedia('(min-width: 1024px)').addEventListener('change', () => {
    desktopMenu.open = false;
  });
}

// Открываем окно работы или отзыва и восстанавливаем фокус после закрытия.
function initDialogs() {
  const dialogs = document.querySelectorAll('dialog');
  let opener = null;

  function openDialog(dialog, button) {
    opener = button;
    dialog.showModal();
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-open]');

    if (!button) {
      return;
    }

    const dialog = document.getElementById(button.dataset.open);

    if (dialog.id === 'review-dialog') {
      const review = button.closest('.review');
      dialog.querySelector('h2').textContent = review.querySelector('h3').textContent;
      dialog.querySelector('[data-dialog-review-type]').textContent = review.querySelector('.review-type').textContent;
      dialog.querySelector('[data-dialog-review-text]').textContent = review.querySelector('[data-review-full]').textContent;
      dialog.querySelector('[data-dialog-review-date]').textContent = review.querySelector('.review-footer span').textContent;
    }

    openDialog(dialog, button);
  });

  dialogs.forEach((dialog) => {
    const closeButton = dialog.querySelector('[data-dialog-close]');
    const links = dialog.querySelectorAll('a[href^="#"]');
    let destination = null;

    closeButton.addEventListener('click', () => {
      dialog.close();
    });

    links.forEach((link) => {
      link.addEventListener('click', () => {
        destination = document.querySelector(link.hash);
        dialog.close();
      });
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
          dialog.close();
        }
      }
    });

    dialog.addEventListener('close', () => {
      if (destination) {
        destination.setAttribute('tabindex', '-1');
        destination.focus({ preventScroll: true });
        destination = null;
      } else if (opener) {
        opener.focus({ preventScroll: true });
      }

      opener = null;
    });
  });

}

// Раскрываем один ответ FAQ за раз и обновляем aria-expanded.
function initAccordion() {
  const buttons = document.querySelectorAll('[data-accordion]');

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const willOpen = button.getAttribute('aria-expanded') === 'false';

      buttons.forEach((item) => {
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        const card = item.closest('.faq-item');

        if (item === button && willOpen) {
          item.setAttribute('aria-expanded', 'true');
          card.classList.add('is-open');
          panel.inert = false;
        } else {
          item.setAttribute('aria-expanded', 'false');
          card.classList.remove('is-open');
          panel.inert = true;
        }
      });
    });
  });
}

// Раскрываем плитку услуг по наведению мыши или по явному нажатию.
function initServices() {
  const grid = document.querySelector('[data-component="services"]');
  const buttons = grid.querySelectorAll('[data-service]');
  let openedButton = null;
  let openedByHover = false;

  function showService(selectedButton) {
    buttons.forEach((button) => {
      const open = button === selectedButton;
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      const card = button.closest('.service');
      button.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;

      if (open) {
        card.classList.add('is-open');
      } else {
        card.classList.remove('is-open');
      }
    });

    openedButton = selectedButton;
  }

  grid.addEventListener('focusin', (event) => {
    if (openedButton && event.target !== openedButton) {
      showService(null);
      openedByHover = false;
    }
  });

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button === openedButton && !openedByHover) {
        showService(null);
      } else {
        showService(button);
      }

      openedByHover = false;
    });

    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && openedButton !== button &&
          (!openedButton || openedByHover) && window.matchMedia('(hover: hover)').matches) {
        openedByHover = true;
        showService(button);
      }
    });

    button.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && openedButton) {
        showService(null);
        openedByHover = false;
      }
    });
  });

  grid.addEventListener('pointerleave', () => {
    if (openedByHover && !grid.contains(document.activeElement)) {
      showService(null);
      openedByHover = false;
    }
  });
}

// Перелистываем баннеры стрелками, точками, клавиатурой и свайпом.
function initSlider() {
  const slider = document.querySelector('[data-component="slider"]');
  const slides = slider.querySelectorAll('[data-slide]');
  const arrows = slider.querySelectorAll('[data-slide-step]');
  const dots = slider.querySelectorAll('[data-slide-to]');
  const counter = slider.querySelector('[data-slide-count]');
  let index = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let singleTouch = false;
  let slideAnimations = [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showSlide(nextIndex) {
    const previousIndex = index;
    const outgoing = slides[previousIndex];
    const focusWasOnSlide = document.activeElement === outgoing;

    if (nextIndex < 0) {
      index = slides.length - 1;
    } else if (nextIndex >= slides.length) {
      index = 0;
    } else {
      index = nextIndex;
    }

    if (index === previousIndex) {
      return;
    }

    slideAnimations.forEach((animation) => {
      animation.cancel();
    });
    slides.forEach((slide) => {
      slide.classList.remove('is-leaving');
    });

    for (let i = 0; i < slides.length; i++) {
      if (i === index) {
        slides[i].inert = false;
        slides[i].classList.add('is-active');
        dots[i].classList.add('is-active');
        dots[i].setAttribute('aria-current', 'true');
      } else {
        slides[i].inert = true;
        slides[i].classList.remove('is-active');
        dots[i].classList.remove('is-active');
        dots[i].removeAttribute('aria-current');
      }
    }

    if (focusWasOnSlide) {
      slides[index].focus({ preventScroll: true });
    }

    if (!reducedMotion.matches) {
      const direction = nextIndex > previousIndex ? 1 : -1;
      const duration = { duration: 420, easing: 'cubic-bezier(.25,.65,.3,1)' };
      outgoing.classList.add('is-leaving');
      const exitAnimation = outgoing.animate([
        { transform: 'translateX(0)' },
        { transform: `translateX(${-direction * 100}%)` }
      ], duration);
      const enterAnimation = slides[index].animate([
        { transform: `translateX(${direction * 100}%)` },
        { transform: 'translateX(0)' }
      ], duration);

      exitAnimation.addEventListener('finish', () => {
        outgoing.classList.remove('is-leaving');
      });
      slideAnimations = [exitAnimation, enterAnimation];
    }

    const current = String(index + 1).padStart(2, '0');
    const total = String(slides.length).padStart(2, '0');
    counter.textContent = `${current} / ${total}`;
  }

  arrows.forEach((button) => {
    button.addEventListener('click', () => {
      showSlide(index + Number(button.dataset.slideStep));
    });
  });

  dots.forEach((button) => {
    button.addEventListener('click', () => {
      showSlide(Number(button.dataset.slideTo));
    });
  });

  slider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(index + 1);
    }
  });

  slider.addEventListener('touchstart', (event) => {
    singleTouch = event.touches.length === 1;
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });

  slider.addEventListener('touchend', (event) => {
    if (!singleTouch) {
      return;
    }

    singleTouch = false;
    const distanceX = event.changedTouches[0].clientX - touchStartX;
    const distanceY = event.changedTouches[0].clientY - touchStartY;

    if (Math.abs(distanceX) > 40 && Math.abs(distanceX) > Math.abs(distanceY)) {
      event.preventDefault();
      if (distanceX < 0) {
        showSlide(index + 1);
      } else {
        showSlide(index - 1);
      }
    } else if (Math.abs(distanceX) < 8 && Math.abs(distanceY) < 8) {
      const link = event.target.closest('[data-slide].is-active');

      if (link) {
        event.preventDefault();
        link.click();
      }
    }
  }, { passive: false });
}

// Прокручиваем работы и отзывы по кругу, с паузой при взаимодействии.
function initCarousels() {
  const carousels = document.querySelectorAll('[data-component="carousel"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  carousels.forEach((carousel) => {
    const cards = Array.from(carousel.children);
    const first = cards[0];
    const last = cards[cards.length - 1];
    let lastFrame = 0;
    let position = 0;
    let resumeAt = 0;
    let dragging = false;

    // Копии продолжают визуальную ленту. Фокус получает исходная карточка.
    function makeCopy(card, index) {
      const copy = card.cloneNode(true);
      const copyButton = copy.matches('button') ? copy : copy.querySelector('button');
      const target = document.createElement('span');
      target.className = copyButton.className;
      target.textContent = copyButton.textContent;
      target.dataset.carouselCopy = index;

      if (copyButton === copy) {
        target.setAttribute('aria-hidden', 'true');
        return target;
      }

      copyButton.replaceWith(target);
      copy.setAttribute('aria-hidden', 'true');
      return copy;
    }

    cards.forEach((card, index) => {
      first.before(makeCopy(card, index));
      carousel.append(makeCopy(card, index));
    });

    carousel.addEventListener('click', (event) => {
      const proxy = event.target.closest('[data-carousel-copy]');

      if (proxy) {
        const card = cards[Number(proxy.dataset.carouselCopy)];
        const button = card.matches('button') ? card : card.querySelector('button');
        carousel.scrollLeft = card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2;
        position = carousel.scrollLeft;
        button.click();
      }
    });

    function adjustPosition() {
      const groupWidth = last.nextElementSibling.offsetLeft - first.offsetLeft;
      const start = first.offsetLeft - carousel.clientWidth / 2 + first.offsetWidth / 2;
      if (carousel.scrollLeft < start - 1) {
        carousel.scrollLeft += groupWidth;
      } else if (carousel.scrollLeft >= start + groupWidth) {
        carousel.scrollLeft -= groupWidth;
      }
      position = carousel.scrollLeft;
    }

    function showInitialCards() {
      const card = cards[1];
      carousel.scrollLeft = card.offsetLeft - Math.max(0, (carousel.clientWidth - card.offsetWidth) / 2);
      position = carousel.scrollLeft;
    }

    function moveCarousel(time) {
      if (lastFrame && !reducedMotion.matches && !dragging && time > resumeAt &&
          !carousel.matches(':hover, :focus-within') && !document.querySelector('dialog[open]')) {
        position += Math.min(time - lastFrame, 32) * 0.024;
        carousel.scrollLeft = Math.floor(position);

        const groupWidth = last.nextElementSibling.offsetLeft - first.offsetLeft;
        const start = first.offsetLeft - carousel.clientWidth / 2 + first.offsetWidth / 2;
        if (carousel.scrollLeft >= start + groupWidth) {
          adjustPosition();
        }
      } else {
        position = carousel.scrollLeft;
      }

      lastFrame = time;
      requestAnimationFrame(moveCarousel);
    }

    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const step = cards[1].offsetLeft - first.offsetLeft;

        if (event.key === 'ArrowLeft') {
          carousel.scrollLeft -= step;
        } else {
          carousel.scrollLeft += step;
        }

        adjustPosition();
      }
    });

    carousel.addEventListener('pointerdown', () => {
      dragging = true;
    });

    window.addEventListener('pointerup', () => {
      if (dragging) {
        dragging = false;
        resumeAt = performance.now() + 1500;
      }
    });

    carousel.addEventListener('pointercancel', () => {
      dragging = false;
      resumeAt = performance.now() + 1500;
    });

    carousel.addEventListener('wheel', (event) => {
      if (event.deltaX !== 0) {
        resumeAt = performance.now() + 1500;
      }
    }, { passive: true });

    carousel.addEventListener('scroll', () => {
      if (dragging || performance.now() < resumeAt) {
        adjustPosition();
      }
    }, { passive: true });

    window.addEventListener('resize', showInitialCards);
    showInitialCards();
    requestAnimationFrame(moveCarousel);
  });
}

// Повторяем фразы, пока обе половины бегущей строки не заполнят экран.
function initTicker() {
  const ticker = document.querySelector('.ticker');
  const track = ticker.querySelector('.ticker-track');
  const group = track.querySelector('.ticker-group');
  const phrase = group.firstElementChild;
  const secondGroup = group.cloneNode(false);
  secondGroup.setAttribute('aria-hidden', 'true');
  track.append(secondGroup);
  let repetitions = 0;

  function fillTicker() {
    const phraseWidth = phrase.getBoundingClientRect().width;
    if (!phraseWidth) {
      return;
    }

    const needed = Math.ceil(ticker.clientWidth / phraseWidth);
    track.style.setProperty('--ticker-duration', `${phraseWidth * needed / 49}s`);

    if (repetitions === needed) {
      return;
    }

    repetitions = needed;
    group.replaceChildren(phrase);
    secondGroup.replaceChildren();

    for (let i = 0; i < repetitions; i++) {
      if (i > 0) {
        const copy = phrase.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        group.append(copy);
      }

      secondGroup.append(phrase.cloneNode(true));
    }

    track.classList.add('is-active');
  }

  const tickerResize = new ResizeObserver(fillTicker);
  tickerResize.observe(ticker);
  tickerResize.observe(phrase);
  fillTicker();
}

// Запоминаем закрытие уведомления в хранилище браузера.
function initCookies() {
  const notice = document.querySelector('[data-component="cookie"]');
  const buttons = notice.querySelectorAll('[data-cookie-close]');
  const preference = 'fil-cookie-notice-dismissed';

  if (readPreference(preference) !== 'yes') {
    notice.hidden = false;
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      notice.hidden = true;
      savePreference(preference, 'yes');
    });
  });
}

// Проверяем поля и согласие, затем показываем ошибки или результат.
function initForm() {
  const form = document.querySelector('.contact-form');
  const nameInput = form.querySelector('#name');
  const phoneInput = form.querySelector('#phone');
  const emailInput = form.querySelector('#email');
  const taskInput = form.querySelector('#task');
  const checkbox = form.querySelector('#consent');
  const result = form.querySelector('.form-status');
  const fields = [nameInput, phoneInput, emailInput, taskInput, checkbox];

  function writeError(input, message) {
    const fieldError = document.getElementById(input.getAttribute('aria-describedby'));
    input.setAttribute('aria-invalid', String(message !== ''));
    fieldError.textContent = message;
    fieldError.classList.toggle('has-entered-value', message !== '' && input.type !== 'checkbox' && input.value.trim() !== '');
  }

  fields.forEach((input) => {
    input.addEventListener('input', () => {
      writeError(input, '');
      result.hidden = true;
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const task = taskInput.value.trim();

    fields.forEach((input) => {
      writeError(input, '');
    });

    if (name === '') {
      writeError(nameInput, 'Введите имя.');
    }

    if (phone === '') {
      writeError(phoneInput, 'Введите номер телефона.');
    }

    if (email === '') {
      writeError(emailInput, 'Введите email.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      writeError(emailInput, 'Проверьте формат email.');
    }

    if (task === '') {
      writeError(taskInput, 'Расскажите о задаче.');
    }

    if (!checkbox.checked) {
      writeError(checkbox, 'Подтвердите согласие.');
    }

    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    result.hidden = false;

    if (firstInvalid) {
      result.textContent = 'Проверьте выделенные поля.';
      firstInvalid.focus({ preventScroll: true });
    } else {
      result.textContent = `Спасибо, ${name}! Данные успешно прошли проверку.`;
    }
  });
}

// Запуск компонентов после загрузки разметки (defer в index.html).
reportComponents();
initTheme();
initHeader();
initMobileMenu();
initContactMenus();
initDialogs();
initAccordion();
initServices();
initSlider();
initCarousels();
initTicker();
initCookies();
initForm();
