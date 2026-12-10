(function () {
    'use strict';

    if (window.plugin_online_redesign_ready) return;
    window.plugin_online_redesign_ready = true;

    // SVG-иконка озвучки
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

    // Кэш по текущей карточке
    var voiceCache = {};          // { "movieId:balanser": count }
    var nameToBalanser = {};      // { "торренты": "pidtor", "lostfilm": "lostfilm", ... }
    var balanserUrls = {};        // { "balanser": "https://.../lite/..." }
    var probedKeys = {};          // чтобы не дёргать один и тот же балансер повторно
    var currentBalanser = '';
    var currentSeasonEpisodes = {};

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function normKey(s) {
        return String(s || '').toLowerCase().replace(/[^a-z0-9а-яё]/gi, '');
    }

    function getActiveMovie() {
        try {
            var act = Lampa.Activity.active();
            if (act && act.movie) return act.movie;
        } catch (e) {}
        return null;
    }

    function getMovieId() {
        var m = getActiveMovie();
        return m ? String(m.id) : '0';
    }

    // -------------------------------------------------------------------------
    // 1. Форматирование качества строго в квадратных скобках: [4K], [~4K], [FLHD], [~FLHD], [HD], [SD]
    // -------------------------------------------------------------------------
    function formatQualityBracket(raw) {
        if (!raw) return '';
        var s = String(raw).trim();
        if (!s) return '';

        var prefix = /~/.test(s) ? '~' : '';
        var tag = '';

        if (/2160|4k|uhd/i.test(s)) tag = prefix + '4K';
        else if (/1440|2k/i.test(s)) tag = prefix + '2K';
        else if (/1080|fhd|flhd/i.test(s)) tag = prefix + 'FLHD';
        else if (/720|\bhd\b/i.test(s)) tag = prefix + 'HD';
        else if (/480|360|\bsd\b/i.test(s)) tag = prefix + 'SD';
        else return '[' + escapeHtml(s) + ']';

        return '[' + tag + ']';
    }

    function renderVoiceInline(count) {
        if (!count || count <= 0) return '';
        return '<span class="or-voice-inline">' + VOICE_SVG + '<span>' + count + '</span></span>';
    }

    // -------------------------------------------------------------------------
    // 2. Подсчёт озвучек из ответа /lite/* (и для фильмов, и для сериалов)
    // -------------------------------------------------------------------------
    function countVoicesFromBody(body) {
        if (!body || typeof body !== 'string') return 0;
        var trimmed = body.trim();

        // JSON-ответ (rjson=true)
        if (trimmed.charAt(0) === '{') {
            try {
                var json = JSON.parse(trimmed);
                if (Array.isArray(json.voice) && json.voice.length > 0) {
                    return json.voice.length;
                }
                if (json.type === 'movie' && Array.isArray(json.data) && json.data.length > 0) {
                    var set = {};
                    json.data.forEach(function (d) {
                        var vn = (d.voice_name || d.translate || d.details || d.title || '').trim();
                        if (vn) set[vn] = true;
                    });
                    return Object.keys(set).length || json.data.length;
                }
                if (json.type === 'episode' && Array.isArray(json.data) && json.data.length > 0) {
                    return 1;
                }
            } catch (e) {}
            return 0;
        }

        // HTML-ответ (стандартный режим Lampac online.js)
        if (trimmed.indexOf('<div') !== -1) {
            var voiceBtns = trimmed.match(/class="[^"]*videos__button[^"]*"/g);
            if (voiceBtns && voiceBtns.length > 0) {
                return voiceBtns.length;
            }
            var movieItems = trimmed.match(/class="[^"]*videos__movie[^"]*"/g);
            if (movieItems && movieItems.length > 0) {
                if (/\se="[0-9]+"/.test(trimmed)) {
                    return 1;
                }
                return movieItems.length;
            }
        }

        return 0;
    }

    function saveVoiceCount(balanser, count) {
        if (!balanser || !count || count <= 0) return;
        var key = getMovieId() + ':' + balanser.toLowerCase();
        if (voiceCache[key] !== count) {
            voiceCache[key] = count;
            scheduleEnhance();
        }
    }

    function getVoiceCount(balanserOrName) {
        var mid = getMovieId();
        var k = normKey(balanserOrName);
        if (voiceCache[mid + ':' + k]) return voiceCache[mid + ':' + k];
        var mapped = nameToBalanser[k];
        if (mapped && voiceCache[mid + ':' + mapped]) return voiceCache[mid + ':' + mapped];
        return 0;
    }

    // Подгружаем кол-во озвучек для балансеров из /lifeevents (фоном, не мешая UI)
    function probeBalanserVoices(balanser, url) {
        if (!balanser || !url) return;
        var mid = getMovieId();
        var key = mid + ':' + balanser;
        if (voiceCache[key] || probedKeys[key]) return;
        probedKeys[key] = true;

        var probeUrl = url;
        if (probeUrl.indexOf('rjson=') === -1) {
            probeUrl += (probeUrl.indexOf('?') === -1 ? '?' : '&') + 'rjson=false';
        }

        try {
            fetch(probeUrl, { credentials: 'include' })
                .then(function (r) { return r.ok ? r.text() : ''; })
                .then(function (txt) {
                    if (!txt) return;
                    var cnt = countVoicesFromBody(txt);
                    if (cnt > 0) {
                        saveVoiceCount(balanser, cnt);
                        return;
                    }
                    var sm = txt.match(/"url":"([^"]+&s=\d+[^"]*)"/);
                    if (sm) {
                        var sUrl = sm[1].replace(/\\u0026/g, '&').replace(/\\\//g, '/');
                        return fetch(sUrl, { credentials: 'include' })
                            .then(function (r2) { return r2.ok ? r2.text() : ''; })
                            .then(function (txt2) {
                                var cnt2 = countVoicesFromBody(txt2);
                                if (cnt2 > 0) saveVoiceCount(balanser, cnt2);
                            });
                    }
                })
                .catch(function () {});
        } catch (e) {}
    }

    function handleEventsResponse(responseText) {
        try {
            var json = JSON.parse(responseText);
            var list = Array.isArray(json) ? json : (Array.isArray(json.online) ? json.online : null);
            if (!list) return;

            list.forEach(function (item) {
                if (!item || !item.balanser) return;
                var b = String(item.balanser).toLowerCase();
                var n = normKey(item.name || item.balanser);
                if (n) nameToBalanser[n] = b;
                nameToBalanser[normKey(b)] = b;
                if (item.url) balanserUrls[b] = item.url;
            });
        } catch (e) {}
    }

    function hookAjaxObserver() {
        if (window.jQuery && !window.jQuery.__orHooked) {
            window.jQuery.__orHooked = true;
            window.jQuery(document).ajaxComplete(function (_event, xhr, settings) {
                try {
                    if (!settings || !settings.url || !xhr || typeof xhr.responseText !== 'string') return;
                    var url = settings.url;

                    if (url.indexOf('/lifeevents') !== -1 || url.indexOf('/lite/events') !== -1) {
                        handleEventsResponse(xhr.responseText);
                        return;
                    }

                    var m = url.match(/\/lite\/([a-z0-9_-]+)/i);
                    if (m) {
                        var b = m[1].toLowerCase();
                        currentBalanser = b;
                        var cnt = countVoicesFromBody(xhr.responseText);
                        if (cnt > 0) saveVoiceCount(b, cnt);
                    }
                } catch (e) {}
            });
        }
    }

    // -------------------------------------------------------------------------
    // 3. Описания серий из TMDB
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
                        map[ep.episode_number] = { overview: ep.overview || '' };
                    }
                });
                currentSeasonEpisodes[key] = map;
                scheduleEnhance();
            });
        } catch (e) {}
    }

    // -------------------------------------------------------------------------
    // 4. Форматирование списка источников и карточек серий
    // -------------------------------------------------------------------------
    var SOURCE_RE = /^(.+?)\s*(?:[-–—]\s*)?(~?\s*(?:2160p|1440p|1080p|720p|480p|360p|4K|UHD|FHD|HD|SD).*)$/i;

    function enhanceBalancerItems() {
        var items = document.querySelectorAll('.selectbox-item');
        for (var i = 0; i < items.length; i++) {
            var el = items[i];
            var titleEl = el.querySelector('.selectbox-item__title');
            if (!titleEl) continue;

            var origName = titleEl.getAttribute('data-or-name');
            var origQual = titleEl.getAttribute('data-or-qual');

            if (!origName) {
                var rawText = (titleEl.textContent || '').trim();
                var m = rawText.match(SOURCE_RE);
                if (!m) continue;
                origName = m[1].trim();
                origQual = m[2].trim();
                titleEl.setAttribute('data-or-name', origName);
                titleEl.setAttribute('data-or-qual', origQual);
            }

            var bKey = nameToBalanser[normKey(origName)] || normKey(origName);
            var vCount = getVoiceCount(origName);

            if (!vCount && balanserUrls[bKey]) {
                probeBalanserVoices(bKey, balanserUrls[bKey]);
            }

            var renderedKey = origQual + ':' + vCount;
            if (titleEl.getAttribute('data-or-rendered') === renderedKey) continue;

            titleEl.innerHTML =
                escapeHtml(origName) + ' ' +
                '<span class="or-q-text">' + formatQualityBracket(origQual) + '</span>' +
                renderVoiceInline(vCount);
            titleEl.setAttribute('data-or-rendered', renderedKey);
        }

        // Верхняя кнопка выбранного источника (.filter--sort > div)
        var sortBtn = document.querySelector('.filter--sort > div');
        if (sortBtn) {
            var sOrigName = sortBtn.getAttribute('data-or-name');
            var sOrigQual = sortBtn.getAttribute('data-or-qual');
            var curText = (sortBtn.textContent || '').trim();

            if (!sOrigName || (sortBtn.getAttribute('data-or-last') && curText !== sortBtn.getAttribute('data-or-last'))) {
                var sm = curText.match(SOURCE_RE);
                if (sm) {
                    sOrigName = sm[1].trim();
                    sOrigQual = sm[2].trim();
                    sortBtn.setAttribute('data-or-name', sOrigName);
                    sortBtn.setAttribute('data-or-qual', sOrigQual);
                }
            }

            if (sOrigName && sOrigQual) {
                var vCnt = getVoiceCount(currentBalanser || sOrigName);
                var rKey = sOrigName + ':' + sOrigQual + ':' + vCnt;
                if (sortBtn.getAttribute('data-or-rendered') !== rKey) {
                    sortBtn.innerHTML =
                        escapeHtml(sOrigName) + ' ' +
                        '<span class="or-q-text">' + formatQualityBracket(sOrigQual) + '</span>' +
                        renderVoiceInline(vCnt);
                    sortBtn.setAttribute('data-or-rendered', rKey);
                    sortBtn.setAttribute('data-or-last', (sortBtn.textContent || '').trim());
                }
            }
        }
    }

    function enhanceEpisodeCards() {
        var cards = document.querySelectorAll('.online-prestige--full');
        if (!cards.length) return;

        var movie = getActiveMovie();
        var movieId = movie ? movie.id : null;
        var vCount = getVoiceCount(currentBalanser);

        var firstParent = cards[0].parentElement;
        if (firstParent && !firstParent.classList.contains('or-cards-grid')) {
            firstParent.classList.add('or-cards-grid');
        }

        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            var qualityEl = card.querySelector('.online-prestige__quality');

            if (card.getAttribute('data-or-card') === '1') {
                fillOverviewIfReady(card, movieId);
                updateCardQuality(qualityEl, vCount);
                continue;
            }

            card.setAttribute('data-or-card', '1');

            var imgBox = card.querySelector('.online-prestige__img');
            var body = card.querySelector('.online-prestige__body');
            var timeEl = card.querySelector('.online-prestige__time');
            var timelineEl = card.querySelector('.online-prestige__timeline');

            if (imgBox) {
                if (!imgBox.querySelector('.or-play-overlay')) {
                    var playOv = document.createElement('div');
                    playOv.className = 'or-play-overlay';
                    playOv.innerHTML = PLAY_SVG;
                    imgBox.appendChild(playOv);
                }

                var epNumEl = imgBox.querySelector('.online-prestige__episode-number');
                var dataObj = null;
                try {
                    if (window.jQuery) dataObj = window.jQuery(card).data();
                } catch (e) {}

                var sNum = card.getAttribute('data-s') || (dataObj && dataObj.season) || '';
                var eNum = card.getAttribute('data-e') || (dataObj && dataObj.episode) || '';
                if (!eNum && epNumEl) eNum = (epNumEl.textContent || '').trim();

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

                if (timeEl && (timeEl.textContent || '').trim()) {
                    var durBadge = document.createElement('div');
                    durBadge.className = 'or-dur-badge';
                    durBadge.textContent = timeEl.textContent.trim();
                    imgBox.appendChild(durBadge);
                    timeEl.style.display = 'none';
                }

                if (timelineEl) {
                    timelineEl.classList.add('or-img-timeline');
                    imgBox.appendChild(timelineEl);
                }
            }

            if (qualityEl) {
                qualityEl.setAttribute('data-or-raw', (qualityEl.textContent || '').trim());
                updateCardQuality(qualityEl, vCount);
            }

            if (body && !body.querySelector('.or-overview')) {
                var ov = document.createElement('div');
                ov.className = 'or-overview';
                body.appendChild(ov);
                fillOverviewIfReady(card, movieId);
            }
        }
    }

    function updateCardQuality(qualityEl, vCount) {
        if (!qualityEl) return;
        var raw = qualityEl.getAttribute('data-or-raw') || '';
        var rKey = raw + ':' + vCount;
        if (qualityEl.getAttribute('data-or-rendered') === rKey) return;

        var qText = raw ? formatQualityBracket(raw) : '';
        var vHtml = renderVoiceInline(vCount);
        if (qText || vHtml) {
            qualityEl.innerHTML = (qText ? '<span class="or-q-text">' + qText + '</span>' : '') + vHtml;
            qualityEl.style.display = 'inline-flex';
        }
        qualityEl.setAttribute('data-or-rendered', rKey);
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
    // 5. Стили: только стоковые шрифты Lampa, без цветных плашек
    // -------------------------------------------------------------------------
    function injectStyles() {
        if (document.getElementById('or-redesign-css')) return;
        var style = document.createElement('style');
        style.id = 'or-redesign-css';
        style.textContent = [
            '.or-q-text { font-family: inherit; color: inherit; opacity: 0.9; }',
            '.or-voice-inline { display: inline-flex; align-items: center; gap: 4px; margin-left: 8px; font-family: inherit; color: inherit; opacity: 0.85; vertical-align: middle; }',
            '.or-voice-ico { width: 0.95em; height: 0.95em; flex-shrink: 0; }',

            /* Сетка карточек */
            '.or-cards-grid { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25em; align-items: start; padding-top: 0.4em; }',
            '@media (max-width: 1100px) { .or-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
            '@media (max-width: 640px) { .or-cards-grid { grid-template-columns: 1fr; } }',
            '.or-cards-grid > .online-prestige-watched, .or-cards-grid > .online-prestige--folder { grid-column: 1 / -1; }',

            /* Карточка со стоковым шрифтом Lampa */
            '.or-cards-grid .online-prestige--full { display: flex !important; flex-direction: column !important; background: transparent !important; border: none !important; padding: 0 !important; margin: 0 !important; font-family: inherit; }',
            '.or-cards-grid .online-prestige--full.focus { background: transparent !important; box-shadow: none !important; }',
            '.or-cards-grid .online-prestige--full.focus::after { display: none !important; }',

            '.or-cards-grid .online-prestige--full .online-prestige__img { position: relative !important; width: 100% !important; height: auto !important; aspect-ratio: 16 / 9; border-radius: 10px; overflow: hidden; background: rgba(255, 255, 255, 0.08); margin: 0 0 0.6em 0 !important; flex-shrink: 0; border: 2px solid transparent; }',
            '.or-cards-grid .online-prestige--full.focus .online-prestige__img { border-color: #ffffff; }',
            '.or-cards-grid .online-prestige--full .online-prestige__img img { width: 100% !important; height: 100% !important; object-fit: cover !important; display: block; }',
            '.or-cards-grid .online-prestige--full .online-prestige__episode-number { display: none !important; }',

            '.or-se-badge { position: absolute; top: 8px; left: 8px; padding: 2px 7px; border-radius: 5px; background: rgba(0, 0, 0, 0.65); color: #fff; font-size: 0.8em; z-index: 2; }',
            '.or-dur-badge { position: absolute; bottom: 10px; right: 8px; padding: 2px 7px; border-radius: 5px; background: rgba(0, 0, 0, 0.65); color: #fff; font-size: 0.78em; z-index: 2; }',
            '.or-play-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.15); opacity: 0; z-index: 1; }',
            '.or-cards-grid .online-prestige--full.focus .or-play-overlay { opacity: 1; }',
            '.or-play-ico { width: 42px; height: 42px; color: rgba(255, 255, 255, 0.9); }',

            '.or-img-timeline { position: absolute !important; left: 8px; right: 8px; bottom: 4px; margin: 0 !important; z-index: 3; }',
            '.or-img-timeline .time-line { height: 3px !important; background: rgba(255, 255, 255, 0.28) !important; border-radius: 3px; }',
            '.or-img-timeline .time-line > div { background: #ffffff !important; border-radius: 3px; }',

            '.or-cards-grid .online-prestige--full .online-prestige__body { padding: 0 2px !important; width: 100%; display: flex; flex-direction: column; gap: 4px; }',
            '.or-cards-grid .online-prestige--full .online-prestige__head { order: 2; margin: 0 !important; }',
            '.or-cards-grid .online-prestige--full .online-prestige__title { font-size: 1.05em !important; color: #fff; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
            '.or-cards-grid .online-prestige--full .online-prestige__footer { order: 1; display: flex !important; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin: 0 !important; }',
            '.or-cards-grid .online-prestige--full .online-prestige__info { font-size: 0.85em !important; color: rgba(255, 255, 255, 0.78); display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }',
            '.or-cards-grid .online-prestige--full .online-prestige__quality { display: inline-flex; align-items: center; font-size: 0.85em; padding: 0 !important; background: transparent !important; border: none !important; color: rgba(255, 255, 255, 0.9); }',
            '.or-overview { order: 3; font-size: 0.82em; line-height: 1.35; color: rgba(255, 255, 255, 0.65); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }'
        ].join('\n');
        document.head.appendChild(style);
    }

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
