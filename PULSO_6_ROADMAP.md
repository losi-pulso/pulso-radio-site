# PULSO 6.0 — Plano de execução

## Direção
Reformulação completa da experiência PULSO RADIO × LØSI, preservando a identidade preta e verde-lima e mantendo compatibilidade com os dados, contas e recursos existentes.

## Princípios de entrega
- Não apagar nem recriar usuários, posts, sets, arquivos, playlists ou histórico.
- Não alterar políticas RLS, autenticação, permissões ou storage sem revisão específica e testes.
- Trabalhar em branch isolada; integrar à produção somente após validação funcional e visual.
- Atualizar módulos em etapas pequenas, com cache-busting e verificação de regressões.
- Manter compatibilidade com desktop, iOS, Android e PWA.

## Fases

### Fase 1 — Fundação e auditoria
- [x] Criar branch isolada `pulso-6.0-redesign`.
- [x] Mapear arquivos, módulos, navegação e dependências front-end.
- [x] Inspecionar tabelas, RLS e alertas de segurança/performance do Supabase.
- [x] Criar camada visual não destrutiva PULSO 6.0.
- [x] Corrigir canonical e URLs de compartilhamento para o domínio Cloudflare Pages.
- [x] Gerar prévia isolada no Cloudflare Pages (`https://pulso-6-0-redesign.pulso-radio-site.pages.dev`).
- [ ] Validar visualmente a prévia desktop e mobile em navegador real.
- [ ] Revisar alertas de segurança do Supabase sem alterar permissões por suposição.

### Fase 2 — Sistema visual e navegação
- [x] Tokens de cor, superfície, bordas, sombras, tipografia e raio.
- [x] Refinamento inicial de header, botões, cards, seções, player e painéis.
- [x] Reorganizar a home: hero, experiência personalizada, descoberta e atalhos rápidos.
- [x] Adicionar navegação por acesso rápido para Discover, festivais, Cápsula e LØSI Originals.
- [x] Aplicar acabamento premium ao painel administrativo e à Agenda.
- [x] Harmonizar estados ativos da navegação por seção.
- [x] Harmonizar menus desktop/mobile e estados ativos.
- [x] Revisar hierarquia e ordem das seções da página inicial.
- [ ] Padronizar estados vazios, loading, erro e sucesso.

### Fase 3 — Experiência musical
- [ ] Player universal: fila, retomada, troca de fonte e exclusividade de reprodução.
- [ ] Biblioteca: salvos, playlists, histórico e progresso sincronizado.
- [ ] Cápsula Sonora: artistas consolidados, sets individuais, períodos e retrospectiva.
- [ ] Discover: recomendações explicáveis e playlists automáticas.

### Fase 4 — Conteúdo e comunidade
- [ ] Festivais, arquivo de sets, DJs e perfis.
- [ ] LØSI Originals e uploads.
- [ ] Reels, Moments, publicações e interações.
- [ ] Agenda eletrônica e eventos salvos.

### Fase 5 — Administração, qualidade e lançamento
- [ ] Central de saúde: erros de player, links, uploads, catálogo e sincronização.
- [ ] Auditoria de segurança e performance; revisar RLS, funções SECURITY DEFINER e índices.
- [ ] Testes funcionais, responsivos, acessibilidade e regressão.
- [ ] Revisão final e integração na branch principal.
- [ ] Confirmar deploy Cloudflare e testar a versão publicada.

## Auditoria inicial — itens para revisão
- Supabase Security Advisor sinalizou funções SECURITY DEFINER executáveis por usuários não autenticados ou autenticados, proteção contra senhas vazadas desativada e tabelas com RLS sem políticas. Cada caso precisa ser entendido pelo fluxo real antes de qualquer mudança.
- Performance Advisor sinalizou chaves estrangeiras sem índice, chamadas auth em políticas RLS e políticas permissivas duplicadas.
- Não remover índices apenas por aparecerem como não utilizados; validar carga e consultas primeiro.

## Entregas técnicas atuais
- `pulso6.css`: sistema visual global premium.
- `pulso6-home.css`: atalhos rápidos, home e polimento do painel de saúde e agenda.
- `pulso6.js`: organização da home e acompanhamento da navegação por seção.
- `index.html`: carregamento dos módulos 6.0 e metadados do domínio oficial.

## Primeira entrega técnica
- `pulso6.css`: camada visual premium não destrutiva.
- `index.html`: carrega a camada visual, usa o domínio Cloudflare Pages como canonical e corrige metadados sociais.
- Branch: `pulso-6.0-redesign`.


## Atualização desta etapa — página inicial e agenda Brasil
- [x] Ordem da home: faixa de artistas → Além do Amanhecer → arquivo de festivais / Grandes Sessions.
- [x] Agenda nacional com 28 eventos e filtros por Santa Catarina, Sul, Sudeste, Nordeste e festivais.
- [x] Greenvalley e Surreal Park em Camboriú destacados como prioridade da curadoria.
- [x] Inclusão de eventos de SC, SP, MG, BA, RS e PA, com datas e links de referência.
- [x] Busca por evento, artista e cidade; salvar eventos e adicionar ao Google Agenda.
- [x] Atualização da identidade da Cápsula Sonora para o domínio oficial PULSO.
- [x] Validação sintática de JavaScript e balanceamento dos CSS desta etapa.
- [ ] Teste visual final em navegador real e validação de links/fluxos em desktop e celular.
