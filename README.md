# Banda Malice — Site Oficial

Site estático da banda Malice (rock de Brasília). Estruturado para evoluir de landing page para um site mais complexo no futuro.

## Estrutura

```
public/                 # Site publicável (Firebase Hosting)
  index.html            # Página principal
  css/
    fonts.css           # @font-face (Alfa Slab One, Barlow, Oswald)
    site.css            # Estilos globais, animações e responsivo
  js/
    app.js              # Lógica do componente (scroll reveal, parallax, formulário)
  assets/
    images/             # Fotos e capas
    fonts/              # Arquivos .woff2
    js/vendor/          # dc-runtime e image-slot (framework do protótipo)

scripts/
  unpack-bundle.js      # Extrai o index.html monolítico original
  build-site.js         # Gera public/ a partir do bundle desempacotado

entrega/                # Protótipo original (referência)
```

## Comandos

```bash
npm run build    # Gera a pasta public/
npm run serve    # Servidor local em http://localhost:3000
npm run deploy   # Build + deploy no Firebase Hosting
```

## Evolução futura

- **Novas páginas**: adicionar HTML em `public/` (ex.: `public/blog/`, `public/loja/`)
- **Componentes**: extrair seções do `index.html` para partials com um gerador estático (Eleventy, Astro, etc.)
- **Formulário**: conectar `js/app.js` a Formspree, Web3Forms ou backend próprio
- **CMS**: integrar conteúdo dinâmico via Firebase Firestore ou headless CMS

## Deploy

- **Firebase Hosting**: `npm run deploy`
- **GitHub**: repositório com CI opcional via GitHub Actions
