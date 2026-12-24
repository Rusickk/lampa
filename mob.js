(function () {
    'use strict';

    if (window.plugin_mob_styles_ready) return;
    window.plugin_mob_styles_ready = true;

    // =====================================================================
    // 1. СТИЛИ ДЛЯ МОБИЛЬНЫХ ЭКРАНОВ (<= 480px)
    // =====================================================================
    function injectStyles() {
        if (document.getElementById('lampa-mob-styles')) return;

        var css = [
            '@media screen and (max-width: 480px) {',
            '    /* 1. Отключение тяжелого блюра для разгрузки мобильного GPU */',
            '    .full-start__poster,',
            '    .full-start-new__poster,',
            '    .full-start__poster img,',
            '    .full-start-new__poster img,',
            '    .screensaver__slides-slide img,',
            '    .screensaver__bg,',
            '    .card--collection .card__img {',
            '        filter: none !important;',
            '        -webkit-filter: none !important;',
            '    }',
            '',
            '    .background {',
            '        background: #000 !important;',
            '    }',
            '',
            '    /* 2. Чистый фон без лишних серых плашек и теней */',
            '    .full-start-new__right {',
            '        background: none !important;',
            '        border: none !important;',
            '        border-radius: 0 !important;',
            '        box-shadow: none !important;',
            '        outline: none !important;',
            '        margin-top: -38px !important;',
            '        position: relative !important;',
            '        z-index: 2 !important;',
            '    }',
            '    .full-start-new__right::before,',
            '    .full-start-new__right::after {',
            '        background: none !important;',
            '        box-shadow: none !important;',
            '        border: none !important;',
            '        opacity: 0 !important;',
            '        content: unset !important;',
            '    }',
            '',
            '    /* 3. Исправление отступов: убираем огромную пустоту перед «Подробно» */',
            '    .full-start-new {',
            '        padding-bottom: 0.5em !important;',
            '    }',
            '',
            '    .full-start-new__reactions:empty {',
            '        display: none !important;',
            '        margin: 0 !important;',
            '        min-height: 0 !important;',
            '    }',
            '',
            '    /* Отступ снизу, чтобы описание не упиралось в нижнюю панель навигации */',
            '    .full-descr {',
            '        padding-bottom: 4em !important;',
            '    }',
            '',
            '    /* 4. Задник 16:9 и плавное затемнение постера снизу в чёрный фон */',
            '    .full-start-new__poster {',
            '        position: relative !important;',
            '        padding-bottom: 56.25% !important; /* Ровно 16:9 */',
            '        overflow: visible !important;',
            '    }',
            '',
            '    .full-start-new__poster img,',
            '    .full--poster {',
            '        object-fit: cover !important;',
            '        mask-image: linear-gradient(to bottom,',
            '            rgba(0, 0, 0, 1) 0%,',
            '            rgba(0, 0, 0, 1) 50%,',
            '            rgba(0, 0, 0, 0.8) 70%,',
            '            rgba(0, 0, 0, 0.4) 85%,',
            '            rgba(0, 0, 0, 0) 100%) !important;',
            '        -webkit-mask-image: linear-gradient(to bottom,',
            '            rgba(0, 0, 0, 1) 0%,',
            '            rgba(0, 0, 0, 1) 50%,',
            '            rgba(0, 0, 0, 0.8) 70%,',
            '            rgba(0, 0, 0, 0.4) 85%,',
            '            rgba(0, 0, 0, 0) 100%) !important;',
            '    }',
            '',
            '    .full-start-new__img {',
            '        border-radius: 0 !important;',
            '    }',
            '',
            '    /* 5. Скрытие года и страны над логотипом */',
            '    .full-start-new__head {',
            '        display: none !important;',
            '    }',
            '',
            '    /* 5. Логотип фильма: выравнивание по левому краю и плавное появление */',
            '    .full-start-new__title {',
            '        display: flex !important;',
            '        justify-content: flex-start !important;',
            '        align-items: center !important;',
            '        text-align: left !important;',
            '        margin-bottom: 0.2em !important;',
            '        transition: opacity 0.2s ease !important;',
            '    }',
            '',
            '    .full-start-new__logo {',
            '        max-height: 75px !important;',
            '        max-width: 85% !important;',
            '        width: auto !important;',
            '        height: auto !important;',
            '        object-fit: contain !important;',
            '        display: block !important;',
            '        margin: 0 !important;',
            '        margin-right: auto !important;',
            '        filter: none !important;',
            '        -webkit-filter: none !important;',
            '        opacity: 0;',
            '        animation: logoFadeIn 0.25s ease-out forwards !important;',
            '    }',
            '',
            '    @keyframes logoFadeIn {',
            '        from { opacity: 0; transform: translateY(3px); }',
            '        to { opacity: 1; transform: translateY(0); }',
            '    }',
            '',
            '    /* 6. Убираем затемнение (маску) скролла сверху и снизу экрана */',
            '    .scroll--mask {',
            '        mask-image: none !important;',
            '        -webkit-mask-image: none !important;',
            '    }',
            '',
            '    /* 7. Тонкая минималистичная нижняя панель навигации без подписей */',
            '    .navigation-bar {',
            '        padding: 0 0 18px 0 !important;',
            '        padding-bottom: max(18px, env(safe-area-inset-bottom, 0px)) !important;',
            '        left: 0 !important;',
            '        right: 0 !important;',
            '        bottom: 0 !important;',
            '        background: #000000 !important;',
            '        backdrop-filter: none !important;',
            '        -webkit-backdrop-filter: none !important;',
            '        border: none !important;',
            '        border-top: 1px solid rgba(255, 255, 255, 0.08) !important;',
            '        box-shadow: none !important;',
            '    }',
            '',
            '    .navigation-bar__body,',
            '    body.glass--style .navigation-bar__body,',
            '    body.glass--style-opacity--medium .navigation-bar__body,',
            '    body.glass--style-opacity--blacked .navigation-bar__body,',
            '    body.platform--apple .navigation-bar__body {',
            '        border-radius: 0 !important;',
            '        background: #000000 !important;',
            '        backdrop-filter: none !important;',
            '        -webkit-backdrop-filter: none !important;',
            '        box-shadow: none !important;',
            '        border: none !important;',
            '        padding: 0 !important;',
            '        height: 46px !important;',
            '        display: flex !important;',
            '        align-items: center !important;',
            '        justify-content: space-around !important;',
            '    }',
            '',
            '    .navigation-bar__item {',
            '        flex: 1 1 0 !important;',
            '        height: 100% !important;',
            '        display: flex !important;',
            '        align-items: center !important;',
            '        justify-content: center !important;',
            '        color: rgba(255, 255, 255, 0.45) !important;',
            '        -webkit-tap-highlight-color: transparent !important;',
            '    }',
            '',
            '    .navigation-bar__item.is-active {',
            '        color: #ffffff !important;',
            '    }',
            '',
            '    .navigation-bar__icon {',
            '        width: 24px !important;',
            '        height: 24px !important;',
            '        margin: 0 !important;',
            '        display: flex !important;',
            '        align-items: center !important;',
            '        justify-content: center !important;',
            '    }',
            '',
            '    .navigation-bar__icon svg {',
            '        width: 24px !important;',
            '        height: 24px !important;',
            '        display: block !important;',
            '    }',
            '',
            '    .navigation-bar__item .mob-ico--solid {',
            '        display: none !important;',
            '    }',
            '',
            '    .navigation-bar__item.is-active .mob-ico--outline {',
            '        display: none !important;',
            '    }',
            '',
            '    .navigation-bar__item.is-active .mob-ico--solid {',
            '        display: block !important;',
            '    }',
            '',
            '    .navigation-bar__label {',
            '        display: none !important;',
            '    }',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = 'lampa-mob-styles';
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        (document.head || document.documentElement).appendChild(style);
    }

    injectStyles();

    // =====================================================================
    // 2. КЭШ И ОПТИМИЗАЦИЯ ВЫСОКОГО КАЧЕСТВА (FullHD)
    // =====================================================================

    var logoCache = {};

    function getCachedLogo(id) {
        if (!id) return null;
        if (logoCache[id]) return logoCache[id];
        try {
            if (window.Lampa && Lampa.Storage) {
                var saved = Lampa.Storage.get('mob_logo_' + id, '');
                if (saved) {
                    logoCache[id] = saved;
                    return saved;
                }
            }
        } catch (e) {}
        return null;
    }

    function setCachedLogo(id, filePath) {
        if (!id || !filePath) return;
        logoCache[id] = filePath;
        try {
            if (window.Lampa && Lampa.Storage) {
                Lampa.Storage.set('mob_logo_' + id, filePath);
            }
        } catch (e) {}
    }

    // Повышение качества задника до четкого w1280 (HD / FullHD)
    function upgradeBackdropQuality(activityBody, movie) {
        if (!activityBody || !movie || !movie.backdrop_path) return;
        if (window.innerWidth > 480) return;

        var hdBackdropUrl = '';
        if (window.Lampa && Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
            hdBackdropUrl = Lampa.TMDB.image('/t/p/w1280' + movie.backdrop_path);
        } else if (window.Lampa && Lampa.Api && typeof Lampa.Api.img === 'function') {
            hdBackdropUrl = Lampa.Api.img(movie.backdrop_path, 'w1280');
        } else {
            hdBackdropUrl = 'https://image.tmdb.org/t/p/w1280' + movie.backdrop_path;
        }

        if (hdBackdropUrl) {
            var posterImg = activityBody.find('.full-start-new__poster img, .full--poster');
            if (posterImg.length) {
                var current = posterImg.attr('src') || '';
                if (current !== hdBackdropUrl) {
                    posterImg.attr('src', hdBackdropUrl);
                }
            }
        }
    }

    // Поиск лучшего логотипа по языку
    function findBestLogo(logos) {
        if (!Array.isArray(logos) || !logos.length) return null;

        var lang = 'ru';
        try {
            if (window.Lampa && Lampa.Storage) {
                lang = Lampa.Storage.field('tmdb_lang') || Lampa.Storage.get('language') || 'ru';
            }
        } catch (e) {}

        lang = String(lang).toLowerCase().split(/[-_]/)[0];

        // Приоритеты: язык пользователя -> английский -> без языка -> любой доступный
        var priorities = [lang, 'en', null, ''];
        for (var p = 0; p < priorities.length; p++) {
            var targetLang = priorities[p];
            for (var i = 0; i < logos.length; i++) {
                var item = logos[i];
                if (!item || !item.file_path) continue;
                var itemLang = item.iso_639_1 ? String(item.iso_639_1).toLowerCase() : null;
                if (targetLang === null ? !itemLang : itemLang === targetLang) {
                    return item.file_path;
                }
            }
        }

        return logos[0].file_path || null;
    }

    // Формирование ссылки на логотип в высоком разрешении w500 (вместо мутного w300)
    function getLogoUrl(filePath) {
        if (!filePath) return '';
        var cleanPath = filePath.replace(/\.svg$/i, '.png');
        if (window.Lampa && Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
            return Lampa.TMDB.image('/t/p/w500' + cleanPath);
        }
        if (window.Lampa && Lampa.Api && typeof Lampa.Api.img === 'function') {
            return Lampa.Api.img(cleanPath, 'w500');
        }
        return 'https://image.tmdb.org/t/p/w500' + cleanPath;
    }

    // Мгновенная подстановка и кэширование логотипа
    function applyMovieLogo(activityBody, movie) {
        if (!activityBody || !movie || !movie.id) return;
        if (window.innerWidth > 480) return;

        var titleElem = activityBody.find('.full-start-new__title');
        if (!titleElem.length || titleElem.hasClass('has--logo')) return;

        var origTitleText = titleElem.text().trim();

        function renderLogo(filePath) {
            if (!filePath) return;
            var logoUrl = getLogoUrl(filePath);
            if (!logoUrl) return;

            setCachedLogo(movie.id, filePath);

            var img = new Image();
            img.className = 'full-start-new__logo';
            img.alt = origTitleText;

            img.onload = function () {
                if (!titleElem.closest('body').length) return;
                titleElem.addClass('has--logo');
                titleElem.empty().append(img);
            };

            img.onerror = function () {
                titleElem.text(origTitleText);
            };

            img.src = logoUrl;
        }

        // 1. Проверяем кэш логотипов (мгновенный показ за 0 мс)
        var cached = getCachedLogo(movie.id);
        if (cached) {
            renderLogo(cached);
            return;
        }

        // 2. Проверяем, есть ли уже логотипы в объекте фильма
        if (movie.images && movie.images.logos && movie.images.logos.length > 0) {
            var best = findBestLogo(movie.images.logos);
            if (best) {
                renderLogo(best);
                return;
            }
        }

        // 3. Быстрый параллельный запрос к TMDB Images API
        var type = (movie.type === 'tv' || movie.name || movie.first_air_date) ? 'tv' : 'movie';
        var apiKey = '';
        try {
            if (window.Lampa && Lampa.TMDB && typeof Lampa.TMDB.key === 'function') apiKey = Lampa.TMDB.key();
            else if (window.Lampa && Lampa.Api && typeof Lampa.Api.key === 'function') apiKey = Lampa.Api.key();
        } catch (e) {}

        if (apiKey) {
            var query = type + '/' + movie.id + '/images?api_key=' + apiKey + '&include_image_language=ru,en,null';
            var url = (window.Lampa && Lampa.TMDB && typeof Lampa.TMDB.api === 'function')
                ? Lampa.TMDB.api(query)
                : 'https://api.themoviedb.org/3/' + query;

            var req = (window.Lampa && Lampa.Reguest) ? new Lampa.Reguest() : null;
            if (req && req.silent) {
                req.silent(url, function (json) {
                    if (json && json.logos && json.logos.length > 0) {
                        var bestLogo = findBestLogo(json.logos);
                        if (bestLogo) renderLogo(bestLogo);
                    }
                });
            } else if (window.$ && $.get) {
                $.get(url, function (json) {
                    if (json && json.logos && json.logos.length > 0) {
                        var bestLogo = findBestLogo(json.logos);
                        if (bestLogo) renderLogo(bestLogo);
                    }
                });
            }
        }
    }

    // =====================================================================
    // 3. ТОНКАЯ НИЖНЯЯ ПАНЕЛЬ НАВИГАЦИИ (Главная, Поиск, Закладки, Настройки)
    // =====================================================================
    var navIcons = {
        main:
            '<svg class="mob-ico--outline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M3.5 10.4 10.6 4.1Q12 2.9 13.4 4.1L20.5 10.4Q21 10.9 21 11.7V20Q21 21.5 19.5 21.5H15.1V15.3Q15.1 12.8 12 12.8Q8.9 12.8 8.9 15.3V21.5H4.5Q3 21.5 3 20V11.7Q3 10.9 3.5 10.4Z"/>' +
            '</svg>' +
            '<svg class="mob-ico--solid" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
                '<path d="M3.5 10.4 10.6 4.1Q12 2.9 13.4 4.1L20.5 10.4Q21 10.9 21 11.7V20Q21 21.5 19.5 21.5H15.1V15.3Q15.1 12.8 12 12.8Q8.9 12.8 8.9 15.3V21.5H4.5Q3 21.5 3 20V11.7Q3 10.9 3.5 10.4Z"/>' +
            '</svg>',
        search:
            '<svg class="mob-ico--outline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M8.2 10.6a7.2 7.2 0 1 0 14.4 0a7.2 7.2 0 1 0 -14.4 0Z"/>' +
                '<path d="m20.4 16 3.1 4.1M1 5.2h6M1 10.2h4.5M1 15.2h6"/>' +
            '</svg>' +
            '<svg class="mob-ico--solid" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M8.2 10.6a7.2 7.2 0 1 0 14.4 0a7.2 7.2 0 1 0 -14.4 0Z"/>' +
                '<path d="m20.4 16 3.1 4.1M1 5.2h6M1 10.2h4.5M1 15.2h6"/>' +
            '</svg>',
        bookmarks:
            '<svg class="mob-ico--outline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M6 4.8Q6 3 7.8 3H16.2Q18 3 18 4.8V21L12 17.2L6 21L6 4.8Z"/>' +
            '</svg>' +
            '<svg class="mob-ico--solid" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
                '<path d="M6 4.8Q6 3 7.8 3H16.2Q18 3 18 4.8V21L12 17.2L6 21L6 4.8Z"/>' +
            '</svg>',
        settings:
            '<svg class="mob-ico--outline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="12" cy="12" r="3"/>' +
                '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' +
            '</svg>' +
            '<svg class="mob-ico--solid" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="12" cy="12" r="3" fill="currentColor"/>' +
                '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' +
            '</svg>'
    };

    function updateNavBarActive() {
        var bar = document.querySelector('.navigation-bar');
        if (!bar) return;

        var activeKey = '';
        try {
            var ctrl = window.Lampa && Lampa.Controller && Lampa.Controller.enabled ? Lampa.Controller.enabled() : null;
            var ctrlName = ctrl ? ctrl.name : '';

            if (ctrlName === 'settings') {
                activeKey = 'settings';
            } else if (ctrlName === 'search') {
                activeKey = 'search';
            } else if (window.Lampa && Lampa.Activity && Lampa.Activity.active) {
                var act = Lampa.Activity.active();
                var comp = act ? act.component : '';
                if (comp === 'main') activeKey = 'main';
                else if (comp === 'bookmarks' || comp === 'favorite') activeKey = 'bookmarks';
            }
        } catch (e) {}

        var items = bar.querySelectorAll('.navigation-bar__item');
        for (var i = 0; i < items.length; i++) {
            var action = items[i].getAttribute('data-action');
            if (action === activeKey) {
                items[i].classList.add('is-active');
            } else {
                items[i].classList.remove('is-active');
            }
        }
    }

    function closeOverlaysIfOpen() {
        try {
            var ctrl = window.Lampa && Lampa.Controller && Lampa.Controller.enabled ? Lampa.Controller.enabled() : null;
            if (ctrl && (ctrl.name === 'settings' || ctrl.name === 'search')) {
                Lampa.Controller.back();
            }
        } catch (e) {}
    }

    function handleNavAction(action) {
        if (!window.Lampa) return;

        var ctrl = Lampa.Controller && Lampa.Controller.enabled ? Lampa.Controller.enabled() : null;
        var ctrlName = ctrl ? ctrl.name : '';

        if (action === 'main') {
            closeOverlaysIfOpen();
            var actMain = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
            if (!actMain || actMain.component !== 'main') {
                var src = Lampa.Storage ? Lampa.Storage.field('source') : 'tmdb';
                Lampa.Activity.push({
                    url: '',
                    title: (Lampa.Lang ? Lampa.Lang.translate('title_main') : 'Главная') + ' - ' + String(src).toUpperCase(),
                    component: 'main',
                    source: src
                });
            }
        } else if (action === 'search') {
            if (ctrlName === 'search') {
                Lampa.Controller.back();
            } else {
                if (ctrlName === 'settings') Lampa.Controller.back();
                if (Lampa.Search && typeof Lampa.Search.open === 'function') {
                    Lampa.Search.open();
                }
            }
        } else if (action === 'bookmarks') {
            closeOverlaysIfOpen();
            var actBm = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
            if (!actBm || actBm.component !== 'bookmarks') {
                var bmTitle = Lampa.Lang ? Lampa.Lang.translate('settings_input_links') : 'Закладки';
                if (Lampa.Router && typeof Lampa.Router.call === 'function') {
                    Lampa.Router.call('bookmarks', { title: bmTitle });
                } else {
                    Lampa.Activity.push({
                        url: '',
                        title: bmTitle,
                        component: 'bookmarks',
                        page: 1
                    });
                }
            }
        } else if (action === 'settings') {
            if (ctrlName === 'settings') {
                Lampa.Controller.back();
            } else {
                if (ctrlName === 'search') Lampa.Controller.back();
                Lampa.Controller.toggle('settings');
            }
        }

        setTimeout(updateNavBarActive, 50);
    }

    function setupNavigationBar(attempt) {
        if (window.innerWidth > 480) return;

        var body = document.querySelector('.navigation-bar__body');
        if (!body) {
            if ((attempt || 0) < 20) {
                setTimeout(function () { setupNavigationBar((attempt || 0) + 1); }, 100);
            }
            return;
        }

        if (body.getAttribute('data-mob-custom') === '1') {
            updateNavBarActive();
            return;
        }
        body.setAttribute('data-mob-custom', '1');

        var order = ['main', 'search', 'bookmarks', 'settings'];
        var html = '';
        for (var i = 0; i < order.length; i++) {
            var key = order[i];
            html +=
                '<div class="navigation-bar__item" data-action="' + key + '">' +
                    '<div class="navigation-bar__icon">' + navIcons[key] + '</div>' +
                '</div>';
        }
        body.innerHTML = html;

        var items = body.querySelectorAll('.navigation-bar__item');
        for (var j = 0; j < items.length; j++) {
            (function (item) {
                item.addEventListener('click', function (ev) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    handleNavAction(item.getAttribute('data-action'));
                });
            })(items[j]);
        }

        // Пересчёт высоты экрана Lampa под новую тонкую панель
        if (window.Lampa && Lampa.Layer && typeof Lampa.Layer.update === 'function') {
            setTimeout(function () { Lampa.Layer.update(); }, 50);
        }

        // Отслеживание активной вкладки
        if (window.Lampa && Lampa.Listener) {
            Lampa.Listener.follow('activity', function (e) {
                if (e.type === 'start') updateNavBarActive();
            });
        }
        if (window.Lampa && Lampa.Controller && Lampa.Controller.listener) {
            Lampa.Controller.listener.follow('toggle', function () {
                updateNavBarActive();
            });
        }

        updateNavBarActive();
    }

    // =====================================================================
    // 4. ИНИЦИАЛИЗАЦИЯ И СЛУШАТЕЛИ СОБЫТИЙ LAMPA
    // =====================================================================
    function initPlugin() {
        injectStyles();
        setupNavigationBar(0);

        // Отключаем блюр постеров в настройках Lampa для мобильных
        if (window.innerWidth <= 480) {
            try {
                if (window.lampa_settings) {
                    window.lampa_settings.blur_poster = false;
                }
            } catch (e) {}
        }

        // Обработка карточки фильма: перехватываем как 'start' (моментально), так и 'complite'
        function handleFullCard(e) {
            if (window.innerWidth > 480) return;
            var movieData = (e.data && e.data.movie) || (e.object && e.object.card);
            var bodyElem = e.body || (e.object && e.object.activity && e.object.activity.render && e.object.activity.render());

            if (movieData && bodyElem) {
                upgradeBackdropQuality(bodyElem, movieData);
                applyMovieLogo(bodyElem, movieData);
            }
        }

        if (window.Lampa && Lampa.Listener) {
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'start') {
                    handleFullCard(e);
                } else if (e.type === 'complite' || e.type === 'complete') {
                    handleFullCard(e);
                }
            });
        }
    }

    if (window.appready) {
        initPlugin();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') initPlugin();
        });
    } else {
        document.addEventListener('DOMContentLoaded', initPlugin);
    }
})();
