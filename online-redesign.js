(function () {
    'use strict';

    if (window.plugin_online_redesign_ready) return;
    window.plugin_online_redesign_ready = true;

    // SVG-иконка озвучки (передана пользователем)
    var VOICE_SVG =
        '<svg class="or-voice-ico" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M14.4085 4.52687C14.4085 2.02675 12.3818 0 9.88165 0C7.38153 0 5.35478 2.02675 5.35478 4.52687V10.3471C5.35478 12.8473 7.38153 14.874 9.88165 14.874C12.3818 14.874 14.4085 12.8473 14.4085 10.3471V4.52687Z" fill="currentColor"></path>' +
        '<path d="M4.31538 11.9269C4.11641 11.4295 3.55187 11.1876 3.05445 11.3865C2.55703 11.5855 2.31508 12.15 2.51405 12.6475L4.31538 11.9269ZM17.2493 12.6475C17.4483 12.15 17.2063 11.5855 16.7089 11.3865C16.2115 11.1876 15.647 11.4295 15.448 11.9269L17.2493 12.6475ZM2.51405 12.6475C3.96832 16.2831 6.93607 17.7841 9.88167 17.7841V15.844C7.65371 15.844 5.44789 14.7582 4.31538 11.9269L2.51405 12.6475ZM9.88167 17.7841C12.8273 17.7841 15.795 16.2831 17.2493 12.6475L15.448 11.9269C14.3155 14.7582 12.1096 15.844 9.88167 15.844V17.7841Z" fill="currentColor"></path>' +
        '<path d="M11.1751 17.4609C11.1751 16.7466 10.596 16.1675 9.88166 16.1675C9.16734 16.1675 8.58827 16.7466 8.58827 17.4609V18.7543C8.58827 19.4686 9.16734 20.0477 9.88166 20.0477C10.596 20.0477 11.1751 19.4686 11.1751 18.7543V17.4609Z" fill="currentColor"></path>' +
        '</svg>';

    var PLAY_SVG =
        '<svg class="or-play-ico" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l10.8-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14z"></path>' +
        '</svg>';

    // Кэш количества озвучек по балансерам: { "balanser": count }
    var voiceCountCache = {};
    var currentBalanser = '';
    var currentVoiceCount = 0;
    var currentSeasonEpisodes = {}; // { "s:e": { overview, air_date, vote_average } }

    // -------------------------------------------------------------------------
    // 1. Форматирование качества: 2160p -> 4K, 1080p -> FLHD, 720p -> HD, ~2160p -> ~4K
    // -------------------------------------------------------------------------
    function formatQualityToken(raw) {
        if (!raw) return null;
        var s = String(raw).trim();
        if (!s) return null;

        var approx = /~/.test(s);
        var prefix = approx ? '~' : '';
        var tag = '';
        var cls = 'or-q-sd';

        if (/2160|4k|uhd/i.test(s)) {
            tag = prefix + '4K';
            cls = 'or-q-4k';
        } else if (/1440|2k/i.test(s)) {
            tag = prefix + '2K';
            cls = 'or-q-4k';
        } else if (/1080|fhd|flhd/i.test(s)) {
            tag = prefix + 'FLHD';
            cls = 'or-q-fhd';
        } else if (/720|\bhd\b/i.test(s)) {
            tag = prefix + 'HD';
            cls = 'or-q-hd';
        } else if (/480|360|\bsd\b/i.test(s)) {
            tag = prefix + 'SD';
            cls = 'or-q-sd';
        } else {
            return { tag: s, extra: '', cls: 'or-q-sd' };
        }

        // Дополнительный формат, например WEB-DLRip / WEBRip / BDRip / HDR
        var extraMatch = s.match(/(WEB-DLRip|WEB-DL|WEBRip|BDRip|BluRay|HDTVRip|HDTV|DVDRip|HDR10?\+?|Dolby\s*Vision)/i);
        var extra = extraMatch ? extraMatch[1] : '';

        return { tag: tag, extra: extra, cls: cls };
    }

    function renderQualityBadge(raw) {
        var q = formatQualityToken(raw);
        if (!q) return '';
        var html = '<span class="or-badge ' + q.cls + '">' + escapeHtml(q.tag) + '</span>';
        if (q.extra) {
            html += '<span class="or-badge or-q-extra">' + escapeHtml(q.extra) + '</span>';
        }
        return html;
    }

    function renderVoiceBadge(count) {
        if (!count || count <= 0) return '';
        return '<span class="or-voice-badge" title="Озвучек: ' + count + '">' + VOICE_SVG + '<span>' + count + '</span></span>';
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // -------------------------------------------------------------------------
    // 2. Перехватчик ответов /lite/* (только чтение!) для подсчёта озвучек
    // -------------------------------------------------------------------------
    function parseVoicesFromResponse(url, responseText) {
        try {
            if (!url || url.indexOf('/lite/') === -1) return;
            var m = url.match(/\/lite\/([a-z0-9_-]+)/i);
            if (!m) return;
            var balanser = m[1].toLowerCase();
            if (balanser === 'events') return;

            currentBalanser = balanser;
            var count = 0;

            if (typeof responseText === 'string') {
                var trimmed = responseText.trim();
                if (trimmed.charAt(0) === '{') {
                    var json = JSON.parse(trimmed);
                    if (Array.isArray(json.voice) && json.voice.length > 0) {
                        count = json.voice.length;
                    } else if (json.type === 'movie' && Array.isArray(json.data)) {
                        var vset = {};
                        json.data.forEach(function (d) {
                            var vn = (d.voice_name || d.translate || d.details || '').trim();
                            if (vn) vset[vn] = true;
                        });
                        count = Object.keys(vset).length || json.data.length;
                    }
                } else if (trimmed.indexOf('<div') !== -1) {
                    var btns = trimmed.match(/class="[^"]*videos__button[^"]*"/g);
                    if (btns && btns.length > 0) {
                        count = btns.length;
                    }
                }
            }

            if (count > 0) {
                voiceCountCache[balanser] = count;
                currentVoiceCount = count;
                scheduleEnhance();
            }
        } catch (e) {}
    }

    function hookAjaxObserver() {
        if (window.jQuery && !window.jQuery.__orHooked) {
            window.jQuery.__orHooked = true;
            window.jQuery(document).ajaxComplete(function (_event, xhr, settings) {
                try {
                    if (settings && settings.url && xhr && typeof xhr.responseText === 'string') {
                        parseVoicesFromResponse(settings.url, xhr.responseText);
                    }
                } catch (e) {}
            });
        }
    }

    // -------------------------------------------------------------------------
    // 3. Подгрузка описаний серий (overview) из TMDB для текущего сериала
    // -------------------------------------------------------------------------
    function loadTmdbSeasonOverview(movieId, seasonNum) {
        if (!movieId || !seasonNum || !window.Lampa || !Lampa.Api) return;
        var key = movieId + ':' + seasonNum;
        if (currentSeasonEpisodes[key]) return;
        currentSeasonEpisodes[key] = 'loading';

        try {
            Lampa.Api.seasons({ id: movieId }, [seasonNum], function (res) {
                var map = {};
                var list = (res && res[seasonNum] && res[seasonNum].episodes) ? res[seasonNum].episodes : [];
                list.forEach(function (ep) {
                    if (ep && ep.episode_number) {
                        map[ep.episode_number] = {
                            overview: ep.overview || '',
                            air_date: ep.air_date || '',
                            vote_average: ep.vote_average || 0
                        };
                    }
                });
                currentSeasonEpisodes[key] = map;
                scheduleEnhance();
            });
        } catch (e) {}
    }

    function getActiveMovie() {
        try {
            var act = Lampa.Activity.active();
            if (act && act.movie) return act.movie;
        } catch (e) {}
        return null;
    }

    // -------------------------------------------------------------------------
    // 4. Улучшение DOM: список источников + карточки серий/фильмов
    // -------------------------------------------------------------------------
    function enhanceBalancerItems() {
        // 4a. Пункты в окне выбора источника (.selectbox-item)
        var items = document.querySelectorAll('.selectbox-item');
        for (var i = 0; i < items.length; i++) {
            var el = items[i];
            var titleEl = el.querySelector('.selectbox-item__title');
            if (!titleEl || titleEl.getAttribute('data-or-done') === '1') continue;

            var rawText = (titleEl.textContent || '').trim();
            // Формат Lampac: "KinoPub - 2160p", "LostFilm - ~ 1080p", "Торренты - ~ 2160p"
            var m = rawText.match(/^(.+?)\s*[-–—]\s*(~?\s*(?:2160p|1440p|1080p|720p|480p|360p|4K|UHD|FHD|HD|SD).*)$/i);
            if (!m) continue;

            var namePart = m[1].trim();
            var qualPart = m[2].trim();
            var key = namePart.toLowerCase().replace(/[^a-z0-9а-яё]/gi, '');

            var vCount = voiceCountCache[key] || 0;
            if (!vCount) {
                // Проверяем частичное совпадение (например "Торренты" -> "pidtor")
                if (key.indexOf('торрент') !== -1) vCount = voiceCountCache['pidtor'] || 0;
            }

            var badges = '<span class="or-src-badges">' + renderQualityBadge(qualPart) + renderVoiceBadge(vCount) + '</span>';
            titleEl.innerHTML = '<span class="or-src-name">' + escapeHtml(namePart) + '</span>' + badges;
            titleEl.setAttribute('data-or-done', '1');
        }

        // 4b. Верхняя кнопка-пилюля выбранного источника (.filter--sort)
        var sortBtn = document.querySelector('.filter--sort > div');
        if (sortBtn && sortBtn.getAttribute('data-or-raw') !== sortBtn.textContent) {
            var txt = (sortBtn.textContent || '').trim();
            var sm = txt.match(/^(.+?)\s*[-–—]\s*(~?\s*(?:2160p|1440p|1080p|720p|480p|360p|4K|UHD|FHD|HD|SD).*)$/i);
            if (sm) {
                var sName = sm[1].trim();
                var sQual = sm[2].trim();
                var vCnt = voiceCountCache[currentBalanser] || currentVoiceCount || 0;
                sortBtn.innerHTML =
                    '<span class="or-src-name">' + escapeHtml(sName) + '</span> ' +
                    renderQualityBadge(sQual) + renderVoiceBadge(vCnt);
                sortBtn.setAttribute('data-or-raw', sortBtn.textContent);
            }
        }
    }

    function enhanceEpisodeCards() {
        var cards = document.querySelectorAll('.online-prestige--full');
        if (!cards.length) return;

        var movie = getActiveMovie();
        var movieId = movie ? movie.id : null;

        // Группируем родительский контейнер в сетку
        var firstParent = cards[0].parentElement;
        if (firstParent && !firstParent.classList.contains('or-cards-grid')) {
            firstParent.classList.add('or-cards-grid');
        }

        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            if (card.getAttribute('data-or-card') === '1') {
                // Попробуем дозаполнить описание, если оно подгрузилось из TMDB
                fillOverviewIfReady(card, movieId);
                continue;
            }

            card.setAttribute('data-or-card', '1');

            var imgBox = card.querySelector('.online-prestige__img');
            var body = card.querySelector('.online-prestige__body');
            var timeEl = card.querySelector('.online-prestige__time');
            var timelineEl = card.querySelector('.online-prestige__timeline');
            var qualityEl = card.querySelector('.online-prestige__quality');
            var infoEl = card.querySelector('.online-prestige__info');

            // 1. Оверлей на превью-кадре: S1:E1 (сверху слева), длительность (снизу справа), кнопка play и прогресс-бар
            if (imgBox) {
                if (!imgBox.querySelector('.or-play-overlay')) {
                    var playOv = document.createElement('div');
                    playOv.className = 'or-play-overlay';
                    playOv.innerHTML = PLAY_SVG;
                    imgBox.appendChild(playOv);
                }

                // Номер серии S1:E1
                var epNumEl = imgBox.querySelector('.online-prestige__episode-number');
                var dataObj = null;
                try {
                    if (window.jQuery) dataObj = window.jQuery(card).data();
                } catch (e) {}

                var sNum = card.getAttribute('data-s') || (dataObj && dataObj.season) || '';
                var eNum = card.getAttribute('data-e') || (dataObj && dataObj.episode) || '';

                if (!eNum && epNumEl) {
                    eNum = (epNumEl.textContent || '').trim();
                }

                if (eNum) {
                    var seLabel = sNum ? ('S' + sNum + ':E' + eNum) : ('E' + eNum);
                    card.setAttribute('data-or-s', sNum || '1');
                    card.setAttribute('data-or-e', String(parseInt(eNum, 10) || eNum));

                    var seBadge = document.createElement('div');
                    seBadge.className = 'or-se-badge';
                    seBadge.textContent = seLabel;
                    imgBox.appendChild(seBadge);

                    if (movieId) loadTmdbSeasonOverview(movieId, parseInt(sNum || '1', 10));
                }

                // Переносим время внутрь превью (снизу справа)
                if (timeEl && (timeEl.textContent || '').trim()) {
                    var durBadge = document.createElement('div');
                    durBadge.className = 'or-dur-badge';
                    durBadge.textContent = timeEl.textContent.trim();
                    imgBox.appendChild(durBadge);
                    timeEl.style.display = 'none';
                }

                // Переносим timeline на нижний край превью
                if (timelineEl) {
                    timelineEl.classList.add('or-img-timeline');
                    imgBox.appendChild(timelineEl);
                }
            }

            // 2. Форматируем качество [4K] / [FLHD] / [HD] + иконка озвучки и кол-во
            if (qualityEl) {
                var rawQ = (qualityEl.textContent || '').trim();
                var vCount = voiceCountCache[currentBalanser] || currentVoiceCount || 0;
                var renderedQ = renderQualityBadge(rawQ) + renderVoiceBadge(vCount);
                if (renderedQ) {
                    qualityEl.innerHTML = renderedQ;
                    qualityEl.style.display = 'inline-flex';
                }
            }

            // 3. Добавляем слот для описания серии под инфой
            if (body && !body.querySelector('.or-overview')) {
                var ov = document.createElement('div');
                ov.className = 'or-overview';
                body.appendChild(ov);
                fillOverviewIfReady(card, movieId);
            }
        }
    }

    function fillOverviewIfReady(card, movieId) {
        if (!movieId) return;
        var ovEl = card.querySelector('.or-overview');
        if (!ovEl || ovEl.textContent) return;

        var s = parseInt(card.getAttribute('data-or-s') || '0', 10);
        var e = parseInt(card.getAttribute('data-or-e') || '0', 10);
        if (!s || !e) return;

        var map = currentSeasonEpisodes[movieId + ':' + s];
        if (map && map !== 'loading' && map[e] && map[e].overview) {
            ovEl.textContent = map[e].overview;
        }
    }

    var enhanceTimer = null;
    function scheduleEnhance() {
        if (enhanceTimer) return;
        enhanceTimer = setTimeout(function () {
            enhanceTimer = null;
            enhanceBalancerItems();
            enhanceEpisodeCards();
        }, 60);
    }

    // -------------------------------------------------------------------------
    // 5. Стили (современный дизайн карточек 16:9 + бейджи)
    // -------------------------------------------------------------------------
    function injectStyles() {
        if (document.getElementById('or-redesign-css')) return;
        var style = document.createElement('style');
        style.id = 'or-redesign-css';
        style.textContent = [
            /* Бейджи качества и озвучки */
            '.or-src-badges { display: inline-flex; align-items: center; gap: 6px; margin-left: 8px; vertical-align: middle; }',
            '.or-badge { display: inline-flex; align-items: center; justify-content: center; padding: 2px 6px; border-radius: 5px; font-size: 0.78em; font-weight: 700; letter-spacing: 0.03em; line-height: 1.15; }',
            '.or-q-4k { background: rgba(255, 196, 0, 0.22); color: #ffd54f; border: 1px solid rgba(255, 213, 79, 0.45); }',
            '.or-q-fhd { background: rgba(96, 165, 250, 0.22); color: #93c5fd; border: 1px solid rgba(147, 197, 253, 0.4); }',
            '.or-q-hd { background: rgba(52, 211, 153, 0.2); color: #6ee7b7; border: 1px solid rgba(110, 231, 183, 0.35); }',
            '.or-q-sd { background: rgba(255, 255, 255, 0.14); color: rgba(255, 255, 255, 0.85); border: 1px solid rgba(255, 255, 255, 0.22); }',
            '.or-q-extra { background: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.78); border: 1px solid rgba(255, 255, 255, 0.18); font-weight: 600; }',
            '.or-voice-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border-radius: 5px; background: rgba(255, 255, 255, 0.12); color: rgba(255, 255, 255, 0.92); font-size: 0.78em; font-weight: 600; line-height: 1.15; }',
            '.or-voice-ico { width: 12px; height: 12px; flex-shrink: 0; }',

            /* Сетка карточек серий */
            '.or-cards-grid { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25em; align-items: start; padding-top: 0.4em; }',
            '@media (max-width: 1100px) { .or-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
            '@media (max-width: 640px) { .or-cards-grid { grid-template-columns: 1fr; } }',
            '.or-cards-grid > .online-prestige-watched, .or-cards-grid > .online-prestige--folder { grid-column: 1 / -1; }',

            /* Сама карточка как на референсе */
            '.or-cards-grid .online-prestige--full { display: flex !important; flex-direction: column !important; background: transparent !important; border: none !important; padding: 0 !important; margin: 0 !important; border-radius: 12px; overflow: visible; transition: transform 0.18s ease; }',
            '.or-cards-grid .online-prestige--full.focus { transform: translateY(-2px); background: transparent !important; box-shadow: none !important; }',
            '.or-cards-grid .online-prestige--full.focus::after { display: none !important; }',

            /* Большой кадр 16:9 */
            '.or-cards-grid .online-prestige--full .online-prestige__img { position: relative !important; width: 100% !important; height: auto !important; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; background: rgba(255, 255, 255, 0.08); margin: 0 0 0.65em 0 !important; flex-shrink: 0; border: 2.5px solid transparent; transition: border-color 0.18s ease, box-shadow 0.18s ease; }',
            '.or-cards-grid .online-prestige--full.focus .online-prestige__img { border-color: #ffffff; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55); }',
            '.or-cards-grid .online-prestige--full .online-prestige__img img { width: 100% !important; height: 100% !important; object-fit: cover !important; display: block; }',
            '.or-cards-grid .online-prestige--full .online-prestige__episode-number { display: none !important; }',

            /* Оверлеи на кадре */
            '.or-se-badge { position: absolute; top: 8px; left: 8px; padding: 3px 8px; border-radius: 6px; background: rgba(0, 0, 0, 0.68); backdrop-filter: blur(6px); color: #fff; font-size: 0.8em; font-weight: 700; letter-spacing: 0.02em; z-index: 2; }',
            '.or-dur-badge { position: absolute; bottom: 10px; right: 8px; padding: 2px 7px; border-radius: 5px; background: rgba(0, 0, 0, 0.68); backdrop-filter: blur(6px); color: #fff; font-size: 0.78em; font-weight: 600; z-index: 2; }',
            '.or-play-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.18); opacity: 0; transition: opacity 0.18s ease; z-index: 1; }',
            '.or-cards-grid .online-prestige--full.focus .or-play-overlay { opacity: 1; }',
            '.or-play-ico { width: 44px; height: 44px; color: rgba(255, 255, 255, 0.92); filter: drop-shadow(0 2px 10px rgba(0,0,0,0.6)); }',

            /* Прогресс-бар внизу кадра */
            '.or-img-timeline { position: absolute !important; left: 8px; right: 8px; bottom: 4px; margin: 0 !important; z-index: 3; }',
            '.or-img-timeline .time-line { height: 3px !important; background: rgba(255, 255, 255, 0.28) !important; border-radius: 3px; }',
            '.or-img-timeline .time-line > div { background: #ffffff !important; border-radius: 3px; }',

            /* Инфо-блок под кадром */
            '.or-cards-grid .online-prestige--full .online-prestige__body { padding: 0 2px !important; width: 100%; display: flex; flex-direction: column; gap: 5px; }',
            '.or-cards-grid .online-prestige--full .online-prestige__head { order: 2; margin: 0 !important; }',
            '.or-cards-grid .online-prestige--full .online-prestige__title { font-size: 1.05em !important; font-weight: 700 !important; color: #fff; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
            '.or-cards-grid .online-prestige--full .online-prestige__footer { order: 1; display: flex !important; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin: 0 !important; }',
            '.or-cards-grid .online-prestige--full .online-prestige__info { font-size: 0.82em !important; color: rgba(255, 255, 255, 0.78); display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }',
            '.or-cards-grid .online-prestige--full .online-prestige__quality { display: inline-flex; align-items: center; gap: 5px; font-size: 0.9em; padding: 0 !important; background: transparent !important; border: none !important; }',
            '.or-overview { order: 3; font-size: 0.8em; line-height: 1.38; color: rgba(255, 255, 255, 0.65); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }'
        ].join('\n');
        document.head.appendChild(style);
    }

    // -------------------------------------------------------------------------
    // 6. Инициализация
    // -------------------------------------------------------------------------
    function startPlugin() {
        injectStyles();
        hookAjaxObserver();

        if (typeof MutationObserver !== 'undefined' && document.body) {
            new MutationObserver(function () {
                scheduleEnhance();
            }).observe(document.body, { childList: true, subtree: true });
        }

        scheduleEnhance();
    }

    if (window.appready) {
        startPlugin();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    } else {
        document.addEventListener('DOMContentLoaded', startPlugin);
    }
})();
