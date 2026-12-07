
'use strict';

(() => {
    const vertexSource = `
        attribute vec2 a_position;
        varying vec2 v_uv;

        void main() {
            v_uv = a_position * 0.5 + 0.5;
            gl_Position = vec4(a_position, 0.0, 1.0);
        }
    `;

    const fragmentSource = `
        precision mediump float;

        varying vec2 v_uv;
        uniform vec2 u_resolution;
        uniform float u_time;
        uniform vec2 u_mouse;

        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);

            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));

            return mix(
                mix(a, b, f.x),
                mix(c, d, f.x),
                f.y
            );
        }

        float fbm(vec2 p) {
            float value = 0.0;
            float amplitude = 0.5;

            for (int i = 0; i < 3; i++) {
                value += noise(p) * amplitude;
                p *= 2.02;
                amplitude *= 0.5;
            }

            return value;
        }

        void main() {
            vec2 uv = v_uv;
            float aspect = u_resolution.x / max(u_resolution.y, 1.0);

            vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
            float t = u_time * 0.12;

            vec2 mouse = (u_mouse - 0.5) * vec2(aspect, 1.0);
            float mouseDistance = length(p - mouse);
            float mouseInfluence = exp(-mouseDistance * 3.2) * 0.075;

            float n1 = fbm(p * 2.1 + vec2(t * 0.7, -t * 0.35));
            float n2 = fbm(p * 3.4 - vec2(t * 0.25, t * 0.55) + n1 * 0.7);

            float wave = fbm(p * 1.45 + vec2(n2 * 1.4, -t * 0.3));
            wave += mouseInfluence;

            vec3 deep = vec3(0.004, 0.025, 0.055);
            vec3 teal = vec3(0.015, 0.28, 0.34);
            vec3 blue = vec3(0.035, 0.16, 0.42);
            vec3 violet = vec3(0.16, 0.09, 0.38);

            float tealField = smoothstep(0.38, 0.78, wave + n1 * 0.22);
            float blueField = smoothstep(0.30, 0.82, n2 + wave * 0.18);

            float violetField = smoothstep(
                0.48,
                0.88,
                n1 * 0.65 + n2 * 0.45
            );

            vec3 color = deep;
            color = mix(color, blue, blueField * 0.62);
            color = mix(color, teal, tealField * 0.58);
            color = mix(color, violet, violetField * 0.34);

            float centerMask = 1.0 - smoothstep(0.15, 0.95, length(p));

            float glow = pow(
                max(0.0, 1.0 - length(p - vec2(-0.18, 0.12))),
                2.0
            );

            color += vec3(0.015, 0.16, 0.20) * glow * 0.34;
            color += vec3(0.025, 0.055, 0.16) * centerMask * 0.22;

            float vignette = 1.0 - smoothstep(0.18, 1.25, length(p));
            color *= 0.58 + vignette * 0.42;

            float grain = hash(
                floor(uv * u_resolution * 0.5) +
                floor(u_time * 8.0)
            ) - 0.5;

            color += grain * 0.006;

            gl_FragColor = vec4(color, 0.82);
        }
    `;

    function compileShader(gl, type, source) {
        const shader = gl.createShader(type);

        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(
                'DEEP shader compile error:',
                gl.getShaderInfoLog(shader)
            );

            gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    function initDeepShader() {
        const canvas = document.getElementById('deepShader');

        if (!canvas) {
            console.warn('DEEP: canvas #deepShader не найден.');
            return;
        }

        canvas.setAttribute('aria-hidden', 'true');

        const gl = canvas.getContext('webgl', {
            alpha: true,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: 'low-power'
        });

        if (!gl) {
            console.warn('DEEP: WebGL недоступен.');
            return;
        }

        const vertexShader = compileShader(
            gl,
            gl.VERTEX_SHADER,
            vertexSource
        );

        const fragmentShader = compileShader(
            gl,
            gl.FRAGMENT_SHADER,
            fragmentSource
        );

        if (!vertexShader || !fragmentShader) return;

        const program = gl.createProgram();

        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error(
                'DEEP program link error:',
                gl.getProgramInfoLog(program)
            );
            return;
        }

        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);

        gl.useProgram(program);

        const vertices = new Float32Array([
            -1, -1,
             1, -1,
            -1,  1,
            -1,  1,
             1, -1,
             1,  1
        ]);

        const buffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(
            program,
            'a_position'
        );

        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(
            positionLocation,
            2,
            gl.FLOAT,
            false,
            0,
            0
        );

        const resolutionLocation = gl.getUniformLocation(
            program,
            'u_resolution'
        );

        const timeLocation = gl.getUniformLocation(
            program,
            'u_time'
        );

        const mouseLocation = gl.getUniformLocation(
            program,
            'u_mouse'
        );

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        const pointerFine = window.matchMedia(
            '(pointer: fine)'
        ).matches;

        const mouse = { x: 0.5, y: 0.5 };

        let animationId = null;
        let startTime = null;
        let lastFrameTime = 0;
        let isVisible = !document.hidden;

        const FRAME_INTERVAL = 1000 / 30;
        const MAX_DPR = 0.85;

        function resize() {
            const dpr = Math.min(
                window.devicePixelRatio || 1,
                MAX_DPR
            );

            const width = Math.max(
                1,
                Math.floor(window.innerWidth * dpr)
            );

            const height = Math.max(
                1,
                Math.floor(window.innerHeight * dpr)
            );

            if (
                canvas.width !== width ||
                canvas.height !== height
            ) {
                canvas.width = width;
                canvas.height = height;
            }

            gl.viewport(0, 0, width, height);
            gl.uniform2f(resolutionLocation, width, height);

            // Перерисовываем фон после изменения размеров.
            if (reducedMotion.matches) {
                drawStatic();
            }
        }

        function drawStatic() {
            gl.uniform1f(timeLocation, 0);
            gl.uniform2f(mouseLocation, mouse.x, mouse.y);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        function render(timestamp) {
            animationId = null;

            if (!isVisible || reducedMotion.matches) return;

            if (timestamp - lastFrameTime < FRAME_INTERVAL) {
                animationId = requestAnimationFrame(render);
                return;
            }

            lastFrameTime = timestamp;

            if (startTime === null) {
                startTime = timestamp;
            }

            const elapsed = (timestamp - startTime) * 0.001;

            gl.uniform1f(timeLocation, elapsed);
            gl.uniform2f(mouseLocation, mouse.x, mouse.y);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

            animationId = requestAnimationFrame(render);
        }

        function startAnimation() {
            if (
                !reducedMotion.matches &&
                isVisible &&
                animationId === null
            ) {
                animationId = requestAnimationFrame(render);
            }
        }

        function stopAnimation() {
            if (animationId !== null) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        function handleMotionChange() {
            stopAnimation();

            if (reducedMotion.matches) {
                drawStatic();
            } else {
                startTime = null;
                startAnimation();
            }
        }

        if (pointerFine) {
            window.addEventListener('pointermove', event => {
                mouse.x = event.clientX / Math.max(window.innerWidth, 1);
                mouse.y = 1 - event.clientY / Math.max(window.innerHeight, 1);
            }, { passive: true });
        }

        window.addEventListener('resize', resize, { passive: true });

        document.addEventListener('visibilitychange', () => {
            isVisible = !document.hidden;

            if (!isVisible) {
                stopAnimation();
            } else {
                startAnimation();
            }
        });

        if (typeof reducedMotion.addEventListener === 'function') {
            reducedMotion.addEventListener('change', handleMotionChange);
        } else {
            reducedMotion.addListener(handleMotionChange);
        }

        resize();

        if (reducedMotion.matches) {
            drawStatic();
        } else {
            startAnimation();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initDeepShader,
            { once: true }
        );
    } else {
        initDeepShader();
    }
})();
