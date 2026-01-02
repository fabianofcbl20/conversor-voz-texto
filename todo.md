# TODO - Conversor Voz ↔ Texto

## Funcionalidades Core
- [x] Implementar schema do banco de dados para transcrições
- [x] Criar endpoints tRPC para transcrição de áudio (Whisper API)
- [x] Criar endpoints tRPC para correção gramatical (LLM)
- [x] Criar endpoints tRPC para síntese de voz (text-to-speech)
- [x] Implementar histórico de transcrições com CRUD
- [x] Integrar gravação de áudio no navegador
- [x] Implementar upload de arquivos com drag-and-drop
- [x] Criar interface de visualização lado a lado (original vs corrigido)

## Exportação de Documentos
- [x] Implementar exportação em TXT
- [x] Implementar exportação em PDF
- [x] Implementar exportação em DOCX

## Funcionalidades Avançadas
- [x] Criar comparação visual de diferenças (diff highlighting)
- [x] Implementar templates de correção personalizados (acadêmico, jurídico, corporativo, jornalístico)
- [x] Adicionar seletor de nível de formalidade

## Interface e UX
- [x] Criar design roxo/violeta responsivo
- [x] Implementar abas de Gravar e Enviar Arquivo
- [x] Adicionar controles de reprodução de áudio
- [x] Implementar botões de ação (processar, limpar, baixar)
- [x] Adicionar indicadores de carregamento
- [x] Implementar notificações de sucesso/erro

## Testes
- [x] Criar testes vitest para endpoint de transcrição
- [x] Criar testes vitest para endpoint de correção
- [x] Criar testes vitest para endpoint de síntese de voz
- [x] Criar testes vitest para endpoints de exportação
- [x] Criar testes vitest para histórico

## Finalização
- [x] Verificar todas as funcionalidades funcionando
- [x] Criar checkpoint final
- [x] Documentar uso do aplicativo


## Funcionalidades Pedagógicas Interativas
- [x] Implementar análise morfossintática completa via LLM
- [x] Criar endpoint para identificar elementos da oração (sujeito, predicado, objetos, complementos)
- [x] Criar endpoint para classificação morfológica (substantivos, verbos, artigos, preposições, advérbios, locuções)
- [x] Implementar sistema de correções detalhadas com explicações
- [x] Criar visualização interativa com cores para cada elemento gramatical
- [x] Implementar comparação erro vs correção com explicações pedagógicas
- [x] Adicionar legendas de cores para elementos gramaticais
- [x] Criar painel de estatísticas de erros

## Tradução para Português
- [x] Traduzir todos os textos da interface para português brasileiro
- [x] Remover termos em inglês do código visível ao usuário
- [x] Atualizar placeholders e mensagens
- [x] Traduzir notificações e toasts
- [x] Atualizar labels de botões e campos

## Finalização Pedagógica
- [x] Testar análise gramatical completa
- [x] Verificar visualização interativa
- [x] Criar checkpoint da versão pedagógica


## Análise Morfológica Avançada (Nova Funcionalidade)
- [x] Criar endpoint para análise morfológica detalhada de frases
- [x] Implementar classificação de verbos (transitivo direto, transitivo indireto, intransitivo)
- [x] Identificar e classificar objetos diretos e indiretos
- [x] Gerar estrutura de diagrama morfológico
- [x] Criar componente visual de diagrama com ligações entre palavras
- [x] Adicionar aba "Análise Morfológica" na interface
- [x] Implementar regra D.E.C.A para preposições
- [x] Adicionar exemplos práticos de objetos diretos e indiretos
- [x] Testar análise morfológica avançada
- [x] Criar checkpoint final com análise morfológica


## Visualização Gráfica da Análise Morfológica (Nova Funcionalidade)
- [x] Criar componente de árvore sintática com ligações visuais
- [x] Implementar diagrama em árvore mostrando estrutura das frases
- [x] Adicionar cores para cada classe gramatical nas palavras
- [x] Criar visualização de objetos diretos e indiretos com setas
- [x] Implementar ligações visuais entre palavras e suas funções
- [x] Adicionar legendas de cores interativas
- [x] Criar diagrama de regra D.E.C.A visual
- [x] Testar visualização gráfica completa
- [x] Criar checkpoint final com visualização gráfica
