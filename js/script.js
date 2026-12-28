
/* =====================================================================
APLICACIÓN MODULAR: ESTADO, AUDIO WEB API, RENDERIZADO Y PERSISTENCIA
===================================================================== */
(() => {
    'use strict';

    const STORAGE_KEYS = {
        tracks: 'exec_audio_catalog_tracks_v1',
        brand: 'exec_audio_catalog_brand_v1'
    };

    const DEFAULT_BRAND = {
        name: '[Nombre del Estudio / Productor]',
        subtitle: 'Organización & Catálogo de Producción',
        email: 'contacto@estudio-ejemplo.com'
    };

    // Datos iniciales genéricos de demostración (cero artistas reales ni alucinaciones)
    const DEMO_TRACKS = [
        {
            id: 'trk-1',
            code: 'CAT-001',
            title: 'Horizonte Nocturno',
            genre: 'Urbano / Reggaetón',
            mood: 'Nocturno / Sofisticado',
            bpm: 94,
            key: 'Am',
            duration: '3:08',
            price: 450,
            status: 'Disponible',
            version: 'v1.2',
            assets: { wav: true, inst: true, stems: true, acapella: false },
            isrc: 'Pendiente',
            client: '',
            splits: '100% Organización (Demo)',
            notes: 'Base rítmica limpia con énfasis en graves controlados. Lista para voz principal.'
        },
        {
            id: 'trk-2',
            code: 'CAT-002',
            title: 'Pulso Ejecutivo',
            genre: 'Pop Electrónico',
            mood: 'Moderno / Corporativo',
            bpm: 120,
            key: 'Em',
            duration: '2:56',
            price: 600,
            status: 'Disponible',
            version: 'v2.0',
            assets: { wav: true, inst: true, stems: true, acapella: true },
            isrc: 'Pendiente',
            client: '',
            splits: '100% Organización (Demo)',
            notes: 'Arreglo orientado a sincronización comercial o lanzamiento pop.'
        },
        {
            id: 'trk-3',
            code: 'CAT-003',
            title: 'Concreto y Cristal',
            genre: 'Hip-Hop / Trap',
            mood: 'Sobrio / Determinado',
            bpm: 138,
            key: 'Fm',
            duration: '3:22',
            price: 520,
            status: 'En Negociación',
            version: 'v1.1',
            assets: { wav: true, inst: true, stems: true, acapella: false },
            isrc: 'Pendiente',
            client: 'Proyecto Editorial Demo A',
            splits: '50% Productor / 50% Coautor (Demo)',
            notes: 'En revisión comercial. Consultar disponibilidad antes de ofertar.'
        },
        {
            id: 'trk-4',
            code: 'CAT-004',
            title: 'Seda de Medianoche',
            genre: 'R&B',
            mood: 'Íntimo / Elegante',
            bpm: 86,
            key: 'Dm',
            duration: '3:44',
            price: 480,
            status: 'Disponible',
            version: 'v1.3',
            assets: { wav: true, inst: true, stems: false, acapella: false },
            isrc: 'Pendiente',
            client: '',
            splits: '100% Organización (Demo)',
            notes: 'Armonías cálidas. Stems bajo solicitud de licencia exclusiva.'
        },
        {
            id: 'trk-5',
            code: 'CAT-005',
            title: 'Eje de Precisión',
            genre: 'Cinematográfico / Sync',
            mood: 'Tensión / Escala amplia',
            bpm: 110,
            key: 'Cm',
            duration: '2:40',
            price: 950,
            status: 'Exclusiva',
            version: 'v2.4',
            assets: { wav: true, inst: true, stems: true, acapella: false },
            isrc: 'DEMO-SYNC-005',
            client: 'Agencia Audiovisual Demo',
            splits: '100% Organización (Demo)',
            notes: 'Licenciada en exclusiva para campaña de referencia. Se mantiene como muestra.'
        },
        {
            id: 'trk-6',
            code: 'CAT-006',
            title: 'Brisa Dorada',
            genre: 'Afrobeat',
            mood: 'Cálido / Luminoso',
            bpm: 104,
            key: 'G',
            duration: '3:15',
            price: 420,
            status: 'Disponible',
            version: 'v1.0',
            assets: { wav: true, inst: true, stems: true, acapella: false },
            isrc: 'Pendiente',
            client: '',
            splits: '100% Organización (Demo)',
            notes: 'Percusión orgánica y melodía minimalista lista para topline.'
        },
        {
            id: 'trk-7',
            code: 'CAT-007',
            title: 'Estudio en Silencio',
            genre: 'R&B',
            mood: 'Reflexivo / Minimalista',
            bpm: 78,
            key: 'F',
            duration: '3:30',
            price: 390,
            status: 'Borrador',
            version: 'v0.8',
            assets: { wav: false, inst: true, stems: false, acapella: false },
            isrc: 'Pendiente',
            client: '',
            splits: 'Por definir',
            notes: 'Mezcla preliminar interna. No visible en el catálogo público.'
        },
        {
            id: 'trk-8',
            code: 'CAT-008',
            title: 'Código Áureo',
            genre: 'Urbano / Reggaetón',
            mood: 'Fresco / Dinámico',
            bpm: 98,
            key: 'Gm',
            duration: '2:58',
            price: 550,
            status: 'Disponible',
            version: 'v1.5',
            assets: { wav: true, inst: true, stems: true, acapella: true },
            isrc: 'Pendiente',
            client: '',
            splits: '100% Organización (Demo)',
            notes: 'Producción completa con paquete de stems separados por grupo.'
        }
    ];

    // Estado centralizado
    const state = {
        brand: loadJSON(STORAGE_KEYS.brand, DEFAULT_BRAND),
        tracks: loadJSON(STORAGE_KEYS.tracks, DEMO_TRACKS),
        activeMode: 'public',
        publicViewStyle: 'grid',
        currentSpecTrackId: null,
        confirmCallback: null,
        audio: {
            ctx: null,
            isPlaying: false,
            currentTrackId: null,
            timerId: null,
            stepIndex: 0,
            elapsedSec: 0,
            maxPreviewSec: 16,
            volume: 0.5
        }
    };

    // Utilidades seguras
    function loadJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return structuredClone(fallback);
            const parsed = JSON.parse(raw);
            return parsed ?? structuredClone(fallback);
        } catch {
            return structuredClone(fallback);
        }
    }

    function saveTracks() {
        try {
            localStorage.setItem(STORAGE_KEYS.tracks, JSON.stringify(state.tracks));
        } catch {
            showToast('No se pudo guardar en localStorage (almacenamiento lleno).', 'warn');
        }
    }

    function saveBrand() {
        try {
            localStorage.setItem(STORAGE_KEYS.brand, JSON.stringify(state.brand));
        } catch {
            showToast('No se pudo guardar el perfil del estudio.', 'warn');
        }
    }

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatCurrency(num) {
        const value = Number(num) || 0;
        return '$' + value.toLocaleString('en-US');
    }

    function statusBadgeClass(status) {
        switch (status) {
            case 'Disponible': return 'status-available';
            case 'En Negociación': return 'status-negotiation';
            case 'Exclusiva': return 'status-exclusive';
            default: return 'status-draft';
        }
    }

    function copyToClipboard(text, successMsg) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => {
                showToast(successMsg);
            }).catch(() => fallbackCopy(text, successMsg));
        } else {
            fallbackCopy(text, successMsg);
        }
    }

    function fallbackCopy(text, successMsg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast(successMsg);
        } catch {
            showToast('No se pudo copiar automáticamente.');
        }
        document.body.removeChild(ta);
    }

    function showToast(message) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C9A86A" stroke-width="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${escapeHTML(message)}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(12px)';
            toast.style.transition = 'all 200ms ease';
            setTimeout(() => toast.remove(), 220);
        }, 3000);
    }

    /* =================================================================
       SINTETIZADOR WEB AUDIO API (VISTA PREVIA POR BPM Y TONALIDAD)
       ================================================================= */
    const KEY_FREQS = {
        'Am': [220.00, 261.63, 329.63, 392.00],
        'Fm': [174.61, 207.65, 261.63, 311.13],
        'Dm': [146.83, 174.61, 220.00, 261.63],
        'Cm': [130.81, 155.56, 196.00, 233.08],
        'Gm': [196.00, 233.08, 293.66, 349.23],
        'Em': [164.81, 196.00, 246.94, 293.66],
        'C': [261.63, 329.63, 392.00, 493.88],
        'G': [196.00, 246.94, 293.66, 369.99],
        'F': [174.61, 220.00, 261.63, 329.63]
    };

    function ensureAudioCtx() {
        if (!state.audio.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) state.audio.ctx = new AudioContext();
        }
        if (state.audio.ctx && state.audio.ctx.state === 'suspended') {
            state.audio.ctx.resume();
        }
    }

    function playSynthStep(track, step) {
        const ctx = state.audio.ctx;
        if (!ctx) return;
        const now = ctx.currentTime;
        const vol = state.audio.volume * 0.28;
        const chord = KEY_FREQS[track.key] || KEY_FREQS['Am'];

        // Acorde suave en tiempos 0 y 8
        if (step % 8 === 0) {
            chord.forEach((freq) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.exponentialRampToValueAtTime(vol * 0.22, now + 0.08);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 1.25);
            });
        }

        // Kick sutil
        if (step % 4 === 0 || (track.bpm >= 115 && step % 8 === 6)) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(125, now);
            osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
            gain.gain.setValueAtTime(vol * 0.85, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.2);
        }

        // Pulso melódico sutil
        if (step % 2 === 1) {
            const freq = chord[step % chord.length] * 2;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(vol * 0.16, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.24);
        }
    }

    function togglePlayTrack(trackId) {
        if (state.audio.currentTrackId === trackId && state.audio.isPlaying) {
            stopAudio();
            return;
        }
        startTrackAudio(trackId);
    }

    function startTrackAudio(trackId) {
        const track = state.tracks.find(t => t.id === trackId);
        if (!track) return;

        stopAudio(true);
        ensureAudioCtx();

        state.audio.currentTrackId = trackId;
        state.audio.isPlaying = true;
        state.audio.stepIndex = 0;
        state.audio.elapsedSec = 0;

        const stepMs = (60000 / Math.max(60, Number(track.bpm) || 100)) / 2; // corcheas

        document.getElementById('audioDock').classList.add('visible');
        updateDockUI();
        renderAll();

        playSynthStep(track, state.audio.stepIndex++);
        state.audio.timerId = setInterval(() => {
            state.audio.elapsedSec += stepMs / 1000;
            if (state.audio.elapsedSec >= state.audio.maxPreviewSec) {
                stopAudio();
                return;
            }
            playSynthStep(track, state.audio.stepIndex++);
            updateDockProgress();
        }, stepMs);
    }

    function stopAudio(keepDock = false) {
        if (state.audio.timerId) {
            clearInterval(state.audio.timerId);
            state.audio.timerId = null;
        }
        state.audio.isPlaying = false;
        if (!keepDock) {
            updateDockUI();
            renderAll();
        }
    }

    function updateDockUI() {
        const track = state.tracks.find(t => t.id === state.audio.currentTrackId);
        const icon = document.getElementById('dockPlayIcon');
        if (track) {
            document.getElementById('dockTitle').textContent = track.title;
            document.getElementById('dockMeta').textContent = `${track.code} · ${track.bpm} BPM · ${track.key} · ${track.genre}`;
        }
        icon.innerHTML = state.audio.isPlaying
            ? '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>'
            : '<path d="M8 5v14l11-7z"/>';
        updateDockProgress();
    }

    function updateDockProgress() {
        const pct = Math.min(100, (state.audio.elapsedSec / state.audio.maxPreviewSec) * 100);
        document.getElementById('dockProgressFill').style.width = `${pct}%`;
        const sec = Math.floor(state.audio.elapsedSec);
        document.getElementById('dockTimeCurrent').textContent = `0:${String(sec).padStart(2, '0')}`;
    }

    function playAdjacentTrack(dir) {
        const list = state.tracks;
        if (!list.length) return;
        const idx = list.findIndex(t => t.id === state.audio.currentTrackId);
        const nextIdx = idx === -1 ? 0 : (idx + dir + list.length) % list.length;
        startTrackAudio(list[nextIdx].id);
    }

    /* =================================================================
       RENDERIZADO DE MARCA, KPIs, CATÁLOGO Y TABLA
       ================================================================= */
    function renderBrand() {
        document.getElementById('headerBrandName').textContent = state.brand.name;
        document.getElementById('headerBrandSub').textContent = state.brand.subtitle;
        document.getElementById('footerBrandName').textContent = state.brand.name;
        document.getElementById('contactEmailDisplay').textContent = state.brand.email;
    }

    function populateGenreFilters() {
        const genres = [...new Set(state.tracks.map(t => t.genre))].sort();
        ['pubGenreFilter', 'adminGenreFilter'].forEach((id) => {
            const sel = document.getElementById(id);
            const current = sel.value;
            const firstOpt = id === 'pubGenreFilter' ? 'Todos los géneros' : 'Género: Todos';
            sel.innerHTML = `<option value="all">${firstOpt}</option>` +
                genres.map(g => `<option value="${escapeHTML(g)}">${escapeHTML(g)}</option>`).join('');
            if (genres.includes(current)) sel.value = current;
        });
    }

    function renderKPIs() {
        const total = state.tracks.length;
        const available = state.tracks.filter(t => t.status === 'Disponible').length;
        const negotiation = state.tracks.filter(t => t.status === 'En Negociación').length;
        const exclusive = state.tracks.filter(t => t.status === 'Exclusiva').length;
        const totalValue = state.tracks.reduce((sum, t) => sum + (Number(t.price) || 0), 0);
        const genresCount = new Set(state.tracks.filter(t => t.status !== 'Borrador').map(t => t.genre)).size;
        const stemsCount = state.tracks.filter(t => t.assets?.stems).length;

        // Hero
        document.getElementById('heroAvailableCount').textContent = available;
        document.getElementById('heroGenresCount').textContent = genresCount;
        document.getElementById('heroStemsCount').textContent = stemsCount;

        // Admin KPIs
        document.getElementById('kpiTotal').textContent = total;
        document.getElementById('kpiAvailable').textContent = available;
        document.getElementById('kpiNegotiation').textContent = negotiation;
        document.getElementById('kpiExclusive').textContent = exclusive;
        document.getElementById('kpiValue').textContent = formatCurrency(totalValue);
    }

    function getWaveSVG(seed) {
        let bars = '';
        for (let i = 0; i < 28; i++) {
            const h = 16 + ((seed * 17 + i * 29) % 62);
            bars += `<rect x="${i * 11}" y="${100 - h}" width="5" height="${h}" rx="2.5" fill="${i % 4 === 0 ? '#C9A86A' : '#FFFFFF'}" fill-opacity="${i % 4 === 0 ? '0.6' : '0.2'}"/>`;
        }
        return `<svg class="track-cover-svg" viewBox="0 0 308 100" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
    }

    function filterAndSortTracks(tracks, search, genre, status, sort, stems = 'all') {
        const q = search.trim().toLowerCase();
        let list = tracks.filter((t) => {
            if (genre !== 'all' && t.genre !== genre) return false;
            if (status !== 'all' && t.status !== status) return false;
            if (stems === 'yes' && !t.assets?.stems) return false;
            if (stems === 'no' && t.assets?.stems) return false;
            if (q) {
                const hay = `${t.code} ${t.title} ${t.genre} ${t.mood} ${t.client} ${t.isrc}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        list.sort((a, b) => {
            if (sort === 'bpm_asc') return a.bpm - b.bpm;
            if (sort === 'bpm_desc') return b.bpm - a.bpm;
            if (sort === 'price_asc') return a.price - b.price;
            if (sort === 'price_desc') return b.price - a.price;
            if (sort === 'title') return a.title.localeCompare(b.title);
            return a.code.localeCompare(b.code);
        });

        return list;
    }

    function renderPublicCatalog() {
        const container = document.getElementById('publicCatalogContainer');
        const publicTracks = state.tracks.filter(t => t.status !== 'Borrador');
        const list = filterAndSortTracks(
            publicTracks,
            document.getElementById('pubSearch').value,
            document.getElementById('pubGenreFilter').value,
            document.getElementById('pubStatusFilter').value,
            document.getElementById('pubSort').value
        );

        container.className = state.publicViewStyle === 'grid' ? 'catalog-grid' : 'catalog-list';

        if (!list.length) {
            container.innerHTML = `<div class="empty-state surface-card" style="grid-column: 1 / -1;">No se encontraron pistas con los filtros seleccionados.</div>`;
            return;
        }

        if (state.publicViewStyle === 'grid') {
            container.innerHTML = list.map((t, i) => {
                const playing = state.audio.currentTrackId === t.id && state.audio.isPlaying;
                return `
              <article class="track-card ${playing ? 'is-playing' : ''}">
                <div class="track-cover">
                  ${getWaveSVG(i + 3 + t.bpm)}
                  <span class="track-code tabular">${escapeHTML(t.code)}</span>
                  <button type="button" class="track-play-btn" data-action="play" data-id="${escapeHTML(t.id)}" aria-label="${playing ? 'Pausar' : 'Reproducir'} ${escapeHTML(t.title)}">
                    ${playing
                        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>'
                        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
                    }
                  </button>
                </div>

                <div>
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem;">
                    <h3 class="track-title">${escapeHTML(t.title)}</h3>
                    <span class="badge ${statusBadgeClass(t.status)}"><span class="badge-dot"></span>${escapeHTML(t.status)}</span>
                  </div>
                  <p class="track-meta-sub">${escapeHTML(t.genre)} · ${escapeHTML(t.mood || 'General')}</p>
                </div>

                <div class="track-specs tabular">
                  <div class="spec-item"><span>BPM</span><strong>${escapeHTML(t.bpm)}</strong></div>
                  <div class="spec-item"><span>Tonalidad</span><strong>${escapeHTML(t.key)}</strong></div>
                  <div class="spec-item"><span>Duración</span><strong>${escapeHTML(t.duration)}</strong></div>
                </div>

                <div class="track-footer">
                  <div class="track-price tabular">
                    ${formatCurrency(t.price)} <small>USD ref.</small>
                  </div>
                  <div class="track-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-action="spec" data-id="${escapeHTML(t.id)}">Ficha</button>
                    <button type="button" class="btn btn-primary btn-sm" data-action="quote" data-id="${escapeHTML(t.id)}">Solicitar</button>
                  </div>
                </div>
              </article>
            `;
            }).join('');
        } else {
            container.innerHTML = list.map((t) => {
                const playing = state.audio.currentTrackId === t.id && state.audio.isPlaying;
                return `
              <article class="track-row ${playing ? 'is-playing' : ''}">
                <button type="button" class="btn-icon ${playing ? 'playing' : ''}" data-action="play" data-id="${escapeHTML(t.id)}" aria-label="Reproducir ${escapeHTML(t.title)}">
                  ${playing
                        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>'
                        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
                    }
                </button>
                <div>
                  <strong style="display:block; font-size:0.92rem;">${escapeHTML(t.title)}</strong>
                  <span style="font-size:0.75rem; color:var(--text-secondary);">${escapeHTML(t.code)} · ${escapeHTML(t.genre)}</span>
                </div>
                <span class="badge ${statusBadgeClass(t.status)} track-row-hide-sm"><span class="badge-dot"></span>${escapeHTML(t.status)}</span>
                <span class="tabular track-row-hide-sm" style="font-size:0.82rem; color:var(--text-secondary);">${escapeHTML(t.bpm)} BPM / ${escapeHTML(t.key)}</span>
                <strong class="tabular track-row-hide-sm" style="font-size:0.9rem;">${formatCurrency(t.price)}</strong>
                <div class="track-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="spec" data-id="${escapeHTML(t.id)}">Ficha</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="quote" data-id="${escapeHTML(t.id)}">Licenciar</button>
                </div>
              </article>
            `;
            }).join('');
        }
    }

    function renderAdminTable() {
        const tbody = document.getElementById('adminTableBody');
        const list = filterAndSortTracks(
            state.tracks,
            document.getElementById('adminSearch').value,
            document.getElementById('adminGenreFilter').value,
            document.getElementById('adminStatusFilter').value,
            document.getElementById('adminSort').value,
            document.getElementById('adminStemsFilter').value
        );

        document.getElementById('adminCountLabel').textContent = `Mostrando ${list.length} de ${state.tracks.length} registros`;

        if (!list.length) {
            tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No hay pistas que coincidan con los filtros actuales.</td></tr>`;
            return;
        }

        tbody.innerHTML = list.map((t) => {
            const playing = state.audio.currentTrackId === t.id && state.audio.isPlaying;
            const a = t.assets || {};
            return `
            <tr>
              <td class="tabular" style="color: var(--accent); font-weight: 600;">${escapeHTML(t.code)}</td>
              <td>
                <strong style="display:block; color:var(--text-primary);">${escapeHTML(t.title)}</strong>
                <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(t.client || t.mood || 'Sin asignar')} · ${escapeHTML(t.version || 'v1.0')}</span>
              </td>
              <td>${escapeHTML(t.genre)}</td>
              <td class="tabular">${escapeHTML(t.bpm)} BPM / ${escapeHTML(t.key)}</td>
              <td class="tabular">${escapeHTML(t.duration)}</td>
              <td><span class="badge ${statusBadgeClass(t.status)}"><span class="badge-dot"></span>${escapeHTML(t.status)}</span></td>
              <td>
                <div class="asset-pills">
                  <span class="asset-pill ${a.wav ? 'ok' : ''}">WAV</span>
                  <span class="asset-pill ${a.inst ? 'ok' : ''}">INST</span>
                  <span class="asset-pill ${a.stems ? 'ok' : ''}">STEMS</span>
                  <span class="asset-pill ${a.acapella ? 'ok' : ''}">ACA</span>
                </div>
              </td>
              <td class="tabular" style="font-weight: 600;">${formatCurrency(t.price)}</td>
              <td style="text-align: right; white-space: nowrap;">
                <div style="display:inline-flex; gap:0.35rem;">
                  <button type="button" class="btn-icon ${playing ? 'playing' : ''}" data-action="play" data-id="${escapeHTML(t.id)}" title="Reproducir" aria-label="Reproducir ${escapeHTML(t.title)}">
                    ${playing
                    ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>'
                    : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
                }
                  </button>
                  <button type="button" class="btn-icon" data-action="spec" data-id="${escapeHTML(t.id)}" title="Ver ficha técnica" aria-label="Ver ficha técnica de ${escapeHTML(t.title)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>
                  </button>
                  <button type="button" class="btn-icon" data-action="edit" data-id="${escapeHTML(t.id)}" title="Editar" aria-label="Editar ${escapeHTML(t.title)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                  </button>
                  <button type="button" class="btn-icon" data-action="duplicate" data-id="${escapeHTML(t.id)}" title="Duplicar" aria-label="Duplicar ${escapeHTML(t.title)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                  <button type="button" class="btn-icon" style="color: var(--danger);" data-action="delete" data-id="${escapeHTML(t.id)}" title="Eliminar" aria-label="Eliminar ${escapeHTML(t.title)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
    }

    function renderAll() {
        renderBrand();
        populateGenreFilters();
        renderKPIs();
        renderPublicCatalog();
        renderAdminTable();
    }

    /* =================================================================
       MODALES Y ACCIONES
       ================================================================= */
    function openModal(id) {
        document.getElementById(id).classList.add('open');
    }
    function closeModal(id) {
        document.getElementById(id).classList.remove('open');
    }

    function openConfirm(message, callback) {
        document.getElementById('confirmModalMessage').textContent = message;
        state.confirmCallback = callback;
        openModal('confirmModal');
    }

    function openTrackForm(track = null) {
        const isEdit = Boolean(track);
        document.getElementById('trackModalTitle').textContent = isEdit ? `Editar ${track.code}` : 'Registrar Nueva Pista';
        document.getElementById('trackId').value = track?.id || '';
        document.getElementById('fCode').value = track?.code || `CAT-${String(state.tracks.length + 1).padStart(3, '0')}`;
        document.getElementById('fTitle').value = track?.title || '';
        document.getElementById('fGenre').value = track?.genre || 'Urbano / Reggaetón';
        document.getElementById('fMood').value = track?.mood || '';
        document.getElementById('fBpm').value = track?.bpm || 100;
        document.getElementById('fKey').value = track?.key || 'Am';
        document.getElementById('fDuration').value = track?.duration || '3:00';
        document.getElementById('fPrice').value = track?.price ?? 350;
        document.getElementById('fStatus').value = track?.status || 'Disponible';
        document.getElementById('fVersion').value = track?.version || 'v1.0';
        document.getElementById('fWav').checked = Boolean(track?.assets?.wav);
        document.getElementById('fInst').checked = Boolean(track?.assets?.inst);
        document.getElementById('fStems').checked = Boolean(track?.assets?.stems);
        document.getElementById('fAcapella').checked = Boolean(track?.assets?.acapella);
        document.getElementById('fIsrc').value = track?.isrc || '';
        document.getElementById('fClient').value = track?.client || '';
        document.getElementById('fSplits').value = track?.splits || '';
        document.getElementById('fNotes').value = track?.notes || '';

        // Reset pestaña a la primera
        switchModalTab('tabMain');
        openModal('trackModal');
    }

    function switchModalTab(tabId) {
        document.querySelectorAll('[data-modal-tab]').forEach((btn) => {
            btn.setAttribute('aria-selected', btn.dataset.modalTab === tabId ? 'true' : 'false');
        });
        document.querySelectorAll('#trackModal .tab-panel').forEach((panel) => {
            panel.classList.toggle('active', panel.id === tabId);
        });
    }

    function openSpecModal(trackId) {
        const t = state.tracks.find(x => x.id === trackId);
        if (!t) return;
        state.currentSpecTrackId = t.id;
        const a = t.assets || {};
        const assetsText = [
            a.wav ? 'WAV Masterizado' : null,
            a.inst ? 'Instrumental' : null,
            a.stems ? 'Stems / Multipistas' : null,
            a.acapella ? 'Acapella / Ref.' : null
        ].filter(Boolean).join(' · ') || 'Sin archivos marcados';

        document.getElementById('specModalTitle').textContent = `${t.code} — ${t.title}`;
        document.getElementById('specModalBody').innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <span class="badge ${statusBadgeClass(t.status)}"><span class="badge-dot"></span>${escapeHTML(t.status)}</span>
            <span class="tabular" style="font-size:1.15rem; font-weight:600; color:var(--accent);">${formatCurrency(t.price)} USD <small style="font-size:0.72rem; color:var(--text-muted); font-weight:400;">ref.</small></span>
          </div>
          <div class="spec-sheet-grid tabular">
            <div class="spec-box"><span>Género</span><strong>${escapeHTML(t.genre)}</strong></div>
            <div class="spec-box"><span>Subgénero / Mood</span><strong>${escapeHTML(t.mood || '—')}</strong></div>
            <div class="spec-box"><span>BPM</span><strong>${escapeHTML(t.bpm)}</strong></div>
            <div class="spec-box"><span>Tonalidad</span><strong>${escapeHTML(t.key)}</strong></div>
            <div class="spec-box"><span>Duración</span><strong>${escapeHTML(t.duration)}</strong></div>
            <div class="spec-box"><span>Versión</span><strong>${escapeHTML(t.version || 'v1.0')}</strong></div>
            <div class="spec-box"><span>ISRC / Registro</span><strong>${escapeHTML(t.isrc || 'Pendiente')}</strong></div>
            <div class="spec-box"><span>Cliente / Ref.</span><strong>${escapeHTML(t.client || 'Disponible')}</strong></div>
          </div>
          <div class="spec-box">
            <span>Entregables listos</span>
            <strong>${escapeHTML(assetsText)}</strong>
          </div>
          <div class="spec-box">
            <span>Splits / Regalías</span>
            <strong>${escapeHTML(t.splits || 'Por definir')}</strong>
          </div>
          <div class="spec-box">
            <span>Notas técnicas y comerciales</span>
            <p style="font-size:0.86rem; color:var(--text-secondary); margin-top:0.25rem;">${escapeHTML(t.notes || 'Sin observaciones adicionales.')}</p>
          </div>
        `;
        openModal('specModal');
    }

    function goToQuoteWithTrack(trackLabel = '', planLabel = '') {
        setMode('public');
        if (planLabel) document.getElementById('briefType').value = planLabel;
        if (trackLabel) document.getElementById('briefTrack').value = trackLabel;
        document.getElementById('contactSection').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('briefName').focus(), 400);
    }

    function setMode(mode) {
        state.activeMode = mode;
        const isPublic = mode === 'public';
        document.getElementById('tabPublicMode').setAttribute('aria-selected', String(isPublic));
        document.getElementById('tabAdminMode').setAttribute('aria-selected', String(!isPublic));
        document.getElementById('publicView').classList.toggle('active', isPublic);
        document.getElementById('adminView').classList.toggle('active', !isPublic);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* =================================================================
       EXPORTACIÓN / IMPORTACIÓN CSV Y JSON
       ================================================================= */
    function downloadFile(content, filename, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    function exportCSV() {
        const headers = ['Codigo', 'Titulo', 'Genero', 'Mood', 'BPM', 'Tonalidad', 'Duracion', 'Precio_USD', 'Estado', 'Version', 'WAV', 'Instrumental', 'Stems', 'Acapella', 'ISRC', 'Cliente', 'Splits', 'Notas'];
        const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const rows = state.tracks.map(t => [
            t.code, t.title, t.genre, t.mood, t.bpm, t.key, t.duration, t.price, t.status, t.version,
            t.assets?.wav ? 'Si' : 'No', t.assets?.inst ? 'Si' : 'No',
            t.assets?.stems ? 'Si' : 'No', t.assets?.acapella ? 'Si' : 'No',
            t.isrc, t.client, t.splits, t.notes
        ].map(csvEscape).join(','));
        downloadFile([headers.join(','), ...rows].join('\n'), 'catalogo-produccion.csv', 'text/csv;charset=utf-8;');
        showToast('Inventario exportado a CSV.');
    }

    function exportJSON() {
        const payload = { brand: state.brand, exportedAt: new Date().toISOString(), tracks: state.tracks };
        downloadFile(JSON.stringify(payload, null, 2), 'catalogo-produccion.json', 'application/json');
        showToast('Inventario exportado a JSON.');
    }

    /* =================================================================
       EVENTOS
       ================================================================= */
    document.getElementById('tabPublicMode').addEventListener('click', () => setMode('public'));
    document.getElementById('tabAdminMode').addEventListener('click', () => setMode('admin'));
    document.getElementById('btnHeroQuote').addEventListener('click', () => goToQuoteWithTrack('', 'Consulta de Catálogo'));

    // Planes de licenciamiento
    document.querySelectorAll('[data-quote-plan]').forEach(btn => {
        btn.addEventListener('click', () => goToQuoteWithTrack('', btn.dataset.quotePlan));
    });

    // Filtros públicos
    ['pubSearch', 'pubGenreFilter', 'pubStatusFilter', 'pubSort'].forEach(id => {
        document.getElementById(id).addEventListener('input', renderPublicCatalog);
        document.getElementById(id).addEventListener('change', renderPublicCatalog);
    });

    document.getElementById('btnViewGrid').addEventListener('click', () => {
        state.publicViewStyle = 'grid';
        document.getElementById('btnViewGrid').classList.add('active');
        document.getElementById('btnViewGrid').setAttribute('aria-pressed', 'true');
        document.getElementById('btnViewList').classList.remove('active');
        document.getElementById('btnViewList').setAttribute('aria-pressed', 'false');
        renderPublicCatalog();
    });

    document.getElementById('btnViewList').addEventListener('click', () => {
        state.publicViewStyle = 'list';
        document.getElementById('btnViewList').classList.add('active');
        document.getElementById('btnViewList').setAttribute('aria-pressed', 'true');
        document.getElementById('btnViewGrid').classList.remove('active');
        document.getElementById('btnViewGrid').setAttribute('aria-pressed', 'false');
        renderPublicCatalog();
    });

    // Filtros internos
    ['adminSearch', 'adminGenreFilter', 'adminStatusFilter', 'adminStemsFilter', 'adminSort'].forEach(id => {
        document.getElementById(id).addEventListener('input', renderAdminTable);
        document.getElementById(id).addEventListener('change', renderAdminTable);
    });

    // Delegación de acciones en catálogo público y tabla admin
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;
        const track = state.tracks.find(t => t.id === id);
        if (!track) return;

        if (action === 'play') togglePlayTrack(id);
        if (action === 'spec') openSpecModal(id);
        if (action === 'quote') goToQuoteWithTrack(`${track.code} — ${track.title}`);
        if (action === 'edit') openTrackForm(track);
        if (action === 'duplicate') {
            const copy = structuredClone(track);
            copy.id = `trk-${Date.now()}`;
            copy.code = `${track.code}-C`;
            copy.title = `${track.title} (Copia)`;
            copy.status = 'Borrador';
            state.tracks.push(copy);
            saveTracks();
            renderAll();
            showToast('Pista duplicada como borrador.');
        }
        if (action === 'delete') {
            openConfirm(`¿Eliminar "${track.code} — ${track.title}" del inventario? Esta acción no se puede deshacer.`, () => {
                if (state.audio.currentTrackId === id) stopAudio();
                state.tracks = state.tracks.filter(t => t.id !== id);
                saveTracks();
                renderAll();
                showToast('Pista eliminada del catálogo.');
            });
        }
    });

    // Botón Nueva Pista y Herramientas
    document.getElementById('btnAddTrack').addEventListener('click', () => openTrackForm(null));
    document.getElementById('btnExportCSV').addEventListener('click', exportCSV);
    document.getElementById('btnExportJSON').addEventListener('click', exportJSON);

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result));
                const incoming = Array.isArray(parsed) ? parsed : parsed.tracks;
                if (!Array.isArray(incoming)) throw new Error('Formato inválido');
                state.tracks = incoming;
                if (parsed.brand?.name) {
                    state.brand = parsed.brand;
                    saveBrand();
                }
                saveTracks();
                renderAll();
                showToast(`Importación exitosa (${incoming.length} pistas).`);
            } catch {
                showToast('Archivo JSON inválido. Verifica el formato.');
            }
            e.target.value = '';
        };
        reader.readAsText(file);
    });

    document.getElementById('btnRestoreDemo').addEventListener('click', () => {
        openConfirm('¿Restaurar las 8 pistas de demostración iniciales? Se reemplazarán los cambios actuales.', () => {
            stopAudio();
            state.tracks = structuredClone(DEMO_TRACKS);
            saveTracks();
            renderAll();
            showToast('Datos de demostración restaurados.');
        });
    });

    // Modal Track Form
    document.querySelectorAll('[data-modal-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchModalTab(btn.dataset.modalTab));
    });

    document.getElementById('trackForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('trackId').value;
        const data = {
            id: id || `trk-${Date.now()}`,
            code: document.getElementById('fCode').value.trim(),
            title: document.getElementById('fTitle').value.trim(),
            genre: document.getElementById('fGenre').value,
            mood: document.getElementById('fMood').value.trim(),
            bpm: Number(document.getElementById('fBpm').value) || 100,
            key: document.getElementById('fKey').value,
            duration: document.getElementById('fDuration').value.trim() || '3:00',
            price: Number(document.getElementById('fPrice').value) || 0,
            status: document.getElementById('fStatus').value,
            version: document.getElementById('fVersion').value.trim() || 'v1.0',
            assets: {
                wav: document.getElementById('fWav').checked,
                inst: document.getElementById('fInst').checked,
                stems: document.getElementById('fStems').checked,
                acapella: document.getElementById('fAcapella').checked
            },
            isrc: document.getElementById('fIsrc').value.trim(),
            client: document.getElementById('fClient').value.trim(),
            splits: document.getElementById('fSplits').value.trim(),
            notes: document.getElementById('fNotes').value.trim()
        };

        if (!data.code || !data.title) {
            showToast('Completa el código y título de la pista.');
            return;
        }

        if (id) {
            const idx = state.tracks.findIndex(t => t.id === id);
            if (idx !== -1) state.tracks[idx] = data;
            showToast('Pista actualizada correctamente.');
        } else {
            state.tracks.unshift(data);
            showToast('Nueva pista agregada al inventario.');
        }

        saveTracks();
        renderAll();
        closeModal('trackModal');
    });

    // Modal Perfil del Estudio
    document.getElementById('btnOpenBrandModal').addEventListener('click', () => {
        document.getElementById('bName').value = state.brand.name;
        document.getElementById('bSub').value = state.brand.subtitle;
        document.getElementById('bEmail').value = state.brand.email;
        openModal('brandModal');
    });

    document.getElementById('brandForm').addEventListener('submit', (e) => {
        e.preventDefault();
        state.brand = {
            name: document.getElementById('bName').value.trim() || DEFAULT_BRAND.name,
            subtitle: document.getElementById('bSub').value.trim() || DEFAULT_BRAND.subtitle,
            email: document.getElementById('bEmail').value.trim() || DEFAULT_BRAND.email
        };
        saveBrand();
        renderBrand();
        closeModal('brandModal');
        showToast('Perfil del estudio actualizado.');
    });

    // Ficha técnica acciones
    document.getElementById('btnCopySpec').addEventListener('click', () => {
        const t = state.tracks.find(x => x.id === state.currentSpecTrackId);
        if (!t) return;
        const summary = [
            `FICHA TÉCNICA — ${state.brand.name}`,
            `Código: ${t.code}`,
            `Título: ${t.title}`,
            `Género / Mood: ${t.genre} (${t.mood || 'N/A'})`,
            `BPM / Tonalidad: ${t.bpm} BPM / ${t.key}`,
            `Duración: ${t.duration} | Versión: ${t.version}`,
            `Estado: ${t.status} | Precio ref.: ${formatCurrency(t.price)} USD`,
            `Stems listos: ${t.assets?.stems ? 'Sí' : 'No'} | WAV Master: ${t.assets?.wav ? 'Sí' : 'No'}`,
            `Splits: ${t.splits || 'Por definir'}`,
            `Notas: ${t.notes || 'Sin observaciones.'}`
        ].join('\n');
        copyToClipboard(summary, 'Ficha técnica copiada al portapapeles.');
    });

    document.getElementById('btnSpecQuote').addEventListener('click', () => {
        const t = state.tracks.find(x => x.id === state.currentSpecTrackId);
        closeModal('specModal');
        if (t) goToQuoteWithTrack(`${t.code} — ${t.title}`);
    });

    // Formulario Briefing
    document.getElementById('briefForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('briefName').value.trim();
        const email = document.getElementById('briefEmail').value.trim();
        const type = document.getElementById('briefType').value;
        const track = document.getElementById('briefTrack').value.trim();
        const notes = document.getElementById('briefNotes').value.trim();

        if (!name || !email || !notes) {
            showToast('Completa los campos obligatorios del formulario.');
            return;
        }

        const msg = [
            `SOLICITUD COMERCIAL — ${state.brand.name}`,
            `Para: ${state.brand.email}`,
            `----------------------------------------`,
            `De: ${name} (${email})`,
            `Tipo de solicitud: ${type}`,
            `Pista de interés: ${track || 'Por definir'}`,
            `Detalles del proyecto:`,
            notes
        ].join('\n');

        document.getElementById('briefOutput').textContent = msg;
        showToast('Resumen generado. Listo para copiar.');
    });

    document.getElementById('btnCopyBrief').addEventListener('click', () => {
        copyToClipboard(document.getElementById('briefOutput').textContent, 'Solicitud copiada al portapapeles.');
    });

    // Reproductor Dock
    document.getElementById('dockPlayPause').addEventListener('click', () => {
        if (state.audio.currentTrackId) togglePlayTrack(state.audio.currentTrackId);
    });
    document.getElementById('dockPrev').addEventListener('click', () => playAdjacentTrack(-1));
    document.getElementById('dockNext').addEventListener('click', () => playAdjacentTrack(1));
    document.getElementById('dockVolume').addEventListener('input', (e) => {
        state.audio.volume = Number(e.target.value);
    });
    document.getElementById('dockClose').addEventListener('click', () => {
        stopAudio();
        document.getElementById('audioDock').classList.remove('visible');
    });

    // Cierre de modales
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) backdrop.classList.remove('open');
        });
    });
    document.getElementById('btnConfirmOk').addEventListener('click', () => {
        if (typeof state.confirmCallback === 'function') state.confirmCallback();
        state.confirmCallback = null;
        closeModal('confirmModal');
    });

    // Escape cierra modales
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
        }
    });

    // Inicialización
    renderAll();
})();
