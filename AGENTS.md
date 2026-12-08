---
description: Regra obrigatória de design Apple Human Interface Guidelines para todo o projeto GLPI.
---

# Regra Obrigatória de Design — Apple HIG

Para **qualquer** tarefa envolvendo design, interface (UI/UX), CSS/SCSS, templates Twig, pop-ups, notificações, banners, alertas, modais, formulários, cards ou componentes visuais neste repositório:

1. **Leitura Obrigatória da Skill:** Antes de propor ou implementar qualquer alteração visual, você **DEVE** ler e seguir **regra por regra** a skill `.agents/skills/apple-hig-strict/SKILL.md` (baseada na documentação oficial `https://developer.apple.com/design/`).
2. **Conformidade Estrita:**
   - **Materiais / Liquid Glass:** Usar translucidez + blur + hairline especular apenas em camadas flutuantes (notificações, barras, popovers); nunca vidro-sobre-vidro; respeitar `prefers-reduced-transparency`.
   - **Notificações / Pop-ups:** Seguir estritamente a anatomia Apple HIG (ícone arredondado à esquerda, título Semibold em Sentence case + timestamp discreto à direita, subtítulo conciso, ação limpa). **Proibido** cabeçalho colorido pesado, **proibido** barra de contagem regressiva no rodapé, **proibido** ALL CAPS gritando, **proibido** moldura dupla herdada de CSS legado.
   - **Tipografia e Cor:** Família SF Pro (pesos 400/500/600/700), contraste >= 4.5:1, cores semânticas aplicadas com parcimônia, suporte a Light e Dark Mode.
   - **Geometria e Posicionamento:** Raios concêntricos, espaçamentos em múltiplos de 4px/8px, nunca obstruir o header ou o menu do usuário, respeitar `prefers-reduced-motion`.
