/**
 * SARUNGGOYOR44 — script.js
 * Static website interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ============================================================
     1. NAVBAR SCROLL EFFECT
     ============================================================ */
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Init

  /* ============================================================
     2. MOBILE MENU (HAMBURGER)
     ============================================================ */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  let isMenuOpen = false;

  const toggleMenu = () => {
    isMenuOpen = !isMenuOpen;
    hamburger.classList.toggle('open', isMenuOpen);
    mobileMenu.classList.toggle('open', isMenuOpen);
    hamburger.setAttribute('aria-expanded', isMenuOpen);
  };

  hamburger.addEventListener('click', toggleMenu);

  // Close menu when clicking a link
  const mobileLinks = mobileMenu.querySelectorAll('a');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (isMenuOpen) toggleMenu();
    });
  });

  /* ============================================================
     3. LANGUAGE SWITCHER (ID | EN)
     ============================================================ */
  const langSwitch = document.getElementById('lang-switch');
  const langIdLabel = document.getElementById('lang-id-label');
  const langEnLabel = document.getElementById('lang-en-label');
  let currentLang = 'id';
  const CURRENT_YEAR = new Date().getFullYear();
  // Tahun copyright di footer selalu mengikuti tahun berjalan
  document.querySelectorAll('[data-id*="{year}"]').forEach(el => {
    el.textContent = el.getAttribute('data-id').replace('{year}', CURRENT_YEAR);
  });
  // Diisi oleh bagian katalog (section 5) agar filter ikut diterjemahkan
  let renderFilters = () => {};

  // Elements that have data-id and data-en attributes
  const translatableElements = document.querySelectorAll('[data-id][data-en]');

  const updateLanguage = (lang) => {
    currentLang = lang;
    
    // Update switch UI
    if (lang === 'id') {
      langIdLabel.classList.add('lang-active');
      langEnLabel.classList.remove('lang-active');
      document.documentElement.lang = 'id';
    } else {
      langIdLabel.classList.remove('lang-active');
      langEnLabel.classList.add('lang-active');
      document.documentElement.lang = 'en';
    }

    // Update texts
    translatableElements.forEach(el => {
      // For input placeholders
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = el.getAttribute(`data-${lang}`);
      } 
      // For images alt text
      else if (el.tagName === 'IMG') {
        el.alt = el.getAttribute(`data-${lang}`);
      }
      // For regular text ({year} diganti tahun berjalan)
      else {
        el.textContent = el.getAttribute(`data-${lang}`).replace('{year}', CURRENT_YEAR);
      }
    });

    // Update categories filter if generated
    renderFilters();
  };

  langSwitch.addEventListener('click', () => {
    const newLang = currentLang === 'id' ? 'en' : 'id';
    updateLanguage(newLang);
  });

  /* ============================================================
     4. HERO SLIDER
     ============================================================ */
  const slides = document.querySelectorAll('.hero__slide');
  const dotsContainer = document.getElementById('hero-dots');
  const SLIDE_DELAY = 5500; // jeda antar slide (ms)
  let currentSlide = 0;
  const slideCount = slides.length;
  let slideInterval;

  if (slideCount > 0) {
    // Generate dots
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `hero__dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    });
    
    const dots = dotsContainer.querySelectorAll('.hero__dot');

    const updateSliderUI = () => {
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
        slide.setAttribute('aria-hidden', i !== currentSlide);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    };

    const nextSlide = () => {
      currentSlide = (currentSlide + 1) % slideCount;
      updateSliderUI();
    };

    const goToSlide = (index) => {
      currentSlide = index;
      updateSliderUI();
      resetInterval();
    };

    const startInterval = () => {
      clearInterval(slideInterval);
      slideInterval = setInterval(nextSlide, SLIDE_DELAY);
    };

    const resetInterval = startInterval;

    // Pause on hover
    const heroSection = document.querySelector('.hero');
    heroSection?.addEventListener('mouseenter', () => clearInterval(slideInterval));
    heroSection?.addEventListener('mouseleave', startInterval);

    startInterval();
  }

  /* ============================================================
     5. PRODUCT CATALOG (FILTER TABS)
     ============================================================ */
  const catalogGrid = document.getElementById('catalog-grid');
  const filterContainer = document.getElementById('catalog-filters');
  const catalogCards = document.querySelectorAll('.catalog-card');
  let currentFilter = 'all';
  let categories = [];

  if (catalogGrid && filterContainer && catalogCards.length > 0) {
    // Extract unique categories from cards
    const catSet = new Set();
    catalogCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      if (cat) catSet.add(cat);
    });
    categories = Array.from(catSet);

    // Map category ID to display names
    const getCategoryName = (catId, lang) => {
      if (catId === 'kembang') return 'Kembang';
      if (catId === 'kasaran') return 'Kasaran';
      if (catId === 'balian') return 'Balian';
      if (catId === 'super-premium') return 'Super Premium';
      if (catId === 'botolan-super') return 'Botolan Super';
      if (catId === 'motif-kecil') return 'Motif Kecil';
      if (catId === 'polos-sutra') return 'Polos Motif Sutra';
      return catId;
    };

    renderFilters = () => {
      filterContainer.innerHTML = '';
      
      // All button
      const allBtn = document.createElement('button');
      allBtn.className = `filter-btn ${currentFilter === 'all' ? 'active' : ''}`;
      allBtn.textContent = currentLang === 'id' ? 'Semua' : 'All';
      allBtn.addEventListener('click', () => setFilter('all'));
      filterContainer.appendChild(allBtn);

      // Category buttons
      categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `filter-btn ${currentFilter === cat ? 'active' : ''}`;
        btn.textContent = getCategoryName(cat, currentLang);
        btn.addEventListener('click', () => setFilter(cat));
        filterContainer.appendChild(btn);
      });

      renderMotifSheet();
    };

    // Filter versi HP: tombol "Motif" + daftar motif dari bawah layar
    const motifSheet = document.getElementById('motif-sheet');
    const motifList = document.getElementById('motif-list');
    const motifOpen = document.getElementById('motif-open');
    const motifClose = document.getElementById('motif-close');
    const motifCurrent = document.getElementById('motif-current');
    const motifCount = document.getElementById('motif-count');
    const allIcon = '<span class="motif-row__pic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg></span>';
    const checkIcon = '<svg class="motif-row__check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

    const renderMotifSheet = () => {
      if (!motifSheet || !motifList || !motifCurrent || !motifCount) return;
      const nameOf = (id) => id === 'all' ? (currentLang === 'id' ? 'Semua' : 'All') : getCategoryName(id, currentLang);

      motifList.innerHTML = '';
      ['all', ...categories].forEach(id => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'motif-row';
        row.setAttribute('aria-pressed', String(currentFilter === id));
        const pic = id === 'all' ? allIcon : `<img class="motif-row__pic" src="assets/images/motif-thumb-${id}.jpg" alt="" width="44" height="44" loading="lazy" />`;
        row.innerHTML = `${pic}<span>${nameOf(id)}</span>${checkIcon}`;
        row.addEventListener('click', () => {
          motifSheet.close();
          setFilter(id);
        });
        motifList.appendChild(row);
      });

      const total = Array.from(catalogCards).filter(card => currentFilter === 'all' || card.getAttribute('data-category') === currentFilter).length;
      motifCurrent.textContent = nameOf(currentFilter);
      motifCount.textContent = currentLang === 'id' ? `${total} produk` : `${total} ${total === 1 ? 'product' : 'products'}`;
    };

    if (motifSheet && motifOpen && motifClose) {
      motifOpen.addEventListener('click', () => {
        motifSheet.showModal();
        document.body.style.overflow = 'hidden';
      });
      motifClose.addEventListener('click', () => motifSheet.close());
      // Ketuk area gelap di luar daftar = tutup
      motifSheet.addEventListener('click', (e) => {
        if (e.target !== motifSheet) return;
        if (e.clientY < motifSheet.getBoundingClientRect().top) motifSheet.close();
      });
      motifSheet.addEventListener('close', () => { document.body.style.overflow = ''; });
    }

    const setFilter = (filter) => {
      currentFilter = filter;
      renderFilters();
      catalogGrid.classList.toggle('is-filtered', filter !== 'all');
      
      catalogCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (filter === 'all' || cardCat === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    };

    renderFilters(); // initial render
  }

  /* ============================================================
     6. PRODUCT MODAL
     ============================================================ */
  const modalOverlay = document.getElementById('product-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalImg = document.getElementById('modal-img');
  const modalCat = document.getElementById('modal-cat');
  const modalName = document.getElementById('modal-name');
  const modalDesc = document.getElementById('modal-desc');
  const modalWaBtn = document.getElementById('modal-wa-btn');

  const openModalBtns = document.querySelectorAll('.btn-open-modal');

    let modalImages = [];
  let currentModalImgIndex = 0;
  const modalPrevBtn = document.getElementById('modal-prev-btn');
  const modalNavWrap = document.getElementById('modal-nav-wrap');
  const modalNextBtn = document.getElementById('modal-next-btn');

  const updateModalImage = () => {
    if (modalImages.length > 0 && modalImg) {
      modalImg.src = modalImages[currentModalImgIndex];
    }
  };

  modalPrevBtn?.addEventListener('click', () => {
    if (modalImages.length > 0) {
      currentModalImgIndex = (currentModalImgIndex - 1 + modalImages.length) % modalImages.length;
      updateModalImage();
    }
  });

  modalNextBtn?.addEventListener('click', () => {
    if (modalImages.length > 0) {
      currentModalImgIndex = (currentModalImgIndex + 1) % modalImages.length;
      updateModalImage();
    }
  });

  const openModal = (card) => {
    // Extract data from the product card
    const isFeatured = card.classList.contains('product-card');
    
    // Get image src
    const imgEl = card.querySelector('img');
    const imgSrc = imgEl ? imgEl.src : '';

    const imagesStr = card.getAttribute('data-images');
    if (imagesStr) {
      modalImages = imagesStr.split(',');
      currentModalImgIndex = 0;
      if (modalNavWrap) modalNavWrap.style.display = 'flex';
    } else {
      modalImages = [imgSrc];
      currentModalImgIndex = 0;
      if (modalNavWrap) modalNavWrap.style.display = 'none';
    }
    
    // Get category text
    const catEl = card.querySelector(isFeatured ? '.product-card__cat' : '.catalog-card__cat');
    const catText = catEl ? catEl.textContent : '';
    
    // Get names & descriptions based on language
    const nameStr = card.getAttribute(`data-name-${currentLang}`) || '';
    const descStr = card.getAttribute(`data-detail-${currentLang}`) || ''; // Note: using detail for modal
    const baseNameId = card.getAttribute('data-name-id') || '';

    // Populate modal
    updateModalImage();
    if (modalCat) modalCat.textContent = catText;
    if (modalName) modalName.textContent = nameStr;
    if (modalDesc) modalDesc.textContent = descStr;
    // Update Lebar & Tinggi based on product category
    const category = card.getAttribute('data-category') || '';
    const nameIdLower = (card.getAttribute('data-name-id') || '').toLowerCase();
    const modalLebar = document.getElementById('modal-lebar');
    const modalTinggi = document.getElementById('modal-tinggi');
    if (modalLebar && modalTinggi) {
      if (category === 'kasaran' || nameIdLower.includes('kasaran')) {
        modalLebar.textContent = '110 cm';
        modalTinggi.textContent = '125 cm';
      } else if (category === 'balian' || nameIdLower.includes('balian')) {
        modalLebar.textContent = '110 cm - 115 cm';
        modalTinggi.textContent = '125 cm - 130 cm';
      } else if (category === 'botolan-super' || nameIdLower.includes('botolan')) {
        modalLebar.textContent = '110 cm - 115 cm';
        modalTinggi.textContent = '125 cm - 130 cm';
      } else if (category === 'kembang' || nameIdLower.includes('kembang')) {
        modalLebar.textContent = '110 cm - 115 cm';
        modalTinggi.textContent = '125 cm - 130 cm';
      } else if (category === 'super-premium' || nameIdLower.includes('super premium')) {
        modalLebar.textContent = '120 cm';
        modalTinggi.textContent = '130 cm - 135 cm';
      } else if (category === 'motif-kecil' || nameIdLower.includes('motif kecil')) {
        modalLebar.textContent = '120 cm';
        modalTinggi.textContent = '130 cm - 135 cm';
      } else if (category === 'polos-sutra' || nameIdLower.includes('polos')) {
        modalLebar.textContent = '110 cm - 113 cm';
        modalTinggi.textContent = '115 cm - 120 cm';
      } else {
        modalLebar.textContent = '110 cm - 120 cm';
        modalTinggi.textContent = '115 cm - 135 cm';
      }
    }

    // Set WA link
    if (modalWaBtn) {
      const waNumber = '6281909568717';
      const greeting = currentLang === 'id' ? 'Halo Sarung Goyor 44, saya tertarik dengan' : 'Hello Sarung Goyor 44, I am interested in';
      const msg = encodeURIComponent(`${greeting} ${baseNameId}.`);
      modalWaBtn.href = `https://wa.me/${waNumber}?text=${msg}`;
    }

    // Show modal
    if (modalOverlay) {
      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden'; // prevent background scrolling
    }
  };

  const closeModal = () => {
    if (modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = ''; // restore scrolling
    }
  };

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('article');
      if (card) openModal(card);
    });
  });

  modalCloseBtn?.addEventListener('click', closeModal);
  
  // Close on outside click
  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay?.classList.contains('open')) {
      closeModal();
    }
  });

  /* ============================================================
     8. FAQ ACCORDION
     ============================================================ */
  const faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq__q');
    const answer = item.querySelector('.faq__a');
    
    if (btn && answer) {
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        
        // Close all other items (optional - accordion behavior)
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('open');
            otherItem.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
            otherItem.querySelector('.faq__a').style.maxHeight = null;
          }
        });

        // Toggle current item
        if (isOpen) {
          item.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          answer.style.maxHeight = null;
        } else {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          answer.style.maxHeight = answer.scrollHeight + "px";
        }
      });
    }
  });

  /* ============================================================
     9. CONTACT FORM TO WHATSAPP
     ============================================================ */
  const contactForm = document.getElementById('contact-form');
  
  if (contactForm) {
    const fName = document.getElementById('f-name');
    const fPhone = document.getElementById('f-phone');
    const fMessage = document.getElementById('f-message');
    let formChecked = false; // pesan kesalahan baru muncul setelah tombol kirim ditekan

    // Nomor sah: 9-15 angka, boleh diawali + dan memakai spasi, titik, strip, atau kurung
    const isPhone = (value) => /^\+?\d{9,15}$/.test(value.replace(/[\s().-]/g, ''));

    const setError = (field, text) => {
      let note = document.getElementById(`${field.id}-error`);
      if (!note) {
        note = document.createElement('p');
        note.id = `${field.id}-error`;
        note.className = 'form-error';
        field.insertAdjacentElement('afterend', note);
        field.setAttribute('aria-describedby', note.id);
      }
      note.textContent = text;
      note.hidden = !text;
      field.setAttribute('aria-invalid', String(Boolean(text)));
    };

    // Mengembalikan isian pertama yang salah, atau null bila semuanya benar
    const checkForm = () => {
      const id = currentLang === 'id';
      const phone = fPhone.value.trim();
      setError(fName, fName.value.trim() ? '' : (id ? 'Isi nama Anda.' : 'Enter your name.'));
      setError(fPhone, isPhone(phone) ? '' : (phone
        ? (id ? 'Nomor belum benar. Contoh: 081234567890.' : 'That number doesn\'t look right. Example: 081234567890.')
        : (id ? 'Isi nomor WhatsApp Anda.' : 'Enter your WhatsApp number.')));
      setError(fMessage, fMessage.value.trim() ? '' : (id ? 'Tulis pesan Anda.' : 'Write your message.'));
      return [fName, fPhone, fMessage].find(f => f.getAttribute('aria-invalid') === 'true') || null;
    };

    [fName, fPhone, fMessage].forEach(f => f.addEventListener('input', () => { if (formChecked) checkForm(); }));
    langSwitch.addEventListener('click', () => { if (formChecked) checkForm(); });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      formChecked = true;
      const firstError = checkForm();
      if (firstError) {
        firstError.focus();
        return;
      }

      const name = fName.value.trim();
      const phone = fPhone.value.trim();
      const type = document.getElementById('f-type').value;
      const product = document.getElementById('f-product').value.trim();
      const message = fMessage.value.trim();

      const waNumber = '6281909568717';
      
      let text = `*Pesan Baru dari Website*\n\n`;
      text += `*Nama:* ${name}\n`;
      text += `*No WA:* ${phone}\n`;
      
      if (type) text += `*Keperluan:* ${type}\n`;
      if (product) text += `*Produk:* ${product}\n`;
      
      text += `\n*Pesan:*\n${message}`;

      const encodedText = encodeURIComponent(text);
      const waUrl = `https://wa.me/${waNumber}?text=${encodedText}`;
      const waTab = window.open(waUrl, '_blank');
      if (!waTab) {
        // Tab baru diblokir browser: buka di tab ini, isian jangan dihapus
        window.location.href = waUrl;
        return;
      }
      
      // Optional: reset form
      contactForm.reset();
      formChecked = false;
    });
  }

  /* ============================================================
     10. KEMITRAAN BACKGROUND SLIDESHOW (AUTOPLAY + KEN BURNS)
     ============================================================ */
  const initKemitraanSlideshow = () => {
    const section = document.getElementById('distributor');
    if (!section) return;

    const slides = section.querySelectorAll('.kemitraan-slide');
    if (slides.length <= 1) return;

    // Check prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    // Foto dimuat sendiri oleh browser (loading="lazy") saat section mendekati layar,
    // hanya versi yang sesuai ukuran layar.
    let currentIndex = 0;
    let timer = null;
    let isIntersecting = true;
    let isTabVisible = !document.hidden;

    const showSlide = (nextIndex) => {
      const prevSlide = slides[currentIndex];
      const nextSlide = slides[nextIndex];

      // Keep previous slide visible underneath while next slide fades in on top
      slides.forEach(s => s.classList.remove('is-prev'));
      prevSlide.classList.add('is-prev');

      // Bring next slide to active state (fade in + trigger Ken Burns)
      nextSlide.classList.add('is-active');

      // After crossfade completes (1.5s), clean up previous slide so it resets scale while hidden
      setTimeout(() => {
        prevSlide.classList.remove('is-active', 'is-prev');
      }, 1600);

      currentIndex = nextIndex;
    };

    const next = () => {
      const nextIndex = (currentIndex + 1) % slides.length;
      showSlide(nextIndex);
    };

    const startTimer = () => {
      if (timer) clearInterval(timer);
      if (isIntersecting && isTabVisible) {
        timer = setInterval(next, 6000);
      }
    };

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    // Pause when section outside viewport
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isIntersecting = entry.isIntersecting;
          if (isIntersecting) {
            startTimer();
          } else {
            stopTimer();
          }
        });
      }, { threshold: 0.1 });
      observer.observe(section);
    } else {
      startTimer();
    }

    // Pause when tab is inactive
    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isIntersecting) {
        startTimer();
      } else {
        stopTimer();
      }
    });
  };

  initKemitraanSlideshow();

  /* ============================================================
     11. TOMBOL WHATSAPP MELAYANG
     Di HP disembunyikan saat formulir atau footer terlihat agar
     tidak menutupi tombol lain (gayanya: .wa-fab.is-tucked)
     ============================================================ */
  const waFab = document.getElementById("whatsapp-fab");
  if (waFab && "IntersectionObserver" in window) {
    const visibleAreas = new Set();
    const fabObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleAreas.add(entry.target);
        else visibleAreas.delete(entry.target);
      });
      waFab.classList.toggle("is-tucked", visibleAreas.size > 0);
    });
    document.querySelectorAll(".contact__form-wrap, .footer").forEach(el => fabObserver.observe(el));
  }
});





