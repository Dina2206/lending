
'use strict';

(() => {
    const container = document.getElementById('deep3d');

    if (!container || !window.THREE) {
        console.error('DEEP: не найден #deep3d или библиотека Three.js.');
        return;
    }

    if (container.dataset.originalJellyfish === 'true') return;
    container.dataset.originalJellyfish = 'true';

    const vertexShader = `
        varying vec2 vUv;

        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        precision highp float;

        uniform vec2 iResolution;
        uniform float iTime;
        uniform vec2 iMouse;

        const float TAU = 6.28318530717958647693;
        const float PI = 3.14159265358979323846;
        const float INVPI = 0.31830988618379067154;

        vec3 c1 = vec3(1.9, 0.5, 0.5);
        vec3 c3 = vec3(1.0, 0.6, 0.6);

        #define sqr(x) ((x) * (x))
        #define R0(p) R(p, 0)
        #define R1(p) R(p, 1)

        float eStep(float x) {
            return exp(-exp(x));
        }

        float eStep(float x, float v) {
            return eStep(v * x);
        }

        float T(vec2 p, float s) {
            float k = pow(1.15, s) * 10.0;

            float a = 1.0 + cos(10.0 * s);
            float b = cos(7.0 * s) * p.x + sin(7.0 * s) * p.y;
            float c = 2.0 * cos(17.0 * s);
            float d = 2.0 * cos(5.0 * s);
            float e = cos(7.0 * s) * p.y - sin(7.0 * s) * p.x;
            float f = 2.0 * cos(15.0 * s);
            float g = cos(8.0 * s) * p.x + sin(8.0 * s) * p.y;
            float h = 2.0 * cos(7.0 * s);

            return cos(k * a * (b + c) + 4.0 * cos(k * b) + d)
                 * cos(k * a * (e + f) + 4.0 * cos(k * g) + h);
        }

        // Дорогой шум. Вычисляем один раз в H и передаём дальше.
        float E(vec2 p) {
            float tot = 0.0;
            float amp = 0.3;

            for (int s = 1; s <= 50; s++) {
                amp *= 25.0 / 26.0;
                tot += amp * T(p, float(s));
            }

            return tot;
        }

        float F(float x) {
            return eStep(x, -1000.0) *
                pow(max(x, 0.00001), eStep(x - 1.0, 1000.0));
        }

        float L(vec2 p, int v) {
            float a = 0.7 +
                1.5 * eStep(p.y - 0.27, 400.0) * sqr(p.y + 0.2);

            float b = eStep(p.y - 0.3, 400.0) *
                (
                    0.3 * sqr(p.y - 0.3) +
                    0.05 * cos(5.0 * p.y + 6.0 * p.x + float(v))
                );

            return a * p.x + b;
        }

        // УДЛИНЁННЫЕ ЩУПАЛЬЦА
        float R(vec2 p, int v) {

            // Растягиваем щупальца вниз в 1.67 раза.
            // Точка крепления остаётся около y = 0.25.
            vec2 rp = p;
            rp.y = 0.25 + (p.y - 0.25) * 0.60;

            float l = L(rp, v);
            float absL = abs(l);

            float a = 0.5 + INVPI * atan(-180.0 * absL + 100.0);

            float b = float(v) +
                30.0 * acos(clamp(1.8 * l * a, -1.0, 1.0));

            float c = 0.1 * pow(abs(rp.y), 6.0)
                    - 0.02
                    - 2.0 * INVPI * atan(200.0 * (rp.y - 0.25));

            float d = eStep(1.8 * absL - 0.9, 1000.0);
            float e = eStep(100.0 * rp.y - 25.0);

            return eStep(sin(b) - c, -50.0) * d * e;
        }

        float Q(vec2 p, int s) {
            return p.y - float(10 - s) / 30.0
                 + 0.2 - p.x * p.x
                 + 0.1 * cos(8.0 * p.x + float(5 * s));
        }

        float P(vec2 p, int s) {
            float tot = Q(p, s);

            float amp1 = float(50 - s) / 1000.0;
            float amp2 = float(1 + s);
            float amp3 = 0.5;
            float amp4 = float(5 + s);

            for (int u = 0; u <= 7; u++) {
                float a = 1000.0 * p.x /
                    (250.0 * sqr(2.0 * p.y - 1.0) + 1.0);

                float b = cos(amp4 * Q(p, s));
                float c = amp2 * atan(a) + amp3 * b + float(2 * u * s);

                tot += amp1 * atan(3.0 * cos(c));

                amp1 *= 0.6;
                amp2 *= 2.0;
                amp3 *= 1.4;
                amp4 *= 2.0;
            }

            return tot;
        }

        float J(vec2 p, int s) {
            float k = float(40 - s) / 40.0 * cos(float(8 * s)) + 0.5;

            float a = abs(p.x + k * sqr(p.y - 0.5));
            float b = p.y - float(10 - s) / 30.0;
            float c = PI / 15.0 + 0.15 * atan(-8.0 * b);

            return eStep(a - c, 500.0)
                 * eStep(P(p, s), -200.0)
                 * eStep(p.y - 0.7, 1000.0);
        }

        // Оптимизированная версия C.
        float C(vec2 p, float noiseValue) {
            float tot = 0.0;
            float mask = 1.0;

            float previousJ = J(p, 0);

            for (int s = 1; s <= 35; s++) {

                mask *= 1.0 -
                    0.75 *
                    eStep(float(s - 1) - 0.5, -100.0) *
                    previousJ;

                float currentJ = J(p, s);
                float absP = abs(P(p, s));

                float b = 20.0 * absP - 1.0 + noiseValue / 5.0;
                float c = 100.0 * absP - 3.0 + noiseValue;

                tot += mask * currentJ * (
                    eStep(Q(p, s), 3.0) +
                    0.4 * eStep(b, 1.0) +
                    0.4 * eStep(c, 1.0)
                );

                previousJ = currentJ;
            }

            return tot;
        }

        float dElip(vec2 p, float a, float b, float c, float d) {
            return pow(abs(p.x), a - b * p.y)
                 + 2.0 * sqr(p.y - c) - d;
        }

        float W(vec2 p, float v) {
            return eStep(dElip(p, 7.0, 5.0, 0.6, 0.25), v);
        }

        float U(vec2 p, float noiseValue) {
            float a = dElip(p, 6.85, 5.0, 0.57, 0.27);
            float b = dElip(p, 6.5, 5.0, 0.5, 0.15);

            return 0.45
                + 2.0 * eStep(abs(a) - 0.04 + noiseValue / 100.0, 14.0)
                + 0.6 * eStep(20.0 * abs(b) - 0.8 + noiseValue / 5.0)
                + 0.2 * eStep(b, 100.0);
        }

        float K(vec2 p, float noiseValue) {
            float a = 1.0 /
                (abs(0.25 - 0.02 * sqr(10.0 * p.y - 6.0)) + 0.001);

            float b = 1.0 /
                (abs(7.0 - 5.0 * p.y) + 0.001);

            return eStep(
                cos(20.0 * p.x * pow(a, b)) + noiseValue / 3.0
            );
        }

        // Основная модель оригинальной медузы.
        vec3 H(vec2 p) {
            float noiseValue = E(p);

            float arms = 1.0;

            for (int s = 1; s <= 35; s++) {
                arms *= 1.0 - 0.75 * J(p, s);
            }

            float r0 = R0(p);
            float r1 = R1(p);
            float w500 = W(p, 500.0);

            vec3 a = c1 *
                (r0 + r1 * (1.0 - r0) * arms);

            vec3 c = c3 *
                C(p, noiseValue) *
                (1.0 - r0) *
                (1.0 - 0.6 * w500);

            vec3 bell = vec3(W(p, 5.0));
            bell += 0.25 * p.y - 0.15;

            bell += (
                vec3(0.3, 0.25, 0.2) +
                vec3(0.4, 0.2, 0.0) * (p.y - 0.4)
            ) * K(p, noiseValue);

            bell += vec3(0.4, 0.05, -0.3) *
                eStep(10.0 * p.y - 5.0 + noiseValue);

            vec3 d = c3 *
                bell *
                w500 *
                U(p, noiseValue);

            return a + c + d;
        }

        void main() {
            vec2 p = (
                2.0 * gl_FragCoord.xy - iResolution.xy
            ) / iResolution.y;

            // Плавное движение медузы.
            p.x += sin(iTime * 0.32) * 0.012;
            p.y += cos(iTime * 0.25) * 0.006;

            // Реакция на положение курсора.
            p.x += iMouse.x * 0.012;
            p.y += iMouse.y * 0.008;

            vec3 col = H(p);

            col = vec3(
                F(col.r),
                F(col.g),
                F(col.b)
            );

            float alpha = clamp(
                max(max(col.r, col.g), col.b),
                0.0,
                0.96
            );

            gl_FragColor = vec4(col, alpha);
        }
    `;

    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(
        -1, 1, 1, -1, 0.1, 10
    );

    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance'
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 0.5)
    );

    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.cssText =
        'display:block;width:100%;height:100%;pointer-events:none;';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const uniforms = {
        iResolution: {
            value: new THREE.Vector2(1, 1)
        },
        iTime: {
            value: 0
        },
        iMouse: {
            value: new THREE.Vector2(0, 0)
        }
    };

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.NormalBlending
    });

    const geometry = new THREE.PlaneGeometry(2, 2);

    scene.add(new THREE.Mesh(geometry, material));

    const pointer = new THREE.Vector2(0, 0);
    const pointerTarget = new THREE.Vector2(0, 0);

    container.addEventListener('pointermove', (event) => {
        const rect = container.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        pointerTarget.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        pointerTarget.y =
            -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    }, { passive: true });

    container.addEventListener('pointerleave', () => {
        pointerTarget.set(0, 0);
    });

    function resize() {
        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);

        renderer.setSize(width, height);

        renderer.getDrawingBufferSize(
            uniforms.iResolution.value
        );
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Ограничение частоты кадров.
    const FRAME_INTERVAL = 1000 / 24;

    let running = false;
    let frameId = null;
    let startTime = performance.now();
    let lastFrameTime = 0;

    function render(now) {
        if (!running) return;

        frameId = requestAnimationFrame(render);

        if (now - lastFrameTime < FRAME_INTERVAL) return;

        lastFrameTime = now;

        pointer.lerp(pointerTarget, 0.035);

        uniforms.iTime.value =
            (now - startTime) * 0.001;

        uniforms.iMouse.value.copy(pointer);

        renderer.render(scene, camera);
    }

    function start() {
        if (running || document.hidden) return;

        running = true;

        startTime =
            performance.now() -
            uniforms.iTime.value * 1000;

        lastFrameTime = 0;

        frameId = requestAnimationFrame(render);
    }

    function stop() {
        running = false;

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }
    }

    const visibilityObserver = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting) {
                start();
            } else {
                stop();
            }
        },
        { threshold: 0.01 }
    );

    visibilityObserver.observe(container);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else {
            const rect = container.getBoundingClientRect();

            if (
                rect.bottom > 0 &&
                rect.top < window.innerHeight
            ) {
                start();
            }
        }
    });

    resize();

    if (document.visibilityState === 'visible') {
        start();
    }

    console.log('DEEP: optimized original GLSL jellyfish loaded');
})();
