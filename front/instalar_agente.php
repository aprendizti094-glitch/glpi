<?php

/**
 * Brago Distribuidora · Instalador Oficial do GLPI Agent (Inventário Automático)
 * URL: /front/instalar_agente.php
 */

$allowedTags = ['Brago-DF', 'Brago-GO', 'Brago-TO', 'Brago-MS'];
$tag = isset($_GET['tag']) && in_array($_GET['tag'], $allowedTags, true) ? $_GET['tag'] : 'Brago-DF';

$agentVersion = '1.21';
$msiUrl       = "https://github.com/glpi-project/glpi-agent/releases/download/{$agentVersion}/GLPI-Agent-{$agentVersion}-x64.msi";
$serverUrl    = 'https://chamado.bragodistribuidora.com.br/front/inventory.php';

if (isset($_GET['download']) && $_GET['download'] === 'bat') {
    $bat = implode("\r\n", [
        '@echo off',
        'chcp 65001 >nul',
        'title Instalador GLPI Agent - Brago Distribuidora (' . $tag . ')',
        '',
        ':: Verifica permissao de Administrador e solicita elevacao (UAC) se necessario',
        'net session >nul 2>&1',
        'if %errorLevel% neq 0 (',
        '    echo Solicitando permissao de Administrador...',
        '    powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath \'%~f0\' -Verb RunAs"',
        '    exit /b',
        ')',
        '',
        'echo ============================================================',
        'echo   Brago Distribuidora - Inventario Automatico GLPI (' . $tag . ')',
        'echo ============================================================',
        'echo.',
        'set "MSI_URL=' . $msiUrl . '"',
        'set "MSI_FILE=%TEMP%\GLPI-Agent-' . $agentVersion . '-x64.msi"',
        'set "SERVER_URL=' . $serverUrl . '"',
        'set "BRANCH_TAG=' . $tag . '"',
        '',
        'echo [1/3] Baixando GLPI Agent v' . $agentVersion . ' oficial...',
        'powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri \'%MSI_URL%\' -OutFile \'%MSI_FILE%\' -UseBasicParsing"',
        'if not exist "%MSI_FILE%" (',
        '    echo.',
        '    echo ERRO: Nao foi possivel baixar o instalador. Verifique a conexao com a internet.',
        '    pause',
        '    exit /b 1',
        ')',
        '',
        'echo [2/3] Instalando e configurando servico (aguarde)...',
        'msiexec /i "%MSI_FILE%" /qn /norestart SERVER="%SERVER_URL%" TAG="%BRANCH_TAG%" RUNNOW=1 ADD_FIREWALL_EXCEPTION=1 EXECMODE=1',
        'if %errorLevel% neq 0 (',
        '    echo.',
        '    echo AVISO: Codigo de retorno da instalacao: %errorLevel%',
        ')',
        '',
        'echo [3/3] Enviando inventario inicial para o GLPI...',
        'if exist "C:\Program Files\GLPI-Agent\glpi-agent.bat" (',
        '    call "C:\Program Files\GLPI-Agent\glpi-agent.bat" --force --server="%SERVER_URL%" --tag="%BRANCH_TAG%"',
        ')',
        'del /f /q "%MSI_FILE%" >nul 2>&1',
        '',
        'echo.',
        'echo ============================================================',
        'echo   Concluido! Computador inventariado no GLPI (' . $tag . ').',
        'echo ============================================================',
        'echo.',
        'pause',
        ''
    ]);

    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="Instalar_GLPI_Agent_' . $tag . '.bat"');
    header('Content-Length: ' . strlen($bat));
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo $bat;
    exit;
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>Inventário Automático · Brago TI</title>
    <link rel="shortcut icon" href="/pics/favicon.ico">
    <style>
        :root {
            --bg: #F5F5F7;
            --surface: #FFFFFF;
            --surface-2: #F5F5F7;
            --label: #1D1D1F;
            --label-2: rgba(60, 60, 67, 0.72);
            --label-3: rgba(60, 60, 67, 0.50);
            --sep: rgba(60, 60, 67, 0.12);
            --accent: #007AFF;
            --accent-hover: #0066D6;
            --green: #34C759;
            --shadow: 0 12px 32px rgba(0, 0, 0, 0.06), 0 2px 6px rgba(0, 0, 0, 0.03);
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --bg: #000000;
                --surface: #1C1C1E;
                --surface-2: #2C2C2E;
                --label: #F5F5F7;
                --label-2: rgba(235, 235, 245, 0.72);
                --label-3: rgba(235, 235, 245, 0.48);
                --sep: rgba(255, 255, 255, 0.12);
                --accent: #0A84FF;
                --accent-hover: #409CFF;
                --shadow: 0 18px 40px rgba(0, 0, 0, 0.50);
            }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif;
            -webkit-font-smoothing: antialiased;
            background: var(--bg);
            color: var(--label);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
        }
        .card {
            width: 100%;
            max-width: 560px;
            background: var(--surface);
            border: 0.5px solid var(--sep);
            border-radius: 22px;
            box-shadow: var(--shadow);
            padding: 28px;
        }
        .head {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 20px;
        }
        .app-icon {
            width: 48px;
            height: 48px;
            min-width: 48px;
            border-radius: 12px;
            background: linear-gradient(180deg, #0A84FF 0%, #007AFF 100%);
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.35), 0 4px 12px rgba(0, 122, 255, 0.28);
        }
        h1 {
            font-size: 20px;
            font-weight: 600;
            letter-spacing: -0.02em;
            line-height: 1.25;
        }
        .sub {
            font-size: 13.5px;
            color: var(--label-2);
            margin-top: 2px;
        }
        .section-label {
            font-size: 12px;
            font-weight: 600;
            color: var(--label-3);
            margin-bottom: 8px;
            display: block;
        }
        .segmented {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 4px;
            background: var(--surface-2);
            padding: 4px;
            border-radius: 12px;
            margin-bottom: 20px;
        }
        .seg-btn {
            border: none;
            background: transparent;
            color: var(--label-2);
            font-family: inherit;
            font-size: 13px;
            font-weight: 500;
            height: 36px;
            border-radius: 9px;
            cursor: pointer;
            transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
        }
        .seg-btn.is-active {
            background: var(--surface);
            color: var(--label);
            font-weight: 600;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10);
        }
        .primary-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            min-height: 46px;
            border-radius: 12px;
            background: var(--accent);
            color: #FFFFFF;
            font-size: 15px;
            font-weight: 600;
            text-decoration: none;
            transition: background 0.16s ease, transform 0.16s ease;
        }
        .primary-btn:hover { background: var(--accent-hover); transform: translateY(-0.5px); }
        .steps {
            margin-top: 22px;
            background: var(--surface-2);
            border-radius: 14px;
            padding: 14px 16px;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .step {
            display: flex;
            align-items: flex-start;
            gap: 10px;
            font-size: 13.5px;
            line-height: 1.4;
            color: var(--label-2);
        }
        .step-num {
            width: 22px;
            height: 22px;
            min-width: 22px;
            border-radius: 50%;
            background: var(--surface);
            border: 0.5px solid var(--sep);
            color: var(--label);
            font-size: 12px;
            font-weight: 600;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-top: 1px;
        }
        .step strong { color: var(--label); font-weight: 600; }
        .divider {
            height: 0.5px;
            background: var(--sep);
            margin: 20px 0 16px;
        }
        .code-wrap {
            background: var(--surface-2);
            border-radius: 12px;
            padding: 12px 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
        }
        code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 11.5px;
            color: var(--label-2);
            word-break: break-all;
            line-height: 1.4;
        }
        .copy-btn {
            flex-shrink: 0;
            border: 0.5px solid var(--sep);
            background: var(--surface);
            color: var(--accent);
            font-family: inherit;
            font-size: 12.5px;
            font-weight: 600;
            padding: 7px 12px;
            border-radius: 8px;
            cursor: pointer;
        }
        .foot {
            margin-top: 16px;
            font-size: 12px;
            color: var(--label-3);
            text-align: center;
        }
        @media (prefers-reduced-motion: reduce) {
            .primary-btn, .seg-btn { transition: none; }
            .primary-btn:hover { transform: none; }
        }
    </style>
</head>
<body>
    <main class="card">
        <header class="head">
            <div class="app-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="3"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
            <div>
                <h1>Inventário automático GLPI</h1>
                <p class="sub">Brago Distribuidora · GLPI Agent v<?php echo htmlspecialchars($agentVersion, ENT_QUOTES, 'UTF-8'); ?> (Windows 64-bit)</p>
            </div>
        </header>

        <span class="section-label">1. Selecione sua filial</span>
        <div class="segmented" role="tablist" aria-label="Filial">
            <?php foreach ($allowedTags as $t): ?>
                <button type="button" class="seg-btn <?php echo $t === $tag ? 'is-active' : ''; ?>" data-tag="<?php echo htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); ?>">
                    <?php echo htmlspecialchars(str_replace('Brago-', '', $t), ENT_QUOTES, 'UTF-8'); ?>
                </button>
            <?php endforeach; ?>
        </div>

        <a id="dlBtn" class="primary-btn" href="?download=bat&amp;tag=<?php echo urlencode($tag); ?>">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span id="dlLabel">Baixar instalador (<?php echo htmlspecialchars($tag, ENT_QUOTES, 'UTF-8'); ?>)</span>
        </a>

        <div class="steps">
            <div class="step"><span class="step-num">1</span><span>Clique em <strong>Baixar instalador</strong> acima para salvar o arquivo <code>.bat</code>.</span></div>
            <div class="step"><span class="step-num">2</span><span>Dê dois cliques no arquivo baixado e clique em <strong>Sim</strong> na janela de permissão do Windows.</span></div>
            <div class="step"><span class="step-num">3</span><span>Aguarde ~30 segundos até aparecer <strong>Concluído</strong> — o PC, monitores e softwares entram automaticamente no GLPI.</span></div>
        </div>

        <div class="divider"></div>
        <span class="section-label">Para a TI (PowerShell como Administrador / GPO)</span>
        <div class="code-wrap">
            <code id="psCmd"></code>
            <button type="button" class="copy-btn" id="copyBtn">Copiar</button>
        </div>

        <p class="foot">Servidor: chamado.bragodistribuidora.com.br · Atualização automática a cada 24h</p>
    </main>

    <script>
    (function() {
        var msiUrl = <?php echo json_encode($msiUrl); ?>;
        var serverUrl = <?php echo json_encode($serverUrl); ?>;
        var currentTag = <?php echo json_encode($tag); ?>;
        var dlBtn = document.getElementById('dlBtn');
        var dlLabel = document.getElementById('dlLabel');
        var psCmd = document.getElementById('psCmd');
        var copyBtn = document.getElementById('copyBtn');

        function updateTag(t) {
            currentTag = t;
            dlBtn.href = '?download=bat&tag=' + encodeURIComponent(t);
            dlLabel.textContent = 'Baixar instalador (' + t + ')';
            psCmd.textContent = '$f="$env:TEMP\\glpi-agent.msi"; Invoke-WebRequest "' + msiUrl + '" -OutFile $f; Start-Process msiexec.exe -Wait -ArgumentList "/i `"$f`" /qn /norestart SERVER=' + serverUrl + ' TAG=' + t + ' RUNNOW=1 ADD_FIREWALL_EXCEPTION=1 EXECMODE=1"';
        }

        document.querySelectorAll('.seg-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.seg-btn').forEach(function(b) { b.classList.remove('is-active'); });
                btn.classList.add('is-active');
                updateTag(btn.getAttribute('data-tag'));
            });
        });

        copyBtn.addEventListener('click', function() {
            navigator.clipboard.writeText(psCmd.textContent).then(function() {
                copyBtn.textContent = 'Copiado';
                setTimeout(function() { copyBtn.textContent = 'Copiar'; }, 2000);
            });
        });

        updateTag(currentTag);
    })();
    </script>
</body>
</html>
