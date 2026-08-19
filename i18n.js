/**
 * Plugin Multidioma para Xispas (Español, Català, English)
 * Botón flotante accesible en la esquina inferior derecha con traducción automática.
 */
(function () {
    // Idiomas soportados
    const languages = {
        es: { name: 'Español', flag: '🇪🇸', code: 'ES' },
        ca: { name: 'Català', flag: '🟡', code: 'CA' },
        en: { name: 'English', flag: '🇬🇧', code: 'EN' }
    };

    // Obtener idioma guardado o español por defecto
    function getSavedLanguage() {
        return localStorage.getItem('xispas_lang') || 'es';
    }

    // Guardar cookie para Google Translate
    function setGoogleTranslateCookie(lang) {
        const domain = window.location.hostname;
        const cookieValue = `/es/${lang}`;
        document.cookie = `googtrans=${cookieValue}; path=/; domain=${domain}`;
        document.cookie = `googtrans=${cookieValue}; path=/;`;
    }

    // Inicializar Google Translate globalmente
    window.googleTranslateElementInit = function () {
        new google.translate.TranslateElement({
            pageLanguage: 'es',
            includedLanguages: 'es,ca,en',
            layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false
        }, 'google_translate_element');
    };

    // Cargar script de Google Translate si no existe
    function loadGoogleTranslateScript() {
        if (!document.getElementById('google-translate-script')) {
            const gtContainer = document.createElement('div');
            gtContainer.id = 'google_translate_element';
            gtContainer.style.display = 'none';
            document.body.appendChild(gtContainer);

            const script = document.createElement('script');
            script.id = 'google-translate-script';
            script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
            document.head.appendChild(script);
        }
    }

    // Crear el widget flotante en la esquina inferior
    function createFloatingWidget() {
        const currentLang = getSavedLanguage();
        
        const widgetHTML = `
            <div id="i18n-widget" class="fixed bottom-6 right-6 z-50 font-sans">
                <div class="relative">
                    <button id="i18n-toggle-btn" 
                            type="button" 
                            class="flex items-center gap-2.5 bg-slate-950 text-white hover:bg-slate-900 border-2 border-emerald-500/80 px-4 py-3 rounded-full shadow-2xl transition-all focus:ring-4 focus:ring-emerald-400 focus:outline-none" 
                            aria-label="Seleccionar idioma"
                            aria-expanded="false"
                            aria-haspopup="true">
                        <span id="current-lang-flag" class="text-xl" aria-hidden="true">${languages[currentLang].flag}</span>
                        <span id="current-lang-code" class="text-xs font-black tracking-wider uppercase text-emerald-400">${languages[currentLang].code}</span>
                        <svg id="i18n-arrow" class="w-4 h-4 text-slate-400 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>

                    <!-- MENÚ DESPLEGABLE -->
                    <div id="i18n-dropdown" class="hidden absolute bottom-full right-0 mb-3 w-48 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden py-2 space-y-1 z-50">
                        <div class="px-4 py-1.5 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider border-b border-slate-900">
                            Idioma / Language
                        </div>
                        <button data-lang="es" class="lang-option w-full flex items-center justify-between px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-900 hover:text-emerald-400 transition text-left">
                            <span class="flex items-center gap-2.5"><span class="text-lg">🇪🇸</span> Español</span>
                            <span class="active-check text-emerald-400 font-extrabold text-xs ${currentLang === 'es' ? '' : 'hidden'}">✓</span>
                        </button>
                        <button data-lang="ca" class="lang-option w-full flex items-center justify-between px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-900 hover:text-emerald-400 transition text-left">
                            <span class="flex items-center gap-2.5"><span class="text-lg">🟡</span> Català</span>
                            <span class="active-check text-emerald-400 font-extrabold text-xs ${currentLang === 'ca' ? '' : 'hidden'}">✓</span>
                        </button>
                        <button data-lang="en" class="lang-option w-full flex items-center justify-between px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-900 hover:text-emerald-400 transition text-left">
                            <span class="flex items-center gap-2.5"><span class="text-lg">🇬🇧</span> English</span>
                            <span class="active-check text-emerald-400 font-extrabold text-xs ${currentLang === 'en' ? '' : 'hidden'}">✓</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', widgetHTML);

        // Ocultar la barra molesta por defecto de Google Translate
        const style = document.createElement('style');
        style.innerHTML = `
            .goog-te-banner-frame { display: none !important; }
            body { top: 0px !important; }
            .goog-te-balloon-frame { display: none !important; }
            #goog-gt-tt { display: none !important; }
            .goog-text-highlight { background: transparent !important; box-shadow: none !important; }
        `;
        document.head.appendChild(style);
    }

    // Conectar eventos del widget flotante
    function setupWidgetEvents() {
        const toggleBtn = document.getElementById('i18n-toggle-btn');
        const dropdown = document.getElementById('i18n-dropdown');
        const arrow = document.getElementById('i18n-arrow');
        const options = document.querySelectorAll('.lang-option');

        if (!toggleBtn || !dropdown) return;

        function toggleDropdown(show) {
            const isExpanded = show !== undefined ? show : dropdown.classList.contains('hidden');
            if (isExpanded) {
                dropdown.classList.remove('hidden');
                toggleBtn.setAttribute('aria-expanded', 'true');
                arrow.classList.add('rotate-180');
            } else {
                dropdown.classList.add('hidden');
                toggleBtn.setAttribute('aria-expanded', 'false');
                arrow.classList.remove('rotate-180');
            }
        }

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleDropdown();
        });

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !toggleBtn.contains(e.target)) {
                toggleDropdown(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                toggleDropdown(false);
            }
        });

        options.forEach(opt => {
            opt.addEventListener('click', (e) => {
                const targetLang = opt.getAttribute('data-lang');
                const currentLang = getSavedLanguage();

                if (targetLang !== currentLang) {
                    localStorage.setItem('xispas_lang', targetLang);
                    setGoogleTranslateCookie(targetLang);

                    // Intentar cambiar selección interna de Google Translate si está cargado
                    const select = document.querySelector('.goog-te-combo');
                    if (select) {
                        select.value = targetLang;
                        select.dispatchEvent(new Event('change'));
                    } else {
                        // Recargar para aplicar cookie
                        window.location.reload();
                    }
                }
                toggleDropdown(false);
            });
        });
    }

    // Inicialización al cargar la página
    document.addEventListener('DOMContentLoaded', () => {
        loadGoogleTranslateScript();
        createFloatingWidget();
        setupWidgetEvents();

        // Aplicar idioma guardado si no es español
        const savedLang = getSavedLanguage();
        if (savedLang !== 'es') {
            setGoogleTranslateCookie(savedLang);
        }
    });
})();
