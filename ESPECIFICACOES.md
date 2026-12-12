# Especificações do Site — Cantinho da Ray

Documento de especificações funcionais, visuais e técnicas para o site pessoal interativo, reunindo uma estante de livros personalizável (inspirada no *Bookology*), leitura em formato de livro aberto, diário alimentar do dia, galeria de fotos diária, trilha sonora da Taylor Swift na top bar e uma navegação lateral preparada para crescer com novas seções.

---

## 1. Visão Geral e Identidade Visual

- **Objetivo:** Criar um refúgio pessoal, silencioso, clean e acolhedor para uma leitora tranquila que ama livros, Kindle e Taylor Swift — um espaço que transmita paz e dê vontade de voltar todos os dias.
- **Atmosfera & Paleta (Modo Claro):**
  - Inspiração em papel de livro, e-ink do Kindle e a calma literária da era *folklore / evermore*.
  - Fundo claro em linho/papel suave (`#F9F7F2`), superfícies em off-white quente (`#F2EFE8` e `#FFFFFF`), tipografia em carvão suave (`#24211E`), detalhes em verde sálvia (`#5B6B5C`) e cedro/linho (`#8C6A5A`).
  - Tipografia literária limpa: serifa clássica de livro (*EB Garamond*) nos títulos e páginas abertas, combinada com sans-serif leve e serena (*Karla*) na interface.
  - Escolha de acabamento da estante (ex.: madeira escura como na referência do *Bookology*, carvalho claro, nogueira quente ou branco giz).
- **Responsividade:** Totalmente adaptado para **desktop** e **mobile** (facilitando tirar fotos de lombadas de livros, comidas e momentos do dia direto do celular).

---

## 2. Estrutura de Navegação e Layout

### 2.1 Top Bar com Player da Taylor Swift
- Barra superior discreta e serena presente em todo o site.
- **Música ao entrar:** Tenta iniciar automaticamente uma playlist calma da Taylor Swift ao abrir o site (com ativação automática no primeiro clique caso o navegador bloqueie autoplay por política padrão).
- **Controles rápidos:** Botão de **Tocar / Pausar (desativar música)** com um clique, troca de faixa (*anterior / próxima*), exibição da música atual e controle de volume.
- Configurável via YouTube IFrame (streaming leve) ou arquivos `.mp3` locais em `public/audio/`.

### 2.2 Navbar Lateral (Sidebar)
- **Desktop:** Menu lateral fixo e limpo à esquerda (com opção de recolher/expandir).
- **Mobile:** Menu retrátil (drawer) acessível pela top bar.
- **Abas iniciais:**
  1. **Início** (Tela Inicial)
  2. **Estante de Livros**
  3. **O que comi hoje**
  4. **Galeria do Dia**
- **Extensibilidade (`+ Nova Seção`):**
  - Botão na navbar lateral para criar novas seções/abas quando desejar, escolhendo **nome**, **ícone** e **modelo** (*Notas & Diário*, *Lista / Desejos* ou *Galeria de Fotos*).
  - Estrutura modular no código para facilitar a adição de novas abas customizadas no futuro.

### 2.3 Tela Inicial (Home)
- Saudação calma e personalizada com a data atual e uma frase literária suave.
- **Resumo do dia:** Livro em leitura atual (com destaque para formato *Kindle* ou *Físico*), refeições registradas hoje e últimas fotos do dia.
- **Atalhos rápidos:** Acesso direto para adicionar um livro, registrar uma refeição ou subir uma foto do dia.

---

## 3. Funcionalidades por Aba

### 3.1 Estante de Livros Interativa *(inspirada no Bookology + visão de livro aberto)*
- **Visual de Estante Realista:**
  - Múltiplas prateleiras (com opção de adicionar ou remover prateleiras e trocar o acabamento da madeira).
  - Lombadas realistas com variações naturais de altura, espessura e cor.
- **Mover Livros e Itens (Drag & Drop):**
  - Modo **Organizar / Concluir** permitindo arrastar e soltar livros e decorações livremente na mesma prateleira ou entre prateleiras diferentes.
- **Adicionar Livros (2 formas):**
  1. **Scanner / Foto da Lombada (4 cantos):**
     - Guia pontilhada para enquadrar a lombada (câmera ou galeria).
     - **Ajuste de 4 cantos (correção de perspectiva):** arrastar os 4 pontos nos cantos da lombada com opções *"Tirar novamente"* e *"Confirmar área"*, gerando a imagem retinha via Canvas homográfico.
  2. **Criação Manual:**
     - Lombada personalizada escolhendo título, autor, cor do tecido/capa, formato (**Kindle** ou **Físico**), altura e espessura.
- **Detalhes como um Livro Aberto:**
  - Ao clicar em qualquer livro na estante, ele se abre **como um livro físico de duas páginas** (página esquerda com ficha literária, status *Lendo / Lido / Quero ler*, formato Kindle/Físico, avaliação em estrelas e datas; página direita com anotações pessoais e citações/trechos favoritos em papel pautado suave).
- **Itens Aleatórios / Decorações na Estante:**
  - Coleção de itens aconchegantes (caneca de estrelinhas, Kindle, plantinha, vela aromática, porta-retrato, xícara de chá, vinil, gatinho) + upload de imagem própria (PNG/adesivo).
  - Todos os itens podem ser movidos junto com os livros nas prateleiras.

### 3.2 O que comi hoje (Diário Alimentar)
- **Navegação por Data:** Abre no dia de hoje com seletor para consultar dias anteriores.
- **Registro de Refeições:** Categorias (*Café da manhã*, *Almoço*, *Lanche*, *Jantar*, *Docinho / Extra*), foto, título, horário, observação e avaliação.
- **Visualização:** Linha do tempo limpa e calma com os registros do dia.

### 3.3 Galeria de Fotos do Dia
- **Upload de Fotos:** Adicionar uma ou mais fotos com legenda e horário.
- **Organização por Data:** Visualização do dia atual, navegação por datas ou álbum completo.
- **Layout Visual:** Grade estilo editorial/Polaroid limpa com visualização ampliada (lightbox).

### 3.4 Dedicatória — De Lari para Ray & Easter Eggs de Natal
- **Aba "De Lari para Ray":** Página especial celebrando os **3 anos e 4 meses de namoro**, com carta dedicada e álbum de **fotinhas fixas no próprio site** (`public/nossas-fotos/` + `src/config/dedicationPhotos.ts`), sem depender do banco de dados.
- **Easter Eggs Sutis de Natal:**
  - Botão discreto de floco de neve na top bar e no rodapé para ativar uma neve suave e calma pela tela.
  - Contagem discreta de dias para o Natal no rodapé da tela inicial.
  - Itens natalinos na estante (**Pinheirinho de Natal** com luzinhas douradas e **Globo de Neve**).
  - Faixa *Christmas Tree Farm* da Taylor Swift incluída na playlist.

---

## 4. Arquitetura Técnica, API e Migrations

- **Frontend:** **Vite** + React + TypeScript + Tailwind CSS + Lucide Icons + `@dnd-kit`.
- **Camada de API Simples (`src/services/api.ts`):**
  - Conecta diretamente ao **Supabase** (`@supabase/supabase-js`) usando variáveis de ambiente (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) para persistência de dados e upload de fotos no Supabase Storage.
  - **Fallback local transparente:** Caso o `.env` do Supabase ainda não esteja configurado, o site funciona normalmente usando armazenamento local (`localStorage`/IndexedDB) com dados iniciais de exemplo para visualização imediata.
- **Banco de Dados e Migrations (`supabase/migrations/`):**
  - Migrations SQL versionadas em `supabase/migrations/` cobrindo todas as tabelas (`shelves`, `shelf_items`, `meals`, `daily_photos`, `custom_sections`, `custom_section_entries`) e bucket de mídia (`ray-media`).
  - `supabase/config.toml`, scripts no `package.json` (`npm run db:push`, `npm run db:migrate`) e workflow de deploy (`.github/workflows/supabase-migrate.yml`) para que qualquer alteração no banco seja aplicada automaticamente no deploy.
