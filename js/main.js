/* ============================================================
   PASCAL PHOTOGRAPHY — MAIN JAVASCRIPT
   ============================================================ */

// ── Custom Cursor ───────────────────────────────────────────
(function initCursor() {
    const cursor = document.querySelector('.cursor');
    const ring = document.querySelector('.cursor-ring');
    if (!cursor || !ring) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.12;
        ringY += (mouseY - ringY) * 0.12;
        ring.style.left = ringX + 'px';
        ring.style.top = ringY + 'px';
        requestAnimationFrame(animateRing);
    }
    animateRing();

    document.querySelectorAll('a, button, .gallery-item, .strip-item').forEach(el => {
        el.addEventListener('mouseenter', () => { cursor.classList.add('hovered'); ring.classList.add('hovered'); });
        el.addEventListener('mouseleave', () => { cursor.classList.remove('hovered'); ring.classList.remove('hovered'); });
    });
})();

// ── Navigation ──────────────────────────────────────────────
(function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    // Active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Hamburger
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            const open = hamburger.classList.toggle('open');
            mobileMenu.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('open');
                mobileMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }
})();

// ── Hero Cinematic Intro ────────────────────────────────────
(function initHero() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    setTimeout(() => hero.classList.add('open'), 400);

    // Play hero video if exists
    const heroVideo = hero.querySelector('video.hero-video');
    if (heroVideo) {
        heroVideo.play().catch(() => { });
    }
})();

// ── Scroll Reveal ───────────────────────────────────────────
(function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

// ── Page Transitions ────────────────────────────────────────
(function initPageTransitions() {
    const transition = document.querySelector('.page-transition');
    if (!transition) return;

    // Exit animation on internal links
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
        if (href.startsWith('http') && !href.includes(window.location.hostname)) return;

        link.addEventListener('click', e => {
            e.preventDefault();
            transition.classList.add('enter');
            setTimeout(() => window.location.href = href, 500);
        });
    });

    // Entry animation
    window.addEventListener('load', () => {
        transition.classList.remove('enter');
        transition.classList.add('exit');
        setTimeout(() => transition.classList.remove('exit'), 700);
    });
})();

// ── Lightbox ────────────────────────────────────────────────
(function initLightbox() {
    const lightbox = document.querySelector('.lightbox');
    const lbInner = document.querySelector('.lightbox-inner');
    if (!lightbox || !lbInner) return;

    const media = [];
    let current = 0;

    // Gather all gallery items
    document.querySelectorAll('.gallery-item, .strip-item').forEach((el, idx) => {
        const src = el.dataset.src || el.querySelector('img, video')?.src;
        const type = el.dataset.type || (src?.match(/\.(mp4|webm|mov)$/i) ? 'video' : 'image');
        media.push({ src, type });
        el.addEventListener('click', () => openLightbox(idx));
    });

    function openLightbox(idx) {
        current = idx;
        renderMedia();
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        lbInner.innerHTML = '';
    }

    function renderMedia() {
        lbInner.innerHTML = '';
        const item = media[current];
        if (!item?.src) return;

        if (item.type === 'video') {
            const v = document.createElement('video');
            v.src = item.src;
            v.controls = true;
            v.autoplay = true;
            v.style.maxWidth = '90vw';
            v.style.maxHeight = '85vh';
            lbInner.appendChild(v);
        } else {
            const img = document.createElement('img');
            img.src = item.src;
            img.alt = 'Pascal Photography';
            lbInner.appendChild(img);
        }
    }

    document.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
    document.querySelector('.lightbox-prev')?.addEventListener('click', () => {
        current = (current - 1 + media.length) % media.length;
        renderMedia();
    });
    document.querySelector('.lightbox-next')?.addEventListener('click', () => {
        current = (current + 1) % media.length;
        renderMedia();
    });

    lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') { current = (current - 1 + media.length) % media.length; renderMedia(); }
        if (e.key === 'ArrowRight') { current = (current + 1) % media.length; renderMedia(); }
    });
})();

// ── Gallery Filters ─────────────────────────────────────────
(function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            galleryItems.forEach(item => {
                const show = filter === 'all' || item.dataset.category === filter;
                item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                if (show) {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                    item.style.pointerEvents = 'all';
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.95)';
                    item.style.pointerEvents = 'none';
                }
            });
        });
    });
})();

// ── Reel video play toggle ──────────────────────────────────
(function initReel() {
    const reelWrap = document.querySelector('.reel-video-wrap');
    const reelBtn = document.querySelector('.reel-play-btn');
    const reelVid = document.querySelector('.reel-video');
    if (!reelWrap || !reelVid) return;

    let playing = false;
    reelWrap.addEventListener('click', () => {
        playing = !playing;
        if (playing) {
            reelVid.play();
            reelBtn && (reelBtn.style.opacity = '0');
        } else {
            reelVid.pause();
            reelBtn && (reelBtn.style.opacity = '1');
        }
    });
})();

// ── Parallax ────────────────────────────────────────────────
(function initParallax() {
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (!parallaxEls.length) return;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        parallaxEls.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.3;
            const rect = el.getBoundingClientRect();
            const offset = (rect.top + scrollY) * speed;
            el.style.transform = `translateY(${offset * 0.1}px)`;
        });
    }, { passive: true });
})();

// ── Counter animation ───────────────────────────────────────
(function initCounters() {
    const counters = document.querySelectorAll('.stat-num[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.dataset.count);
            const suffix = el.dataset.suffix || '';
            let current = 0;
            const step = target / 60;
            const timer = setInterval(() => {
                current += step;
                if (current >= target) { current = target; clearInterval(timer); }
                el.textContent = Math.floor(current) + suffix;
            }, 16);
            observer.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
})();

// ── Smooth testimonial scroll ───────────────────────────────
(function initTestimonials() {
    const track = document.querySelector('.testimonials-track');
    if (!track) return;

    let isDown = false, startX, scrollLeft;

    track.addEventListener('mousedown', e => {
        isDown = true;
        startX = e.pageX - track.offsetLeft;
        scrollLeft = track.scrollLeft;
        track.style.cursor = 'grabbing';
    });
    track.addEventListener('mouseleave', () => { isDown = false; track.style.cursor = ''; });
    track.addEventListener('mouseup', () => { isDown = false; track.style.cursor = ''; });
    track.addEventListener('mousemove', e => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 1.5;
        track.scrollLeft = scrollLeft - walk;
    });
})();

// ── Contact form ────────────────────────────────────────────
(function initContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const btn = form.querySelector('button[type=submit]');
        const original = btn.textContent;
        btn.textContent = 'Message Sent ✓';
        btn.style.background = 'var(--mid)';
        btn.disabled = true;
        setTimeout(() => {
            btn.textContent = original;
            btn.style.background = '';
            btn.disabled = false;
            form.reset();
        }, 3000);
    });
})();
