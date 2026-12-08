---
name: apple-hig-strict
description: >-
  Skill obrigatória de design baseada à risca na documentação oficial do Apple Human Interface Guidelines
  (https://developer.apple.com/design/). Deve ser lida e seguida regra por regra em qualquer criação ou
  alteração de interface, pop-up, notificação, banner, alerta, formulário, card, layout, CSS ou componente visual.
---

# Apple Human Interface Guidelines (HIG) — Regra Estrita de Design

Baseado na documentação oficial da Apple ([developer.apple.com/design](https://developer.apple.com/design/)).
**Uso obrigatório:** Toda criação ou edição de UI neste projeto deve obedecer **regra por regra** às diretrizes abaixo.

---

## 1. Pilares Fundamentais (Foundations)

1. **Hierarquia (Hierarchy):** Controles, navegação e notificações ficam claramente elevados acima do conteúdo. Nunca deixe ornamentos competirem com a informação principal.
2. **Harmonia (Harmony):** Elementos visuais se adaptam ao contexto, ao tamanho de tela, ao Modo Escuro e às preferências de acessibilidade do sistema.
3. **Consistência (Consistency):** Padrões previsíveis de espaçamento, tipografia, cor semântica, raio de borda e interação em todas as telas.
4. **Primazia do Conteúdo (Content Primacy):** O conteúdo vem primeiro; remova bordas redundantes, faixas decorativas pesadas, badges repetidos e caixas dentro de caixas.

---

## 2. Materiais e Liquid Glass (Materials)

* **Camada Funcional vs. Camada de Conteúdo:**
  * Use **Liquid Glass / Material translúcido** (`backdrop-filter: blur(40px) saturate(190%)`, fundo translúcido de alta clareza e borda especular hairline `0.5px` / `1px`) **apenas em camadas flutuantes de controle, navegação e notificações** que ficam *acima* do conteúdo.
  * **Nunca** aplique Liquid Glass no fundo principal de conteúdo ou em tabelas densas.
* **Proibido Vidro-sobre-Vidro (No Glass-on-Glass):** Nunca empilhe múltiplos elementos translúcidos um sobre o outro (gera perda de contraste e ruído visual).
* **Borda Especular e Profundidade:**
  * Light Mode: fundo `rgba(255, 255, 255, 0.80)` a `0.86`, hairline externa `0.5px solid rgba(0, 0, 0, 0.08)`, brilho interno superior `inset 0 0.5px 0 rgba(255, 255, 255, 0.9)`, sombra ambiental suave em camadas (`0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04)`).
  * Dark Mode: fundo `rgba(38, 38, 42, 0.82)`, hairline externa `0.5px solid rgba(255, 255, 255, 0.14)`, brilho interno `inset 0 0.5px 0 rgba(255, 255, 255, 0.16)`.
* **Reduzir Transparência (`prefers-reduced-transparency: reduce`):** Deve fazer fallback automático para preenchimento sólido (`#FFFFFF` no claro, `#1C1C1E` no escuro).

---

## 3. Cor Semântica e Contraste (Color & Dark Mode)

* **Cores Semânticas, nunca hex aleatório:**
  * Texto primário (Label): `#1D1D1F` (Light) / `#F5F5F7` (Dark).
  * Texto secundário (Secondary Label): `rgba(60, 60, 67, 0.68)` (Light) / `rgba(235, 235, 245, 0.65)` (Dark).
  * Texto terciário (Timestamps / metadados): `rgba(60, 60, 67, 0.48)` (Light) / `rgba(235, 235, 245, 0.40)` (Dark).
  * Separadores: `rgba(60, 60, 67, 0.12)` (Light) / `rgba(84, 84, 88, 0.45)` (Dark).
  * Acento / Interativo: System Blue `#007AFF` (ou acento oficial da marca usado com parcimônia).
  * Semântica de estado: Vermelho `#FF3B30` (crítico/vencido), Laranja `#FF9500` (atenção/aviso), Verde `#34C759` (sucesso).
* **Uso Intencional da Cor:** A cor existe para comunicar interatividade ou estado crítico — **nunca** pinte cabeçalhos inteiros, bordas grossas ou fundos gritantes em notificações.
* **Harmonia Monocromática sobre Vidro:** Textos e ícones sobre materiais translúcidos devem manter contraste alto (mínimo **4.5:1** para texto normal, **3:1** para texto grande e ícones — WCAG AA / HIG Accessibility).

---

## 4. Tipografia (SF Pro & Escala Óptica)

* **Família:** `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`.
* **Tamanhos Ópticos:**
  * `SF Pro Text` para textos `<= 19px` (tracking ligeiramente aberto em tamanhos pequenos).
  * `SF Pro Display` para títulos `>= 20px` (tracking negativo sutil, ex.: `-0.02em`).
* **Pesos Permitidos:** Use exclusivamente **Regular (400)**, **Medium (500)**, **Semibold (600)** e **Bold (700)**.
  * **Proibido** usar pesos finos (`Ultralight 100`, `Thin 200`, `Light 300`) em texto funcional ou pequeno.
* **Tamanho Mínimo Legível:** Nunca menor que `11px` (`11pt`). Corpo padrão `14px–17px`; metadados/timestamps `12px–13px`.
* **Caixa de Texto:** Evite `ALL CAPS` gritando em títulos de notificação; prefira **Sentence case** (ex.: `5 contratos vencendo`, nunca `AVISO DE VENCIMENTO`).

---

## 5. Layout e Geometria Concêntrica (Layout)

* **Geometria Concêntrica (`R_interno = R_externo - padding`):**
  * Se um container tem `border-radius: 20px` e `padding: 12px`, elementos internos encostados na borda devem ter `border-radius: 8px–10px` (ou pílula `9999px` quando for botão cápsula), mantendo curvatura visualmente concêntrica.
* **Grid de 4pt / 8pt:** Espaçamentos e gaps devem ser múltiplos limpos (`4, 8, 12, 14, 16, 20, 24px`).
* **Alvos de Toque / Clique:** Controles interativos principais devem respeitar área mínima confortável (`32px–44px` de altura; `44x44pt` em touch/mobile).
* **Safe Areas e Não-Obstrução:** Elementos flutuantes (banners/notificações) **nunca** devem cobrir barras de navegação, menus do usuário ou controles críticos.

---

## 6. Notificações e Banners (Notifications — macOS / iOS HIG)

Regras estritas para notificações flutuantes (toast / banner):

1. **Anatomia Oficial Apple:**
   * **Esquerda:** Ícone quadrado arredondado do app/categoria (**38×38px**, `border-radius: 10px`), com profundidade sutil — nunca círculo genérico grande sem contexto.
   * **Centro (Hierarquia em 2–3 linhas curtas):**
     * **Linha 1:** Título conciso em **Semibold `14px`** (`#1D1D1F`) + timestamp discreto à direita em **Regular `12px`** (`rgba(60,60,67,0.5)` — ex.: `agora`).
     * **Linha 2:** Subtítulo/detalhe em **Regular `13px`** (ex.: nome do item + prazo, sem truncamento agressivo de informação crítica).
     * **Linha 3 (opcional):** Ação direta e silenciosa (link/botão secundário limpo, no máximo 1–2 ações verbais curtas como `Ver contratos`).
   * **Fechar (Dismiss):** Botão circular discreto (`22×22px`) no estilo macOS que aparece com suavidade no hover (ou sutil no canto superior), sem poluir o cabeçalho.
2. **O que é PROIBIDO em Notificações Apple HIG:**
   * **Proibido** faixa/cabeçalho colorido pesado (`header strip` amarelo/vermelho/azul).
   * **Proibido** barra de progresso/contagem regressiva (`progress bar`) no rodapé da notificação.
   * **Proibido** múltiplos badges/pills empilhados competindo com o título.
   * **Proibido** texto `ALL CAPS` com bolinha piscante chamativa.
   * **Proibido** usar notificação para erros críticos bloqueantes (erros críticos usam **Alert** modal).
   * **Proibido** herdar `padding` ou `border` de classes CSS genéricas de terceiros que criem molduras duplas.

---

## 7. Alertas e Popovers (Alerts & Popovers)

* **Alerts (Modais Críticos):** Apenas para ações destrutivas ou erros severos; título direto, texto curto, no máximo **2–3 botões** com verbos claros (`Excluir`, `Cancelar`), `OK` apenas para informativos. Nunca exibir alert modal no instante em que o app abre.
* **Popovers:** Apenas para tarefas contextuais rápidas ligadas a um botão; seta apontando para o gatilho; fecha ao clicar fora; nunca empilhar dois popovers; nunca usar popover para avisos críticos.

---

## 8. Movimento e Acessibilidade (Motion)

* **Curva Física Apple (Spring / Ease-Out):** Transições leves e rápidas (`280ms–380ms`, `cubic-bezier(0.22, 1, 0.36, 1)`), entrada suave deslizando poucos pixels (`translateY(-8px) scale(0.97)` → `translateY(0) scale(1)`).
* **Respeitar `prefers-reduced-motion: reduce`:** Desabilitar animações de deslocamento/escala, mantendo apenas fade instantâneo ou troca direta.

---

## 9. Checklist Obrigatório Antes de Finalizar Qualquer UI

- [ ] Aplica material correto (Liquid Glass apenas em camada flutuante; sem vidro-sobre-vidro)?
- [ ] Geometria concêntrica (`border-radius` externo vs interno) sem molduras duplas ou padding vazando?
- [ ] Tipografia SF Pro com pesos 400/500/600/700, sem ALL CAPS agressivo e sem texto `< 11px`?
- [ ] Contraste `>= 4.5:1` verificado em Light e Dark Mode?
- [ ] Sem faixas coloridas pesadas, sem barras de progresso em notificações, sem badges redundantes?
- [ ] Respeita `prefers-reduced-motion` e `prefers-reduced-transparency`?
- [ ] Não cobre barra de navegação nem menu do usuário?
