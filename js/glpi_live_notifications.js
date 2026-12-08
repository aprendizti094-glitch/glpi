/**
 * GLPI Live Broadcast Notifications & Anti-Duplication Feed
 * Design: Apple HIG & Modern Glassmorphism
 */
(function() {
    'use strict';

    if (window.__glpiLiveNotificationsInitialized) {
        return;
    }
    window.__glpiLiveNotificationsInitialized = true;

    var STORAGE_KEY = 'glpi_seen_live_events';
    var lastCheck = Math.floor(Date.now() / 1000) - 30; // Começa olhando os últimos 30 segundos
    var isPolling = false;

    function getRootDoc() {
        if (window.location.pathname.startsWith('/glpi/') || window.location.pathname === '/glpi') {
            return '/glpi';
        }
        if (window.CFG_GLPI && typeof window.CFG_GLPI.root_doc !== 'undefined') {
            var rd = window.CFG_GLPI.root_doc;
            if (rd === '/glpi' && !window.location.pathname.startsWith('/glpi')) {
                return '';
            }
            return rd ? rd.replace(/\/+$/, '') : '';
        }
        return '';
    }

    // Injeta estilos CSS para garantir que a notificação pop-up renderize perfeitamente em qualquer tela
    function injectStyles() {
        if (document.getElementById('glpi-live-toast-styles')) return;
        var style = document.createElement('style');
        style.id = 'glpi-live-toast-styles';
        style.textContent = 
            '.glpi-live-toast-container {' +
                'position: fixed;' +
                'top: 84px;' +
                'right: 24px;' +
                'z-index: 9999999;' +
                'display: flex;' +
                'flex-direction: column;' +
                'gap: 12px;' +
                'pointer-events: none;' +
                'max-width: 400px;' +
                'width: calc(100vw - 32px);' +
            '}' +
            '.glpi-live-toast {' +
                'pointer-events: auto;' +
                'background: rgba(255, 255, 255, 0.96);' +
                'backdrop-filter: blur(20px) saturate(180%);' +
                '-webkit-backdrop-filter: blur(20px) saturate(180%);' +
                'border: 1px solid rgba(0, 113, 227, 0.22);' +
                'box-shadow: 0 14px 40px rgba(0, 0, 0, 0.14), 0 4px 14px rgba(0, 113, 227, 0.10);' +
                'border-radius: 16px;' +
                'overflow: hidden;' +
                'transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);' +
                'transform-origin: top right;' +
            '}' +
            '.glpi-toast-enter {' +
                'animation: glpiToastIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;' +
            '}' +
            '.glpi-toast-leave {' +
                'animation: glpiToastOut 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;' +
            '}' +
            '@keyframes glpiToastIn {' +
                'from { opacity: 0; transform: translateY(-16px) scale(0.95); }' +
                'to { opacity: 1; transform: translateY(0) scale(1); }' +
            '}' +
            '@keyframes glpiToastOut {' +
                'from { opacity: 1; transform: translateY(0) scale(1); }' +
                'to { opacity: 0; transform: translateY(-12px) scale(0.95); }' +
            '}' +
            '.glpi-toast-header {' +
                'display: flex;' +
                'align-items: center;' +
                'justify-content: space-between;' +
                'padding: 10px 14px 6px 14px;' +
                'background: rgba(0, 113, 227, 0.04);' +
                'border-bottom: 1px solid rgba(0, 0, 0, 0.04);' +
            '}' +
            '.glpi-toast-badge {' +
                'display: inline-flex;' +
                'align-items: center;' +
                'gap: 6px;' +
                'font-size: 0.72rem;' +
                'font-weight: 700;' +
                'text-transform: uppercase;' +
                'letter-spacing: 0.04em;' +
                'color: #0071E3;' +
            '}' +
            '.glpi-toast-pulsing-dot {' +
                'width: 8px;' +
                'height: 8px;' +
                'border-radius: 50%;' +
                'background: #34C759;' +
                'box-shadow: 0 0 0 rgba(52, 199, 89, 0.4);' +
                'animation: glpiPulse 1.8s infinite;' +
            '}' +
            '@keyframes glpiPulse {' +
                '0% { box-shadow: 0 0 0 0 rgba(52, 199, 89, 0.7); }' +
                '70% { box-shadow: 0 0 0 6px rgba(52, 199, 89, 0); }' +
                '100% { box-shadow: 0 0 0 0 rgba(52, 199, 89, 0); }' +
            '}' +
            '.glpi-toast-time {' +
                'font-size: 0.72rem;' +
                'color: #86868B;' +
                'margin-left: auto;' +
                'margin-right: 8px;' +
            '}' +
            '.glpi-toast-close {' +
                'background: transparent;' +
                'border: none;' +
                'font-size: 1.25rem;' +
                'line-height: 1;' +
                'color: #86868B;' +
                'cursor: pointer;' +
                'padding: 2px 6px;' +
                'border-radius: 6px;' +
                'transition: all 0.15s ease;' +
            '}' +
            '.glpi-toast-close:hover {' +
                'color: #1D1D1F;' +
                'background: rgba(0, 0, 0, 0.06);' +
            '}' +
            '.glpi-toast-body {' +
                'display: flex;' +
                'align-items: flex-start;' +
                'gap: 12px;' +
                'padding: 12px 14px;' +
            '}' +
            '.glpi-toast-avatar {' +
                'width: 38px;' +
                'height: 38px;' +
                'min-width: 38px;' +
                'border-radius: 50%;' +
                'display: flex;' +
                'align-items: center;' +
                'justify-content: center;' +
                'color: #FFFFFF;' +
                'font-weight: 700;' +
                'font-size: 0.90rem;' +
                'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);' +
            '}' +
            '.glpi-toast-content {' +
                'flex: 1;' +
                'min-width: 0;' +
            '}' +
            '.glpi-toast-tech {' +
                'font-size: 0.86rem;' +
                'color: #1D1D1F;' +
                'line-height: 1.35;' +
            '}' +
            '.glpi-toast-tech strong {' +
                'color: #0071E3;' +
                'font-weight: 700;' +
            '}' +
            '.glpi-toast-id {' +
                'display: inline-block;' +
                'padding: 1px 6px;' +
                'background: #EBF3FF;' +
                'color: #0071E3;' +
                'border-radius: 6px;' +
                'font-weight: 700;' +
                'text-decoration: none !important;' +
                'font-size: 0.78rem;' +
                'margin-left: 2px;' +
            '}' +
            '.glpi-toast-id:hover {' +
                'background: #0071E3;' +
                'color: #FFFFFF;' +
            '}' +
            '.glpi-toast-title {' +
                'font-size: 0.78rem;' +
                'color: #6E6E73;' +
                'margin-top: 4px;' +
                'white-space: nowrap;' +
                'overflow: hidden;' +
                'text-overflow: ellipsis;' +
                'line-height: 1.3;' +
            '}' +
            '.glpi-toast-progress {' +
                'height: 3px;' +
                'width: 100%;' +
                'background: rgba(0, 0, 0, 0.05);' +
            '}' +
            '.glpi-toast-progress-bar {' +
                'height: 100%;' +
                'background: #0071E3;' +
                'width: 100%;' +
                'animation: glpiToastProgress 8s linear forwards;' +
            '}' +
            '@keyframes glpiToastProgress {' +
                'from { width: 100%; }' +
                'to { width: 0%; }' +
            '}' +
            /* === Apple HIG Strict Notification Banner (Liquid Glass / macOS & iOS) === */
            '.hig-notif-stack {' +
                'position: fixed !important; top: 82px !important; right: 20px !important;' +
                'z-index: 9999999 !important; display: flex !important; flex-direction: column !important;' +
                'gap: 10px !important; pointer-events: none !important;' +
                'width: 364px !important; max-width: calc(100vw - 32px) !important;' +
                'font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif !important;' +
                '-webkit-font-smoothing: antialiased;' +
            '}' +
            '.hig-notif {' +
                'position: relative !important; pointer-events: auto !important; cursor: pointer !important;' +
                'display: flex !important; align-items: flex-start !important; gap: 12px !important;' +
                'padding: 14px 14px 13px 14px !important; margin: 0 !important;' +
                'border-radius: 20px !important;' +
                'background: rgba(255, 255, 255, 0.84) !important;' +
                'backdrop-filter: blur(40px) saturate(190%) !important;' +
                '-webkit-backdrop-filter: blur(40px) saturate(190%) !important;' +
                'border: 0.5px solid rgba(0, 0, 0, 0.08) !important;' +
                'box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.92), 0 18px 40px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04) !important;' +
                'color: #1D1D1F !important; text-decoration: none !important;' +
                'transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease !important;' +
            '}' +
            '.hig-notif:hover {' +
                'transform: translateY(-1px) !important;' +
                'box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.95), 0 22px 48px rgba(0, 0, 0, 0.15), 0 3px 8px rgba(0, 0, 0, 0.05) !important;' +
            '}' +
            '.hig-notif-enter { animation: higNotifIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards !important; }' +
            '.hig-notif-leave { animation: higNotifOut 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards !important; }' +
            '@keyframes higNotifIn { from { opacity: 0; transform: translateY(-10px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }' +
            '@keyframes higNotifOut { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(-6px) scale(0.97); } }' +
            '.hig-notif-icon {' +
                'width: 38px !important; height: 38px !important; min-width: 38px !important;' +
                'border-radius: 10px !important; display: flex !important; align-items: center !important; justify-content: center !important;' +
                'background: linear-gradient(180deg, #FF9F0A 0%, #FF9500 100%) !important;' +
                'color: #FFFFFF !important; box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.35), 0 2px 6px rgba(255, 149, 0, 0.28) !important;' +
                'margin-top: 1px !important;' +
            '}' +
            '.hig-notif-icon.is-critical {' +
                'background: linear-gradient(180deg, #FF453A 0%, #FF3B30 100%) !important;' +
                'box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.35), 0 2px 6px rgba(255, 59, 48, 0.30) !important;' +
            '}' +
            '.hig-notif-main { flex: 1 !important; min-width: 0 !important; display: flex !important; flex-direction: column !important; gap: 2px !important; }' +
            '.hig-notif-top { display: flex !important; align-items: baseline !important; justify-content: space-between !important; gap: 8px !important; }' +
            '.hig-notif-title { font-size: 14px !important; font-weight: 600 !important; letter-spacing: -0.015em !important; color: #1D1D1F !important; line-height: 1.25 !important; }' +
            '.hig-notif-time { font-size: 12px !important; font-weight: 400 !important; color: rgba(60, 60, 67, 0.52) !important; white-space: nowrap !important; padding-right: 22px !important; }' +
            '.hig-notif-body { font-size: 13px !important; font-weight: 400 !important; color: rgba(29, 29, 31, 0.80) !important; line-height: 1.38 !important; word-break: break-word !important; }' +
            '.hig-notif-due { font-weight: 600 !important; color: #C93400 !important; }' +
            '.hig-notif-due.is-critical { color: #D70015 !important; }' +
            '.hig-notif-actions { display: flex !important; align-items: center !important; justify-content: space-between !important; margin-top: 6px !important; padding-top: 7px !important; border-top: 0.5px solid rgba(60, 60, 67, 0.10) !important; }' +
            '.hig-notif-meta { font-size: 12px !important; font-weight: 400 !important; color: rgba(60, 60, 67, 0.56) !important; }' +
            '.hig-notif-link { font-size: 13px !important; font-weight: 600 !important; color: #007AFF !important; text-decoration: none !important; letter-spacing: -0.01em !important; }' +
            '.hig-notif-link:hover { text-decoration: underline !important; }' +
            '.hig-notif-close {' +
                'position: absolute !important; top: 10px !important; right: 10px !important;' +
                'width: 22px !important; height: 22px !important; border-radius: 50% !important;' +
                'border: none !important; padding: 0 !important; margin: 0 !important;' +
                'background: rgba(60, 60, 67, 0.08) !important; color: rgba(60, 60, 67, 0.65) !important;' +
                'display: flex !important; align-items: center !important; justify-content: center !important;' +
                'font-size: 14px !important; line-height: 1 !important; cursor: pointer !important;' +
                'transition: background 0.15s ease, color 0.15s ease !important;' +
            '}' +
            '.hig-notif-close:hover { background: rgba(60, 60, 67, 0.16) !important; color: #1D1D1F !important; }' +
            '[data-bs-theme="dark"] .hig-notif {' +
                'background: rgba(38, 38, 42, 0.84) !important;' +
                'border-color: rgba(255, 255, 255, 0.14) !important;' +
                'box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.16), 0 18px 40px rgba(0, 0, 0, 0.45) !important;' +
                'color: #F5F5F7 !important;' +
            '}' +
            '[data-bs-theme="dark"] .hig-notif-title { color: #F5F5F7 !important; }' +
            '[data-bs-theme="dark"] .hig-notif-body { color: rgba(235, 235, 245, 0.78) !important; }' +
            '[data-bs-theme="dark"] .hig-notif-time, [data-bs-theme="dark"] .hig-notif-meta { color: rgba(235, 235, 245, 0.48) !important; }' +
            '[data-bs-theme="dark"] .hig-notif-actions { border-top-color: rgba(255, 255, 255, 0.10) !important; }' +
            '[data-bs-theme="dark"] .hig-notif-link { color: #0A84FF !important; }' +
            '[data-bs-theme="dark"] .hig-notif-close { background: rgba(255, 255, 255, 0.10) !important; color: rgba(235, 235, 245, 0.70) !important; }' +
            '@media (prefers-reduced-transparency: reduce) {' +
                '.hig-notif { background: #FFFFFF !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }' +
                '[data-bs-theme="dark"] .hig-notif { background: #1C1C1E !important; }' +
            '}' +
            '@media (prefers-reduced-motion: reduce) {' +
                '.hig-notif-enter, .hig-notif-leave { animation: none !important; }' +
                '.hig-notif:hover { transform: none !important; }' +
            '}';
        document.head.appendChild(style);
    }

    // Recupera lista de eventos já exibidos
    function getSeenEvents() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function markEventSeen(id) {
        try {
            var seen = getSeenEvents();
            if (seen.indexOf(id) === -1) {
                seen.push(id);
                if (seen.length > 50) seen = seen.slice(-50);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
            }
        } catch (e) {}
    }

    // Síntese de som sutil e agradável (Apple-style Chime) via Web Audio API
    function playChimeSound() {
        try {
            var AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            var ctx = new AudioContext();
            
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();

            osc.type = 'sine';
            // Dois tons suaves rápidos (D5 -> A5)
            osc.frequency.setValueAtTime(587.33, now); // D5
            osc.frequency.exponentialRampToValueAtTime(880.00, now + 0.08); // A5

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.36);
        } catch (e) {
            // Audio context pode estar bloqueado antes da 1a interação do usuário
        }
    }

    // Notificação nativa do Sistema Operacional (Windows/macOS — aparece por cima de qualquer aplicativo)
    function sendDesktopNotification(title, body, targetUrl, tag) {
        try {
            if (!('Notification' in window) || Notification.permission !== 'granted') return;
            var n = new Notification(title, {
                body: body || '',
                icon: getRootDoc() + '/pics/brago_logo.png',
                tag: tag || undefined,
                requireInteraction: false
            });
            n.onclick = function() {
                try { window.focus(); } catch (e) {}
                if (targetUrl) {
                    window.location.href = targetUrl;
                }
                n.close();
            };
        } catch (e) {}
    }

    // Solicita permissão de notificações do Windows de forma respeitosa (Apple HIG)
    function maybePromptDesktopNotifications() {
        try {
            if (!window.__glpiIsTechnician) return;
            if (!('Notification' in window) || Notification.permission !== 'default') return;
            if (window.__glpiDesktopPromptShown) return;
            if (localStorage.getItem('glpi_desktop_notif_dismissed') === '1') return;
            window.__glpiDesktopPromptShown = true;

            injectStyles();
            var stack = document.getElementById('hig-notif-stack');
            if (!stack) {
                stack = document.createElement('div');
                stack.id = 'hig-notif-stack';
                stack.className = 'hig-notif-stack';
                document.body.appendChild(stack);
            }
            if (document.getElementById('hig-notif-desktop-perm')) return;

            var card = document.createElement('div');
            card.className = 'hig-notif hig-notif-enter';
            card.id = 'hig-notif-desktop-perm';
            card.style.cursor = 'default';
            var bellSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';

            card.innerHTML =
                '<div class="hig-notif-icon" style="background:linear-gradient(180deg,#0A84FF 0%,#007AFF 100%) !important;box-shadow:inset 0 0.5px 0 rgba(255,255,255,0.35),0 2px 6px rgba(0,122,255,0.28) !important;">' + bellSvg + '</div>' +
                '<div class="hig-notif-main">' +
                    '<div class="hig-notif-top">' +
                        '<span class="hig-notif-title">Avisos na área de trabalho</span>' +
                        '<span class="hig-notif-time">GLPI</span>' +
                    '</div>' +
                    '<div class="hig-notif-body">Receba alertas de contratos e chamados por cima de outros aplicativos mesmo em segundo plano.</div>' +
                    '<div class="hig-notif-actions">' +
                        '<button type="button" class="hig-notif-later" style="background:none;border:none;padding:0;font-size:12px;font-weight:500;color:rgba(60,60,67,0.60);cursor:pointer;">Agora não</button>' +
                        '<button type="button" class="hig-notif-allow" style="background:none;border:none;padding:0;font-size:13px;font-weight:600;color:#007AFF;cursor:pointer;">Ativar notificações</button>' +
                    '</div>' +
                '</div>' +
                '<button type="button" class="hig-notif-close" aria-label="Fechar" title="Fechar">&times;</button>';

            var closePerm = function(remember) {
                if (remember) {
                    try { localStorage.setItem('glpi_desktop_notif_dismissed', '1'); } catch (e) {}
                }
                if (card.classList.contains('hig-notif-leave')) return;
                card.classList.remove('hig-notif-enter');
                card.classList.add('hig-notif-leave');
                setTimeout(function() { if (card.parentNode) card.parentNode.removeChild(card); }, 230);
            };

            card.querySelector('.hig-notif-close').addEventListener('click', function() { closePerm(true); });
            card.querySelector('.hig-notif-later').addEventListener('click', function() { closePerm(true); });
            card.querySelector('.hig-notif-allow').addEventListener('click', function() {
                Notification.requestPermission().then(function(perm) {
                    closePerm(false);
                    if (perm === 'granted') {
                        sendDesktopNotification(
                            'Notificações ativadas · GLPI',
                            'Avisos de contratos e chamados aparecerão por cima de qualquer aplicativo.',
                            getRootDoc() + '/front/contract.php',
                            'glpi_desktop_enabled'
                        );
                    }
                });
            });

            stack.appendChild(card);
        } catch (e) {}
    }

    // Garante container flutuante na tela
    function ensureToastContainer() {
        injectStyles();
        var container = document.getElementById('glpi-live-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'glpi-live-toast-container';
            container.className = 'glpi-live-toast-container';
            document.body.appendChild(container);
        }
        return container;
    }

    // Exibe Toast Apple HIG
    function showLiveToast(evt) {
        if (!evt) return;
        // Pop-ups são estritamente exclusivos para a equipe técnica de TI
        if (window.__glpiIsTechnician === false) {
            return;
        }
        if (evt.type === 'contract_alert') {
            if (evt.id && getSeenEvents().indexOf(evt.id) !== -1) {
                return;
            }
            if (evt.id) {
                if (document.getElementById('hig-notif-' + evt.id)) return;
                markEventSeen(evt.id);
            }
            injectStyles();
            var stack = document.getElementById('hig-notif-stack');
            if (!stack) {
                stack = document.createElement('div');
                stack.id = 'hig-notif-stack';
                stack.className = 'hig-notif-stack';
                document.body.appendChild(stack);
            }
            var card = document.createElement('div');
            card.className = 'hig-notif hig-notif-enter';
            card.id = 'hig-notif-' + (evt.id || ('contract_' + Date.now()));
            card.setAttribute('role', 'status');
            card.setAttribute('aria-live', 'polite');

            var isCritical = (evt.days_left <= 0);
            var dueLabel = evt.days_left < 0
                ? ('Vencido há ' + Math.abs(evt.days_left) + 'd (' + escapeHtml(evt.end_date_br) + ')')
                : (evt.days_left === 0 ? ('Vence hoje · ' + escapeHtml(evt.end_date_br)) : ('Vence em ' + evt.days_left + ' dias · ' + escapeHtml(evt.end_date_br)));
            var titleTxt = evt.count === 1 ? 'Contrato vencendo' : (evt.count + ' contratos vencendo');
            var contractUrl = getRootDoc() + '/front/contract.php';
            var calendarSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="4"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M12 14v3"/><circle cx="12" cy="19.5" r="0.5" fill="currentColor"/></svg>';

            card.innerHTML =
                '<div class="hig-notif-icon' + (isCritical ? ' is-critical' : '') + '">' + calendarSvg + '</div>' +
                '<div class="hig-notif-main">' +
                    '<div class="hig-notif-top">' +
                        '<span class="hig-notif-title">' + titleTxt + '</span>' +
                        '<span class="hig-notif-time">' + escapeHtml(evt.time_str || 'agora') + '</span>' +
                    '</div>' +
                    '<div class="hig-notif-body">' +
                        escapeHtml(evt.first_name) + '<br>' +
                        '<span class="hig-notif-due' + (isCritical ? ' is-critical' : '') + '">' + dueLabel + '</span>' +
                    '</div>' +
                    '<div class="hig-notif-actions">' +
                        '<span class="hig-notif-meta">Contratos · GLPI</span>' +
                        '<a href="' + contractUrl + '" class="hig-notif-link">Ver contratos</a>' +
                    '</div>' +
                '</div>' +
                '<button type="button" class="hig-notif-close" aria-label="Fechar notificação" title="Fechar">&times;</button>';

            var closeCard = function() {
                if (card.classList.contains('hig-notif-leave')) return;
                card.classList.remove('hig-notif-enter');
                card.classList.add('hig-notif-leave');
                setTimeout(function() { if (card.parentNode) card.parentNode.removeChild(card); }, 230);
            };

            card.addEventListener('click', function(e) {
                if (e.target.closest('.hig-notif-close')) {
                    e.stopPropagation();
                    closeCard();
                    return;
                }
                if (!e.target.closest('a')) {
                    window.location.href = contractUrl;
                }
            });

            stack.appendChild(card);
            playChimeSound();
            sendDesktopNotification(
                titleTxt + ' · GLPI',
                (evt.first_name || '') + ' — ' + dueLabel.replace(/&middot;/g, '·'),
                contractUrl,
                evt.id || 'glpi_contract_alert'
            );
            var cTimer = setTimeout(closeCard, 25000);
            card.addEventListener('mouseenter', function() { clearTimeout(cTimer); });
            card.addEventListener('mouseleave', function() { cTimer = setTimeout(closeCard, 6000); });
            return;
        }
        if (!evt.ticket_id) return;

        // 1. Marca o ID do evento como visto imediatamente para que o polling nunca o exiba de novo
        if (evt.id) {
            if (document.getElementById('toast-' + evt.id)) {
                return;
            }
            markEventSeen(evt.id);
        }

        // 2. Trava anti-duplicidade por chamado + status nos últimos 12 segundos
        window.__glpiRecentToasts = window.__glpiRecentToasts || {};
        var dedupKey = String(evt.ticket_id) + '_' + String(evt.status || '') + '_' + String(evt.status_name || '');
        var nowMs = Date.now();
        if (window.__glpiRecentToasts[dedupKey] && (nowMs - window.__glpiRecentToasts[dedupKey]) < 12000) {
            return;
        }
        window.__glpiRecentToasts[dedupKey] = nowMs;

        var container = ensureToastContainer();
        var toast = document.createElement('div');
        toast.className = 'glpi-live-toast glpi-toast-enter';
        toast.id = 'toast-' + (evt.id || ('local_' + Date.now()));
        toast.setAttribute('data-dedup', dedupKey);

        var avatarColors = ['#8B5CF6', '#3B82F6', '#10B981', '#EC4899', '#F59E0B', '#06B6D4'];
        var bg = avatarColors[Math.abs((evt.technician_name || '').split('').reduce(function(a,b){return ((a<<5)-a)+b.charCodeAt(0);},0)) % avatarColors.length];

        var badgeLabel = evt.status_name ? escapeHtml(evt.status_name) : 'Chamado Assumido';

        var actionText = 'assumiu o chamado ';
        if (evt.status === 1) {
            actionText = 'chegou como novo chamado ';
        } else if (evt.status === 3) {
            actionText = 'colocou em execução o chamado ';
        } else if (evt.status === 4) {
            actionText = 'colocou em aguardo o chamado ';
        } else if (evt.status === 5) {
            actionText = 'concluiu o chamado ';
        }

        toast.innerHTML = 
            '<div class="glpi-toast-header">' +
                '<span class="glpi-toast-badge">' +
                    '<span class="glpi-toast-pulsing-dot"></span>' +
                    badgeLabel +
                '</span>' +
                '<span class="glpi-toast-time">' + (evt.time_str || 'Agora') + '</span>' +
                '<button type="button" class="glpi-toast-close" title="Fechar">&times;</button>' +
            '</div>' +
            '<div class="glpi-toast-body">' +
                '<div class="glpi-toast-avatar" style="background:' + bg + ';">' + (evt.technician_initial || 'T') + '</div>' +
                '<div class="glpi-toast-content">' +
                    '<div class="glpi-toast-tech">' +
                        '<strong>' + escapeHtml(evt.technician_name) + '</strong> ' + actionText +
                        '<a href="' + getRootDoc() + '/front/ticket.form.php?id=' + evt.ticket_id + '" class="glpi-toast-id">#' + evt.ticket_id + '</a>' +
                    '</div>' +
                    '<div class="glpi-toast-title" title="' + escapeHtml(evt.ticket_title) + '">' +
                        escapeHtml(evt.ticket_title) +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="glpi-toast-progress"><div class="glpi-toast-progress-bar"></div></div>';

        container.appendChild(toast);
        playChimeSound();
        sendDesktopNotification(
            badgeLabel + ' #' + evt.ticket_id + ' · GLPI',
            (evt.technician_name || 'Técnico') + ' ' + actionText + '#' + evt.ticket_id + (evt.ticket_title ? ' — ' + evt.ticket_title : ''),
            getRootDoc() + '/front/ticket.form.php?id=' + evt.ticket_id,
            'glpi_ticket_' + evt.ticket_id + '_' + (evt.status || '')
        );

        // Botão Fechar
        var closeBtn = toast.querySelector('.glpi-toast-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                dismissToast(toast);
            });
        }

        // Auto dismiss em 8 segundos
        var timer = setTimeout(function() {
            dismissToast(toast);
        }, 8000);

        // Pausa dismiss se passar mouse por cima
        toast.addEventListener('mouseenter', function() {
            clearTimeout(timer);
            var bar = toast.querySelector('.glpi-toast-progress-bar');
            if (bar) bar.style.animationPlayState = 'paused';
        });

        toast.addEventListener('mouseleave', function() {
            var bar = toast.querySelector('.glpi-toast-progress-bar');
            if (bar) bar.style.animationPlayState = 'running';
            timer = setTimeout(function() {
                dismissToast(toast);
            }, 3000);
        });
    }

    // Expõe globalmente para disparo direto
    window.showLiveToast = showLiveToast;

    function dismissToast(toast) {
        if (!toast || toast.classList.contains('glpi-toast-leave')) return;
        toast.classList.remove('glpi-toast-enter');
        toast.classList.add('glpi-toast-leave');
        setTimeout(function() {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    // Atualiza dinamicamente o badge/banner de ocupação dos técnicos para o Self-Service
    function updateTechStatusBanner(techStatus) {
        if (!techStatus) return;
        var banner = document.getElementById('eleraTechStatusBanner');
        if (!banner) return;

        if (techStatus.is_busy) {
            banner.className = 'elera-selfservice-header-banner is-busy';
            var pill = banner.querySelector('.status-pill');
            if (pill) {
                pill.className = 'status-pill pill-busy';
                var icon = pill.querySelector('i');
                if (icon) icon.className = 'ti ti-headset';
                var txt = pill.querySelector('.status-text');
                if (txt) txt.textContent = techStatus.status_label || 'Técnicos Ocupados';
            }
            var title = banner.querySelector('.status-title');
            if (title) title.textContent = techStatus.status_sub || 'Equipe de TI em atendimento no momento';
            var hint = banner.querySelector('.status-hint');
            if (hint) hint.textContent = 'A equipe de TI está realizando atendimentos agora. Novos chamados entram na fila e são atendidos com prioridade.';
        } else {
            banner.className = 'elera-selfservice-header-banner is-available';
            var pill = banner.querySelector('.status-pill');
            if (pill) {
                pill.className = 'status-pill pill-available';
                var icon = pill.querySelector('i');
                if (icon) icon.className = 'ti ti-circle-check';
                var txt = pill.querySelector('.status-text');
                if (txt) txt.textContent = techStatus.status_label || 'Técnicos Disponíveis';
            }
            var title = banner.querySelector('.status-title');
            if (title) title.textContent = techStatus.status_sub || 'Fila de atendimento livre';
            var hint = banner.querySelector('.status-hint');
            if (hint) hint.textContent = 'Nossa equipe está online e disponível. Abra seu chamado para atendimento imediato!';
        }
    }

    // Renderiza banner anti-duplicação se o container estiver presente na página
    function renderActiveIncidentsFeed(incidents) {
        var container = document.getElementById('glpiActiveIncidentsFeed');
        if (!container) return;

        if (!incidents || incidents.length === 0) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        var html = 
            '<div class="apple-incidents-banner mb-3">' +
                '<div class="incidents-banner-top">' +
                    '<div class="incidents-badge">' +
                        '<span class="incidents-pulse"></span>' +
                        '<i class="fas fa-tools me-1"></i> Em Atendimento pela TI Agora' +
                    '</div>' +
                    '<span class="incidents-sub">Verifique se o seu problema já está sendo resolvido:</span>' +
                '</div>' +
                '<div class="incidents-chips-grid">';

        incidents.forEach(function(inc) {
            html += 
                '<div class="incident-chip" title="Chamado #' + inc.id + ' com ' + escapeHtml(inc.technician) + '">' +
                    '<span class="incident-chip-status"></span>' +
                    '<span class="incident-chip-title">#' + inc.id + ' ' + escapeHtml(inc.title) + '</span>' +
                    '<span class="incident-chip-tech"><i class="fas fa-user-check me-1"></i>' + escapeHtml(inc.technician) + '</span>' +
                '</div>';
        });

        html += 
                '</div>' +
                '<div class="incidents-banner-footer">' +
                    '<i class="fas fa-info-circle me-1"></i> Se sua dúvida ou erro for um dos listados acima, nossa equipe já está trabalhando nele. Não é necessário abrir outro chamado!' +
                '</div>' +
            '</div>';

        container.innerHTML = html;
        container.style.display = 'block';
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Reconciliação e sincronização automática e contínua dos cards do Kanban
    function defaultKanbanSync(ticketsMap) {
        if (!ticketsMap || typeof ticketsMap !== 'object') return;
        if (window.isDraggingKanban) return;

        var changed = false;
        Object.keys(ticketsMap).forEach(function(tid) {
            var t = ticketsMap[tid];
            if (!t || !t.id || !t.status) return;

            var card = document.getElementById('kanban-ticket-' + t.id);
            if (!card) return;

            // 1. Atualiza dados do técnico
            if (t.technician_name && t.technician_name !== 'Técnico de TI') {
                var techSpan = card.querySelector('.tech-name');
                if (techSpan && techSpan.textContent.trim() !== t.technician_name) {
                    techSpan.textContent = t.technician_name;
                }
                var techPill = card.querySelector('.card-tech-pill');
                if (techPill) {
                    if (t.technician_name === 'Não atribuído' || !t.technician_id) {
                        techPill.classList.add('tech-unassigned');
                        techPill.title = 'Chamado aguardando atribuição';
                        var icon = techPill.querySelector('i');
                        if (icon) icon.className = 'ti ti-user-exclamation';
                    } else {
                        techPill.classList.remove('tech-unassigned');
                        techPill.title = 'Atribuído para: ' + t.technician_name;
                        var icon = techPill.querySelector('i');
                        if (icon) icon.className = 'ti ti-user-check';
                    }
                }
            }

            // 2. Move o card para a coluna correta se o status mudou
            var targetCol = document.querySelector('.elera-kanban-col[data-status="' + t.status + '"]');
            if (targetCol) {
                var container = targetCol.querySelector('.elera-cards-container');
                if (container && card.parentElement !== container) {
                    container.prepend(card);
                    card.setAttribute('data-status', t.status);
                    changed = true;

                    // Pulso e destaque suave Apple
                    card.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                    card.style.boxShadow = '0 0 0 3px rgba(0, 113, 227, 0.55), 0 10px 28px rgba(0, 113, 227, 0.22)';
                    card.style.transform = 'translateY(-2px) scale(1.01)';
                    setTimeout(function() {
                        card.style.boxShadow = '';
                        card.style.transform = '';
                    }, 2500);
                }
            }
        });

        if (changed) {
            // Recalcula contadores das colunas
            document.querySelectorAll('.elera-kanban-col').forEach(function(c) {
                var badge = c.querySelector('.col-count-pill');
                var count = c.querySelectorAll('.elera-ticket-card').length + (badge ? parseInt(badge.dataset.extra || '0', 10) : 0);
                if (badge) badge.textContent = count;
            });
            var solvedStat = document.querySelector('.elera-today-summary-card .stat-value');
            var solvedCount = document.querySelectorAll('.elera-kanban-col.col-solved .elera-ticket-card').length + (solvedStat ? parseInt(solvedStat.dataset.extra || '0', 10) : 0);
            if (solvedStat) solvedStat.textContent = solvedCount;
        }
    }

    window.syncKanbanTickets = defaultKanbanSync;

    // Polling rápido e adaptativo de novos eventos
    function checkLiveNotifications() {
        if (isPolling) return;
        isPolling = true;

        var url = getRootDoc() + '/ajax/get_live_notifications.php?since=' + lastCheck + '&t=' + Date.now();
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

        xhr.onload = function() {
            isPolling = false;
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    if (data && data.success) {
                        if (data.server_time) {
                            lastCheck = data.server_time;
                        }

                        if (typeof data.is_technician !== 'undefined') {
                            window.__glpiIsTechnician = Boolean(data.is_technician);
                        }
                        if (!window.__glpiIsTechnician) {
                            data.new_events = [];
                        }

                        // Atualiza status de ocupação dos técnicos para o Self-Service
                        if (data.tech_status) {
                            updateTechStatusBanner(data.tech_status);
                        }

                        // Aviso de vencimento de contratos para Técnicos e Admins
                        if (window.__glpiIsTechnician) {
                            maybePromptDesktopNotifications();
                        }
                        if (data.contract_alert && window.__glpiIsTechnician) {
                            showLiveToast(data.contract_alert);
                        }

                        // Atualiza os KPIs de topo e contador caso estejam na tela de chamados
                        if (data.kpi_counts) {
                            var kpiMap = {
                                '.elera-kpi-card.card-blue .kpi-value': data.kpi_counts.total,
                                '.elera-kpi-card.card-green .kpi-value': data.kpi_counts.new,
                                '.elera-kpi-card.card-purple .kpi-value': data.kpi_counts.assigned,
                                '.elera-kpi-card.card-amber .kpi-value': data.kpi_counts.waiting,
                                '.elera-kpi-card.card-emerald .kpi-value': data.kpi_counts.solved,
                                '.elera-showing-count strong': data.kpi_counts.total
                            };
                            Object.keys(kpiMap).forEach(function(sel) {
                                var el = document.querySelector(sel);
                                if (el && typeof kpiMap[sel] !== 'undefined') {
                                    el.textContent = kpiMap[sel];
                                }
                            });
                        }

                        var shouldReloadKanban = false;

                        // Verifica assinatura completa do quadro Kanban (qualquer adição, exclusão ou mudança)
                        if (data.kanban_signature) {
                            if (!window.glpiLastKanbanSignature) {
                                window.glpiLastKanbanSignature = data.kanban_signature;
                                if (data.latest_ticket_id && document.getElementById('eleraKanbanWrapper') && !document.getElementById('kanban-ticket-' + data.latest_ticket_id)) {
                                    shouldReloadKanban = true;
                                }
                            } else if (data.kanban_signature !== window.glpiLastKanbanSignature) {
                                window.glpiLastKanbanSignature = data.kanban_signature;
                                shouldReloadKanban = true;
                            }
                        }

                        // Verifica se surgiu um novo chamado no sistema para recarregar o quadro/lista sem F5
                        if (data.latest_ticket_id) {
                            if (!window.glpiLastMaxTicketId) {
                                window.glpiLastMaxTicketId = data.latest_ticket_id;
                            } else if (data.latest_ticket_id > window.glpiLastMaxTicketId) {
                                window.glpiLastMaxTicketId = data.latest_ticket_id;
                                shouldReloadKanban = true;
                            }
                        }

                        if (shouldReloadKanban) {
                            try {
                                if (typeof window.reloadKanbanBoard === 'function') {
                                    window.reloadKanbanBoard();
                                } else {
                                    window.dispatchEvent(new CustomEvent('glpi:reload_kanban', { 
                                        detail: { latest_id: data.latest_ticket_id } 
                                    }));
                                }
                            } catch (e) {}
                        }

                        // Processa novos eventos para Toast e propagação na página
                        if (data.new_events && data.new_events.length > 0) {
                            var seen = getSeenEvents();
                            data.new_events.forEach(function(evt) {
                                if (seen.indexOf(evt.id) === -1) {
                                    markEventSeen(evt.id);
                                    showLiveToast(evt);
                                }
                                // Se o card não existe no Kanban atual, dispara atualização do quadro
                                if (evt.ticket_id && !document.getElementById('kanban-ticket-' + evt.ticket_id)) {
                                    try {
                                        window.dispatchEvent(new CustomEvent('glpi:reload_kanban', { detail: evt }));
                                    } catch (e) {}
                                }
                                // Propaga evento DOM para sincronização instantânea em tela (Kanban, painéis)
                                try {
                                    window.dispatchEvent(new CustomEvent('glpi:live_ticket_update', { detail: evt }));
                                } catch (e) {}
                            });
                        }

                        // Reconciliação imediata de todos os cards no Kanban do usuário
                        if (data.active_tickets) {
                            try {
                                if (typeof window.syncKanbanTickets === 'function') {
                                    window.syncKanbanTickets(data.active_tickets);
                                }
                            } catch (errSync) {
                                console.warn('[GLPI Live Kanban Sync] Error:', errSync);
                            }
                        }

                        // Atualiza banner de chamados em andamento (se presente)
                        if (data.active_incidents && data.active_incidents.length > 0) {
                            renderActiveIncidentsFeed(data.active_incidents);
                        }
                    }
                } catch (e) {
                    console.warn('[GLPI Live Notif] Parse error:', e);
                }
            }
        };

        xhr.onerror = function() {
            isPolling = false;
        };

        xhr.send();
    }

    // Inicia verificação quando o DOM carregar
    function triggerBackgroundCron() {
        var img1 = new Image();
        img1.src = getRootDoc() + '/front/cron.php?task=mailgate&t=' + Date.now();
    }

    function init() {
        injectStyles();
        // Primeira verificação após 800ms
        setTimeout(checkLiveNotifications, 800);
        setTimeout(triggerBackgroundCron, 1000);
        // Polling contínuo rápido a cada 2.5 segundos para propagação simultânea imediata
        setInterval(checkLiveNotifications, 2500);

        // Auto-trigger silencioso para o cron do GLPI processar novos e-mails e fila de envio continuamente a cada 5 segundos
        setInterval(triggerBackgroundCron, 5000);

        // Dispara verificação imediata ao alternar de volta para a aba
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden) {
                checkLiveNotifications();
                triggerBackgroundCron();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
