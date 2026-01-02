# Conversor Voz ↔ Texto

Aplicativo web completo para conversão bidirecional entre voz e texto formal em português brasileiro, com correção gramatical automática aplicando a norma culta da língua portuguesa.

## 🎯 Funcionalidades Principais

### Entrada de Áudio
- **Gravação de áudio no navegador**: Grave diretamente pelo microfone
- **Upload de arquivos**: Suporte para MP3, WAV, WEBM, OGG, M4A (até 16MB)
- **Drag-and-drop**: Interface intuitiva para envio de arquivos

### Transcrição e Correção
- **Transcrição automática**: Powered by Whisper API do Manus
- **Correção gramatical inteligente**: Usando LLM para aplicar norma culta PT-BR
- **Templates de formalidade**:
  - **Geral**: Norma culta padrão
  - **Acadêmico**: Artigos e trabalhos científicos
  - **Jurídico**: Documentos legais
  - **Corporativo**: Comunicação empresarial
  - **Jornalístico**: Notícias e reportagens

### Visualização e Comparação
- **Comparação visual de diferenças**: Destaque de alterações entre texto original e corrigido
- **Visualização lado a lado**: Textos original e corrigido em paralelo
- **Diff highlighting**: Remoções em vermelho, adições em verde

### Síntese de Voz
- **Text-to-Speech**: Ouça tanto o texto original quanto o corrigido
- **Voz em português brasileiro**: Usando Web Speech API do navegador

### Exportação
Exporte o texto corrigido em múltiplos formatos:
- **TXT**: Texto simples
- **PDF**: Documento formatado
- **DOCX**: Microsoft Word

### Histórico
- **Salvar transcrições**: Todas as transcrições são salvas automaticamente
- **Recuperar trabalhos anteriores**: Acesse seu histórico completo
- **Gerenciar transcrições**: Carregar ou excluir transcrições antigas

## 🚀 Como Usar

### 1. Fazer Login
Acesse o aplicativo e faça login com sua conta Manus.

### 2. Escolher Nível de Formalidade
Selecione o template adequado ao seu contexto:
- Use **Acadêmico** para trabalhos científicos
- Use **Jurídico** para documentos legais
- Use **Corporativo** para e-mails e relatórios empresariais
- Use **Jornalístico** para textos noticiosos
- Use **Geral** para qualquer outro contexto

### 3. Entrada de Áudio

#### Opção A: Gravar Áudio
1. Clique na aba **"Gravar"**
2. Clique em **"Gravar Áudio"**
3. Permita o acesso ao microfone
4. Fale claramente em português
5. Clique em **"Parar Gravação"** quando terminar
6. Clique em **"Processar Gravação"**

#### Opção B: Enviar Arquivo
1. Clique na aba **"Enviar Arquivo"**
2. Clique na área de upload ou arraste um arquivo
3. Selecione um arquivo de áudio (MP3, WAV, WEBM, OGG, M4A)
4. Clique em **"Processar Arquivo"**

### 4. Correção Manual (Opcional)
Se preferir digitar ou colar texto diretamente:
1. Digite ou cole o texto na área **"Texto Original"**
2. Clique em **"Corrigir Texto"**

### 5. Visualizar Resultados
- O texto original aparece à esquerda
- O texto corrigido aparece à direita
- A **comparação visual** mostra as diferenças destacadas

### 6. Ouvir Texto
Clique no ícone de **alto-falante** (🔊) em qualquer área de texto para ouvir a síntese de voz.

### 7. Exportar
Clique em um dos botões de download:
- **TXT**: Para texto simples
- **PDF**: Para documento formatado
- **DOCX**: Para editar no Word

### 8. Acessar Histórico
Clique em **"Histórico"** no canto superior direito para:
- Ver todas as suas transcrições anteriores
- Carregar uma transcrição para edição
- Excluir transcrições antigas

## 🎨 Interface

O aplicativo possui um design moderno com tema roxo/violeta, responsivo e otimizado para desktop e mobile.

### Cores do Tema
- **Primária**: Roxo vibrante (#8B5CF6)
- **Background**: Branco/cinza claro
- **Destaque**: Violeta

## 🔧 Tecnologias

### Backend
- **Node.js + Express**: Servidor web
- **tRPC**: Type-safe API
- **Drizzle ORM**: Banco de dados MySQL/TiDB
- **Whisper API**: Transcrição de áudio
- **LLM (Manus AI)**: Correção gramatical
- **PDFKit**: Geração de PDF
- **Docx**: Geração de DOCX

### Frontend
- **React 19**: Framework UI
- **Tailwind CSS 4**: Estilização
- **shadcn/ui**: Componentes
- **Web Speech API**: Síntese de voz
- **MediaRecorder API**: Gravação de áudio
- **diff**: Comparação de textos

## 📊 Limites

- **Tamanho máximo de arquivo**: 16MB
- **Formatos suportados**: MP3, WAV, WEBM, OGG, M4A
- **Idioma**: Português brasileiro (pt-BR)

## 🧪 Testes

O aplicativo inclui testes automatizados para todos os endpoints:

```bash
pnpm test
```

Testes incluem:
- Correção de texto com diferentes templates
- Exportação em TXT, PDF e DOCX
- Listagem de histórico
- Autenticação e logout

## 🔒 Segurança

- **Autenticação obrigatória**: Todas as funcionalidades requerem login
- **Dados privados**: Cada usuário acessa apenas suas próprias transcrições
- **Upload seguro**: Arquivos são validados e armazenados no S3
- **Sessões seguras**: Cookies HTTP-only e HTTPS

## 📝 Exemplos de Uso

### Exemplo 1: Transcrever Reunião
1. Grave a reunião no celular
2. Envie o arquivo MP3 no aplicativo
3. Escolha template **"Corporativo"**
4. Processe e obtenha ata formatada
5. Exporte como PDF

### Exemplo 2: Revisar Artigo Acadêmico
1. Grave a leitura do seu rascunho
2. Escolha template **"Acadêmico"**
3. Compare as correções sugeridas
4. Exporte como DOCX para edição final

### Exemplo 3: Preparar Documento Jurídico
1. Digite ou cole o texto preliminar
2. Escolha template **"Jurídico"**
3. Revise as correções formais
4. Exporte como PDF

## 🎓 Dicas de Uso

1. **Fale claramente**: Para melhores resultados na transcrição
2. **Ambiente silencioso**: Reduza ruído de fundo
3. **Escolha o template certo**: Cada contexto tem seu estilo
4. **Revise sempre**: A correção é automática, mas revisão humana é importante
5. **Use o histórico**: Mantenha registro de todas as suas transcrições

## 🆘 Suporte

Para dúvidas, problemas ou sugestões, acesse: https://help.manus.im

---

**Desenvolvido com Manus AI** 🚀
