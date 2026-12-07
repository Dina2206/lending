
'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // 1. MOBILE MENU

    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');

            menuToggle.classList.toggle('active', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute(
                'aria-label',
                isOpen ? 'Закрыть меню' : 'Открыть меню'
            );
        });

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.setAttribute('aria-label', 'Открыть меню');
            });
        });

        document.addEventListener('click', event => {
            if (
                !nav.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                nav.classList.remove('open');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.setAttribute('aria-label', 'Открыть меню');
            }
        });
    }

    // 2. SCROLL REVEAL

    const revealElements = document.querySelectorAll(
        '.section-heading, ' +
        '.about-grid, ' +
        '.info-card, ' +
        '.services-intro, ' +
        '.service-item, ' +
        '.projects-intro, ' +
        '.project-card, ' +
        '.contact-content'
    );

    revealElements.forEach((element, index) => {
        element.classList.add('reveal');

        if (element.classList.contains('info-card')) {
            element.style.transitionDelay = `${index % 3 * 100}ms`;
        }

        if (element.classList.contains('project-card')) {
            element.style.transitionDelay = `${index % 2 * 120}ms`;
        }
    });

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -45px 0px'
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add('visible');
        });
    }

    // 3. HERO INTRO

    const heroElements = [
        document.querySelector('.hero-eyebrow'),
        document.querySelector('.hero h1'),
        document.querySelector('.hero-description'),
        document.querySelector('.hero-actions'),
        document.querySelector('.hero-bottom')
    ].filter(Boolean);

    heroElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(25px)';
        element.style.transition =
            'opacity 0.9s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1)';

        window.setTimeout(() => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 250 + index * 180);
    });

    const heroVisual = document.querySelector('.hero-visual');

    if (heroVisual) {
        heroVisual.style.opacity = '0';
        heroVisual.style.transform = 'translateY(20px) scale(0.96)';
        heroVisual.style.transition =
            'opacity 1.4s ease, transform 1.4s ease';

        window.setTimeout(() => {
            heroVisual.style.opacity = '1';
            heroVisual.style.transform = 'translateY(0) scale(1)';
        }, 550);
    }

    // 4. HEADER SCROLL EFFECT

    const header = document.querySelector('.header');

    function updateHeader() {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 50);
    }

    window.addEventListener('scroll', updateHeader, {
        passive: true
    });

    updateHeader();

    // 5. ACTIVE NAVIGATION

    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav a[href^="#"]');

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    const currentId = entry.target.id;

                    navLinks.forEach(link => {
                        const isActive =
                            link.getAttribute('href') === `#${currentId}`;

                        link.classList.toggle('active', isActive);
                    });
                });
            },
            {
                threshold: 0,
                rootMargin: '-35% 0px -55% 0px'
            }
        );

        sections.forEach(section => {
            sectionObserver.observe(section);
        });
    }

    // 6. JELLYFISH PARALLAX

    const scene =
        document.querySelector('.jellyfish-scene') ||
        document.getElementById('jellyfishScene');

    const canHover = window.matchMedia(
        '(hover: hover) and (pointer: fine)'
    ).matches;

    if (scene && canHover) {
        const orbitOne = scene.querySelector('.orbit-one');
        const orbitTwo = scene.querySelector('.orbit-two');
        const light = scene.querySelector('.scene-light');

        scene.addEventListener('pointermove', event => {
            const rect = scene.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            if (orbitOne) {
                orbitOne.style.transform =
                    `rotateX(${68 + y * 8}deg) rotateZ(${-20 + x * 8}deg)`;
            }

            if (orbitTwo) {
                orbitTwo.style.transform =
                    `rotateX(${68 - y * 8}deg) rotateZ(${35 - x * 8}deg)`;
            }

            if (light) {
                light.style.transform =
                    `translate(${x * 25}px, ${y * 25}px)`;
            }
        });

        scene.addEventListener('pointerleave', () => {
            if (orbitOne) {
                orbitOne.style.transform =
                    'rotateX(68deg) rotateZ(-20deg)';
            }

            if (orbitTwo) {
                orbitTwo.style.transform =
                    'rotateX(68deg) rotateZ(35deg)';
            }

            if (light) {
                light.style.transform = 'translate(0, 0)';
            }
        });
    }

    // 7. PROJECT CARD TILT

    const projectCards = document.querySelectorAll('.project-card');

    if (canHover) {
        projectCards.forEach(card => {
            card.addEventListener('pointermove', event => {
                const rect = card.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                const rotateY = (x - 0.5) * 3;
                const rotateX = (0.5 - y) * 3;

                card.style.transform =
                    `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });

            card.addEventListener('pointerleave', () => {
                card.style.transform =
                    'perspective(900px) rotateX(0) rotateY(0)';
            });
        });
    }

    // 8. SMOOTH ANCHOR SCROLL

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const targetId = link.getAttribute('href');

            if (!targetId || targetId === '#') return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            history.replaceState(null, '', targetId);
        });
    });

    // 9. FOOTER YEAR

    const footerText = document.querySelector('.footer p');

    if (footerText) {
        footerText.textContent =
            `© ${new Date().getFullYear()} DEEP DIGITAL STUDIO`;
    }

    // 10. CONSOLE BRANDING

    console.log(
        '%c DEEP DIGITAL STUDIO ',
        'background: #66f5e6; color: #03151b; font-size: 16px; font-weight: bold; padding: 8px;'
    );

    console.log(
        '%c Exploring the unknown.',
        'color: #66f5e6; font-size: 12px;'
    );

    // 11. CUSTOM FISH CURSOR + BUBBLE TRAIL

    if (
        canHover &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        const existingFish = document.querySelector('.deep-fish-cursor');

        if (existingFish) {
            existingFish.remove();
        }

        // FISH ELEMENT

        const fish = document.createElement('div');
        fish.className = 'deep-fish-cursor';

        fish.innerHTML = `
            <svg viewBox="0 0 120 70" aria-hidden="true">
                <defs>
                    <linearGradient id="fishBody" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#bafff5"/>
                        <stop offset="45%" stop-color="#56e8df"/>
                        <stop offset="100%" stop-color="#168eaa"/>
                    </linearGradient>

                    <linearGradient id="fishTail" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#a4fff2"/>
                        <stop offset="100%" stop-color="#36bfc9"/>
                    </linearGradient>

                    <filter id="fishGlow">
                        <feGaussianBlur stdDeviation="3" result="blur"/>
                        <feMerge>
                            <feMergeNode in="blur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                </defs>

                <path class="fish-tail"
                    d="M37 35 C22 18 10 14 4 9 C8 26 8 44 4 61 C17 55 27 48 37 35Z"
                    fill="url(#fishTail)"
                    filter="url(#fishGlow)"/>

                <path d="M49 22 Q60 5 78 19 Q65 21 55 29Z"
                    fill="#a5fff2" opacity=".8"/>

                <path d="M52 48 Q65 63 78 48 Q65 49 57 42Z"
                    fill="#49cbd0" opacity=".8"/>

                <path d="M27 35
                    C37 13 73 10 96 29
                    Q108 35 96 42
                    C73 61 38 56 27 35Z"
                    fill="url(#fishBody)"
                    stroke="#d3fff9"
                    stroke-width="1.5"
                    filter="url(#fishGlow)"/>

                <path d="M69 24 Q61 35 69 47"
                    fill="none"
                    stroke="#168eaa"
                    stroke-width="1.5"
                    opacity=".65"/>

                <circle cx="87" cy="31" r="3.2" fill="#062c3a"/>
                <circle cx="88" cy="30" r="1.1" fill="#ffffff"/>

                <path d="M42 25 Q57 16 72 20"
                    fill="none"
                    stroke="#ffffff"
                    stroke-width="2"
                    stroke-linecap="round"
                    opacity=".7"/>
            </svg>

            <span class="fish-aura"></span>
        `;

        document.body.appendChild(fish);

        // FISH + BUBBLE STYLES

        const fishStyle = document.createElement('style');

        fishStyle.textContent = `
            .deep-fish-cursor {
                position: fixed;
                left: 0;
                top: 0;
                width: 76px;
                height: 46px;
                z-index: 999999;
                pointer-events: none;
                opacity: 0;
                transform: translate3d(-100px, -100px, 0);
                will-change: transform;
                transition: opacity .25s ease;
                filter: drop-shadow(0 0 9px rgba(102,245,230,.65));
            }

            .deep-fish-cursor.is-visible {
                opacity: 1;
            }

            .deep-fish-cursor svg {
                position: relative;
                z-index: 2;
                display: block;
                width: 100%;
                height: 100%;
                overflow: visible;
            }

            .deep-fish-cursor .fish-tail {
                transform-box: view-box;
                transform-origin: 37px 35px;
                animation: fishTailMove .45s ease-in-out infinite alternate;
            }

            .deep-fish-cursor .fish-aura {
                position: absolute;
                width: 55px;
                height: 30px;
                left: 13px;
                top: 8px;
                border-radius: 50%;
                background: rgba(76, 238, 224, .18);
                filter: blur(13px);
                z-index: 1;
                transition: .3s ease;
            }

            .deep-fish-cursor.is-hovering {
                filter: drop-shadow(0 0 14px rgba(102,245,230,.95));
            }

            .deep-fish-cursor.is-hovering .fish-aura {
                background: rgba(102,245,230,.42);
                transform: scale(1.5);
            }

            @keyframes fishTailMove {
                from { transform: rotate(-13deg); }
                to { transform: rotate(13deg); }
            }

            /* BUBBLE TRAIL */

            .fish-trail-bubble {
                position: fixed;
                left: 0;
                top: 0;
                width: var(--bubble-size);
                height: var(--bubble-size);
                border: 1px solid rgba(160, 250, 255, .9);
                border-radius: 50%;
                pointer-events: none;
                z-index: 999998;
                box-shadow:
                    0 0 5px rgba(80, 230, 255, .65),
                    inset 0 0 4px rgba(160, 250, 255, .5);
                animation:
                    fishBubbleFloat var(--bubble-duration) ease-out forwards;
                will-change: transform, opacity;
            }

            .fish-trail-bubble::after {
                content: "";
                position: absolute;
                width: 30%;
                height: 30%;
                top: 20%;
                left: 22%;
                border-radius: 50%;
                background: rgba(255,255,255,.9);
                filter: blur(1px);
            }

            @keyframes fishBubbleFloat {
                0% {
                    opacity: 0;
                    transform: translate3d(0, 0, 0) scale(.45);
                }

                15% {
                    opacity: .9;
                }

                70% {
                    opacity: .65;
                }

                100% {
                    opacity: 0;
                    transform:
                        translate3d(var(--bubble-drift), -75px, 0)
                        scale(1.35);
                }
            }

            @media (hover: hover) and (pointer: fine) {
                body.deep-fish-active,
                body.deep-fish-active a,
                body.deep-fish-active button {
                    cursor: none !important;
                }
            }
        `;

        document.head.appendChild(fishStyle);
        document.body.classList.add('deep-fish-active');

        // FISH MOVEMENT

        let mouseX = -100;
        let mouseY = -100;

        let fishX = -100;
        let fishY = -100;

        let previousX = -100;
        let previousY = -100;

        let angle = 0;
        let fishFrame = null;
        let lastBubbleTime = 0;

        const BUBBLE_INTERVAL = 90;

        // CREATE BUBBLE BEHIND THE FISH

        function createFishBubble() {
            const bubble = document.createElement('span');

            bubble.className = 'fish-trail-bubble';

            const size = 3 + Math.random() * 6;
            const duration = 900 + Math.random() * 600;
            const drift = (Math.random() - 0.5) * 38;

            // Пузырёк появляется позади направления движения.
            const radians = angle * Math.PI / 180;

            const tailOffset = 35;

            const bubbleX =
                fishX - Math.cos(radians) * tailOffset;

            const bubbleY =
                fishY - Math.sin(radians) * tailOffset;

            bubble.style.left = `${bubbleX}px`;
            bubble.style.top = `${bubbleY}px`;

            bubble.style.setProperty('--bubble-size', `${size}px`);
            bubble.style.setProperty('--bubble-duration', `${duration}ms`);
            bubble.style.setProperty('--bubble-drift', `${drift}px`);

            document.body.appendChild(bubble);

            bubble.addEventListener('animationend', () => {
                bubble.remove();
            }, { once: true });
        }

        // ANIMATE FISH ONLY WHEN IT MOVES

        function animateFish() {
            fishX += (mouseX - fishX) * 0.13;
            fishY += (mouseY - fishY) * 0.13;

            const dx = mouseX - previousX;
            const dy = mouseY - previousY;

            if (Math.abs(dx) + Math.abs(dy) > 0.5) {
                angle = Math.atan2(dy, dx) * (180 / Math.PI);
            }

            previousX = mouseX;
            previousY = mouseY;

            fish.style.transform =
                `translate3d(${fishX - 38}px, ${fishY - 23}px, 0) rotate(${angle}deg)`;

            const distance = Math.hypot(
                mouseX - fishX,
                mouseY - fishY
            );

            if (distance > 0.7) {
                fishFrame = requestAnimationFrame(animateFish);
            } else {
                fishFrame = null;
            }
        }

        // POINTER EVENTS

        document.addEventListener('pointermove', event => {
            mouseX = event.clientX;
            mouseY = event.clientY;

            fish.classList.add('is-visible');

            const hoveredElement = event.target.closest(
                'a, button, .project-card, input, textarea, select, [role="button"]'
            );

            fish.classList.toggle(
                'is-hovering',
                Boolean(hoveredElement)
            );

            // Создаём пузырьки не чаще одного раза за 90 мс.
            const now = performance.now();

            if (now - lastBubbleTime > BUBBLE_INTERVAL) {
                createFishBubble();
                lastBubbleTime = now;
            }

            // Не запускаем несколько циклов одновременно.
            if (fishFrame === null) {
                fishFrame = requestAnimationFrame(animateFish);
            }
        }, { passive: true });

        document.addEventListener('pointerleave', () => {
            fish.classList.remove('is-visible');
        });

        document.addEventListener('pointerenter', () => {
            if (mouseX >= 0 && mouseY >= 0) {
                fish.classList.add('is-visible');
            }
        });
    }

});
