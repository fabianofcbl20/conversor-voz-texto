# Conversor Voz ↔ Texto - Professor Interativo de Português

Aplicativo web completo para conversão bidirecional entre voz e texto formal em português brasileiro, com **análise morfossintática completa**, correção gramatical automática e explicações pedagógicas detalhadas - como ter um professor de português ao seu lado!

## 🎓 Funcionalidades Pedagógicas

### Análise Gramatical Completa
O aplicativo funciona como um **professor interativo em tempo real**, oferecendo:

#### 📝 Correções Detalhadas
- **Identificação de erros**: Ortografia, pontuação, gramática, concordância e regência
- **Explicação didática**: Cada erro vem com uma explicação clara do porquê está errado
- **Comparação visual**: Texto errado vs. texto corrigido lado a lado
- **Estatísticas**: Resumo quantitativo dos erros por categoria

#### 🔤 Análise Morfológica (Classificação de Palavras)
Identifica e classifica **cada palavra** do texto:
- **Substantivos**: Comum, próprio, concreto, abstrato
- **Verbos**: Tempo, modo, pessoa, conjugação
- **Artigos**: Definido, indefinido, gênero, número
- **Preposições**: Essenciais e acidentais
- **Advérbios**: Modo, tempo, lugar, intensidade, etc.
- **Adjetivos**: Qualificadores e pátrios
- **Pronomes**: Pessoais, demonstrativos, possessivos, etc.
- **Conjunções**: Coordenativas e subordinativas
- **Numerais**: Cardinais, ordinais, multiplicativos
- **Interjeições**: Expressões emotivas

**Visualização interativa**: Cada palavra é destacada com uma cor específica. Passe o mouse para ver a classificação completa!

#### 🏗️ Análise Sintática (Estrutura das Frases)
Identifica e explica **cada elemento da oração**:
- **Sujeito**: Simples, composto, oculto, indeterminado
- **Predicado**: Verbal, nominal, verbo-nominal
- **Objeto Direto**: Complemento verbal sem preposição
- **Objeto Indireto**: Complemento verbal com preposição
- **Complemento Nominal**: Complemento de substantivo, adjetivo ou advérbio
- **Adjunto Adverbial**: Circunstâncias de tempo, lugar, modo, etc.
- **Adjunto Adnominal**: Determinantes do substantivo
- **Predicativo**: Do sujeito ou do objeto
- **Aposto**: Explicação ou especificação
- **Vocativo**: Chamamento

**Visualização interativa**: Cada parte da oração é destacada com cores diferentes. Clique para ver a explicação da função sintática!

### 📊 Painel de Estatísticas
- Total de erros encontrados
- Distribuição por tipo de erro
- Análise quantitativa da qualidade do texto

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
  - **Acadêmico**: Artigos e trabalhos científicos com linguagem formal
  - **Jurídico**: Documentos legais com terminologia técnica
  - **Corporativo**: Comunicação empresarial profissional
  - **Jornalístico**: Notícias e reportagens com clareza objetiva

### Visualização Interativa
- **Análise morfológica com cores**: Cada classe gramatical tem sua cor
- **Análise sintática com cores**: Cada função sintática tem sua cor
- **Legendas explicativas**: Passe o mouse para ver detalhes
- **Comparação lado a lado**: Textos original e corrigido em paralelo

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
- Use **Acadêmico** para trabalhos científicos e teses
- Use **Jurídico** para contratos e petições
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

### 4. Análise Manual de Texto
Se preferir digitar ou colar texto diretamente:
1. Digite ou cole o texto na área **"Texto Original"**
2. Clique em **"Analisar Texto"**

### 5. Explorar a Análise Gramatical

#### Aba "Correções"
- Veja todos os erros encontrados
- Leia as explicações pedagógicas
- Compare erro vs. correção

#### Aba "Morfologia"
- Veja o texto com palavras coloridas por classe gramatical
- Consulte a legenda de cores
- Passe o mouse sobre as palavras para ver detalhes
- Role a lista para ver todas as palavras classificadas

#### Aba "Sintaxe"
- Veja o texto com partes coloridas por função sintática
- Consulte a legenda de cores
- Passe o mouse sobre as partes para ver explicações
- Role a lista para ver todas as funções identificadas

### 6. Ouvir Texto
Clique no ícone de **alto-falante** (🔊) em qualquer área de texto para ouvir a síntese de voz.

### 7. Exportar
Clique em um dos botões de download:
- **Baixar TXT**: Para texto simples
- **Baixar PDF**: Para documento formatado
- **Baixar DOCX**: Para editar no Word

### 8. Acessar Histórico
Clique em **"Histórico"** no canto superior direito para:
- Ver todas as suas transcrições anteriores
- Carregar uma transcrição para revisão
- Excluir transcrições antigas

## 🎨 Interface

O aplicativo possui um design moderno com tema roxo/violeta, responsivo e otimizado para desktop e mobile.

### Cores do Tema
- **Primária**: Roxo vibrante (#8B5CF6)
- **Background**: Branco/cinza claro
- **Destaque**: Violeta

### Cores da Análise Morfológica
- 🔵 **Azul**: Substantivos
- 🔴 **Vermelho**: Verbos
- 🟢 **Verde**: Artigos
- 🟡 **Amarelo**: Preposições
- 🟣 **Roxo**: Advérbios
- 🩷 **Rosa**: Adjetivos
- 🟦 **Índigo**: Pronomes
- 🟧 **Laranja**: Conjunções
- 🟦 **Azul-petróleo**: Numerais
- 🔷 **Ciano**: Interjeições

### Cores da Análise Sintática
- 🔵 **Azul escuro**: Sujeito
- 🟢 **Verde escuro**: Predicado
- 🔴 **Vermelho escuro**: Objeto Direto
- 🟡 **Amarelo escuro**: Objeto Indireto
- 🟣 **Roxo escuro**: Complemento Nominal
- 🩷 **Rosa escuro**: Adjunto Adverbial
- 🟦 **Índigo escuro**: Adjunto Adnominal
- 🟧 **Laranja escuro**: Predicativo
- 🟦 **Azul-petróleo escuro**: Aposto
- 🔷 **Ciano escuro**: Vocativo

## 🔧 Tecnologias

### Backend
- **Node.js + Express**: Servidor web
- **tRPC**: Type-safe API
- **Drizzle ORM**: Banco de dados MySQL/TiDB
- **Whisper API**: Transcrição de áudio
- **LLM (Manus AI)**: Correção gramatical e análise morfossintática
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
- Análise morfossintática completa
- Identificação de múltiplos tipos de erros
- Exportação em TXT, PDF e DOCX
- Listagem de histórico
- Autenticação e logout

## 🔒 Segurança

- **Autenticação obrigatória**: Todas as funcionalidades requerem login
- **Dados privados**: Cada usuário acessa apenas suas próprias transcrições
- **Upload seguro**: Arquivos são validados e armazenados no S3
- **Sessões seguras**: Cookies HTTP-only e HTTPS

## 📝 Exemplos de Uso

### Exemplo 1: Aprender Gramática
1. Digite uma frase com erros propositais
2. Clique em "Analisar Texto"
3. Explore a aba "Correções" para entender os erros
4. Explore a aba "Morfologia" para aprender classes gramaticais
5. Explore a aba "Sintaxe" para entender a estrutura da frase

### Exemplo 2: Transcrever e Revisar Reunião
1. Grave a reunião no celular
2. Envie o arquivo MP3 no aplicativo
3. Escolha template **"Corporativo"**
4. Processe e obtenha ata formatada com análise gramatical
5. Exporte como PDF

### Exemplo 3: Revisar Artigo Acadêmico
1. Cole o texto do seu artigo
2. Escolha template **"Acadêmico"**
3. Analise as correções sugeridas
4. Estude os erros para melhorar sua escrita
5. Exporte como DOCX para edição final

### Exemplo 4: Preparar Documento Jurídico
1. Digite ou cole o texto preliminar
2. Escolha template **"Jurídico"**
3. Revise as correções formais e técnicas
4. Verifique a análise sintática para garantir clareza
5. Exporte como PDF

## 🎓 Dicas de Uso Pedagógico

1. **Use como ferramenta de aprendizado**: Não apenas corrija, mas entenda cada erro
2. **Explore as análises**: Passe tempo nas abas de Morfologia e Sintaxe
3. **Compare templates**: Veja como o mesmo texto é corrigido em diferentes contextos
4. **Pratique regularmente**: Use o aplicativo para revisar seus textos diariamente
5. **Consulte as explicações**: Cada erro tem uma explicação didática - leia com atenção!

## 🆘 Suporte

Para dúvidas, problemas ou sugestões, acesse: https://help.manus.im

---

**Desenvolvido com Manus AI** 🚀  
**Seu Professor de Português Interativo em Tempo Real** 📚
