# PULSO 6.5 — THE NEXT FREQUENCY

## Objetivo
Evoluir a PULSO 6.0 sem substituir a arquitetura, apagar dados ou alterar o tema preto + verde-lima.

## Entregue nesta primeira camada
- PULSO Discover: atalhos por estilo e festival, com contagem calculada a partir do catálogo real carregado em `PULSO54.sets`.
- PULSO ID: resumo pessoal baseado exclusivamente no snapshot real da Cápsula Sonora (artista líder, minutos, sets e faixas registradas).
- Compartilhamento nativo do PULSO ID; quando indisponível, tenta copiar o texto.
- CSS responsivo, acessível e respeitando preferência por movimento reduzido.
- Camada aditiva: não migra nem escreve no banco de dados.

## Próximas etapas técnicas
1. Validar o deploy da 6.0 e os módulos existentes em produção.
2. Auditar RLS, tabelas e sincronização Supabase da Cápsula Sonora antes de qualquer alteração de esquema.
3. Consolidar o Discover com recomendações personalizadas e filtros reais.
4. Evoluir o player universal: fila, retomada, estado sincronizado e tratamento de YouTube/iOS.
5. Evoluir a agenda: fontes oficiais, atualização de datas e alertas configuráveis.
6. Completar o painel Intelligence com métricas agregadas e privacidade.
7. Preparar LØSI Originals como discografia e página de artista.
8. Testar mobile (iPhone/iPad/Android), acessibilidade, cache PWA, uploads e regressões.

## Limites conhecidos
- A identificação automática de músicas dentro de vídeos/set do YouTube depende de serviço externo e permissões; o navegador não consegue inferir a tracklist de forma confiável.
- O histórico cross-device depende de autenticação, configuração Supabase e políticas/tabelas corretas.
- Esta branch não altera a produção. Deploy e merge só depois de revisão e testes.
