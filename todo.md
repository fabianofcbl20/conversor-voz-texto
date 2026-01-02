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
- [ ] Criar checkpoint final
- [x] Documentar uso do aplicativo
