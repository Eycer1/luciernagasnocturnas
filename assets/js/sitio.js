/* =========================================================================
   Luciérnagas Nocturnas — comportamiento compartido por todas las páginas
   (menú, luciérnagas animadas, apariciones al desplazar, copiar datos, avisos)
   Si cambias este archivo, sube el número ?v= en los <script> de cada página.
   ========================================================================= */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Aviso flotante ---------- */
    var toastTimer;
    window.mostrarAviso = function (texto) {
        var toast = document.getElementById('toast');
        if (!toast) return;
        if (texto) toast.querySelector('span').textContent = texto;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2800);
    };

    /* ---------- Copiar datos (botones con data-copy) ---------- */
    document.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-copy]');
        if (!btn) return;
        var texto = btn.getAttribute('data-copy');
        var aviso = btn.getAttribute('data-copy-msg') || '¡Datos copiados al portapapeles!';
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(texto).then(function () { mostrarAviso(aviso); }, function () { copiarRespaldo(texto, aviso); });
        } else {
            copiarRespaldo(texto, aviso);
        }
    });
    function copiarRespaldo(texto, aviso) {
        var ta = document.createElement('textarea');
        ta.value = texto;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); mostrarAviso(aviso); } catch (err) { console.error('No se pudo copiar', err); }
        ta.remove();
    }

    /* ---------- Barra de navegación y botón "volver arriba" ---------- */
    var nav = document.querySelector('.nav');
    var toTop = document.querySelector('.to-top');
    function onScroll() {
        var y = window.scrollY;
        if (nav) nav.classList.toggle('is-scrolled', y > 40);
        if (toTop) toTop.classList.toggle('is-visible', y > 600);
    }
    // Botón "¡Quiero ayudar!" fijo en el móvil: aparece tras la portada y se oculta
    // cuando ya se ve la sección de ayuda o el pie de página ([data-hide-donate]).
    var donate = document.querySelector('.mobile-donate');
    var ocultan = document.querySelectorAll('[data-hide-donate]');
    function onScrollDonate() {
        if (!donate) return;
        var vh = window.innerHeight;
        var tapado = Array.prototype.some.call(ocultan, function (el) {
            var r = el.getBoundingClientRect();
            return r.top < vh - 80 && r.bottom > 0;
        });
        donate.classList.toggle('is-visible', window.scrollY > vh * 0.7 && !tapado);
    }
    window.addEventListener('scroll', onScrollDonate, { passive: true });
    onScrollDonate();
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

    /* ---------- Menú móvil ---------- */
    var menuBtn = document.querySelector('.menu-btn');
    var menu = document.getElementById('mobile-menu');
    function setMenu(abierto) {
        if (!menu || !menuBtn) return;
        menu.classList.toggle('is-open', abierto);
        document.documentElement.classList.toggle('menu-open', abierto);
        menuBtn.setAttribute('aria-expanded', String(abierto));
        menuBtn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        menuBtn.querySelector('i').className = abierto ? 'fas fa-times' : 'fas fa-bars';
        if (abierto) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    }
    if (menuBtn && menu) {
        setMenu(false);
        menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
        menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
        window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
    }

    /* ---------- Enlace activo según la sección visible ---------- */
    var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    if (navLinks.length && 'IntersectionObserver' in window) {
        var porId = {};
        navLinks.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
        var secObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navLinks.forEach(function (a) { a.classList.remove('is-active'); });
                var link = porId[entry.target.id];
                if (link) link.classList.add('is-active');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(porId).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
    }

    /* ---------- Aparición al desplazar ---------- */
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        var revObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revObs.unobserve(entry.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        reveals.forEach(function (el) { revObs.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------- Luciérnagas (canvas.fireflies) ---------- */
    document.querySelectorAll('canvas.fireflies').forEach(function (canvas) {
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        var w = 0, h = 0, flies = [], running = false, visible = true, frame;
        var densidad = Number(canvas.getAttribute('data-density')) || 1;

        function crear() {
            return {
                x: Math.random() * w,
                y: Math.random() * h,
                r: Math.random() * 1.5 + 0.7,
                ang: Math.random() * Math.PI * 2,
                vel: Math.random() * 0.3 + 0.08,
                fase: Math.random() * Math.PI * 2,
                ritmo: Math.random() * 0.018 + 0.006
            };
        }
        function medir() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.round(Math.min(80, (w * h) / 16000) * densidad);
            flies = [];
            for (var i = 0; i < n; i++) flies.push(crear());
            if (reduceMotion) dibujar(false);
        }
        function dibujar(mover) {
            ctx.clearRect(0, 0, w, h);
            for (var i = 0; i < flies.length; i++) {
                var f = flies[i];
                if (mover) {
                    f.ang += (Math.random() - 0.5) * 0.25;
                    f.x += Math.cos(f.ang) * f.vel;
                    f.y += Math.sin(f.ang) * f.vel - 0.06;
                    f.fase += f.ritmo;
                    if (f.x < -20) f.x = w + 20; else if (f.x > w + 20) f.x = -20;
                    if (f.y < -20) { f.y = h + 20; f.x = Math.random() * w; } else if (f.y > h + 20) f.y = -20;
                }
                var brillo = Math.pow((Math.sin(f.fase) + 1) / 2, 2);
                var alfa = 0.08 + brillo * 0.92;
                var radio = f.r * 9;
                var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radio);
                g.addColorStop(0, 'rgba(255, 236, 170,' + alfa + ')');
                g.addColorStop(0.18, 'rgba(253, 203, 88,' + (alfa * 0.55) + ')');
                g.addColorStop(1, 'rgba(253, 203, 88, 0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(f.x, f.y, radio, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        function bucle() {
            if (!running) return;
            dibujar(true);
            frame = requestAnimationFrame(bucle);
        }
        function actualizar() {
            var debe = visible && !document.hidden && !reduceMotion;
            if (debe && !running) { running = true; frame = requestAnimationFrame(bucle); }
            else if (!debe && running) { running = false; cancelAnimationFrame(frame); }
        }

        medir();
        var resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                // En el móvil la barra del navegador cambia la altura al desplazar: no reiniciar por eso.
                if (canvas.clientWidth === w && Math.abs(canvas.clientHeight - h) < 160) return;
                medir();
            }, 150);
        });
        document.addEventListener('visibilitychange', actualizar);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; actualizar(); }).observe(canvas);
        }
        actualizar();
    });

    /* ---------- Video de la portada ----------
       Se muestra la imagen fija hasta que haya video suficiente para reproducirlo sin trabas;
       entonces arranca desde el inicio y aparece con un fundido. Se pausa fuera de pantalla
       y no se reproduce con "reducir movimiento". */
    document.querySelectorAll('video[data-hero-video]').forEach(function (video) {
        if (reduceMotion) return;
        var listo = false, enPantalla = true;
        // Se reproduce oculto desde el principio (así iPhone también descarga el video)
        // y se muestra cuando ya hay suficiente descargado.
        function reproducir() {
            if (!enPantalla) return;
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
        }
        function alEstarListo() {
            if (listo) return;
            listo = true;
            video.currentTime = 0;
            video.classList.add('is-ready');
            reproducir();
        }
        if (video.readyState >= 4) alEstarListo();
        else {
            video.addEventListener('canplaythrough', alEstarListo, { once: true });
            // Respaldo para conexiones lentas o navegadores que no emiten canplaythrough
            setTimeout(function () { if (video.readyState >= 3) alEstarListo(); }, 6000);
            reproducir();
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                enPantalla = entries[0].isIntersecting;
                if (enPantalla) reproducir(); else video.pause();
            }).observe(video);
        }
    });

    /* ---------- Año del pie de página ---------- */
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
