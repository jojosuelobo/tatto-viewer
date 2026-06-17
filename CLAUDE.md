# Tatto Viewer

Aplicativo pessoal para visualizar e posicionar tatuagens sobre um manequim 3D antes de ir ao estúdio. O fluxo é simples: sobe a arte em PNG, clica no corpo do manequim para posicioná-la, ajusta tamanho e rotação com handles on-canvas, e gera um link compartilhável para enviar ao tatuador.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Renderização 3D | React Three Fiber + `@react-three/drei` + Three.js 0.184 |
| Estado do editor | Zustand |
| Banco de dados | SQLite via Prisma 7 + driver adapter `@prisma/adapter-better-sqlite3` |
| Estilização | Tailwind CSS 4 |
| Deploy | Docker (standalone build) + Docker Compose |

## Arquitetura

```
app/
  page.tsx                      # editor principal (client component via <Editor />)
  share/[id]/page.tsx           # visualização pública somente leitura
  api/arts/route.ts             # GET lista artes / POST upload PNG
  api/arts/[id]/route.ts        # DELETE arte
  api/uploads/[filename]/route.ts # serve arquivos PNG do disco
  api/share/route.ts            # POST cria share com placements
  api/share/[id]/route.ts       # GET share + placements (página pública)

components/
  canvas/
    Mannequin.tsx               # manequim procedural com primitivas Three.js
    PlacedDecal.tsx             # DecalGeometry + handles de mover/resize/rotate
    Viewer3D.tsx                # <Canvas> com câmera, luzes e OrbitControls
    EditorCanvas.tsx            # wrapper do canvas com lógica de click-to-place
    body-meshes-context.tsx     # contexto com refs das meshes para raycast

  ArtList.tsx                   # grid de cards das artes enviadas
  ArtUploader.tsx               # botão de upload
  SharePanel.tsx                # painel direito + botão compartilhar
  Editor.tsx                    # layout de 3 colunas (lista | canvas | painel)
  ShareViewer.tsx               # layout da página pública

lib/
  prisma.ts                     # singleton do Prisma Client com driver adapter
  store.ts                      # zustand store (artes, placements, arte selecionada)
  decal.ts                      # matemática de orientação do decal (normal + rotação)
  storage.ts                    # UPLOADS_DIR e helper de caminho
  types.ts                      # interfaces TypeScript compartilhadas

prisma/schema.prisma            # modelos: TattooArt, Share, Placement
migrate.mjs                     # aplica schema SQLite na inicialização do container
```

## Como funciona o posicionamento

O manequim é construído com primitivas Three.js (esferas, cápsulas, cilindros) — sem asset GLB externo. Quando o usuário clica sobre o corpo, um raycast retorna o ponto de interseção e a normal da superfície. Com esses dados, `DecalGeometry` projeta a textura da arte sobre o mesh. O decal selecionado expõe handles (4 cantos para resize, 1 topo para rotação) implementados como meshes 3D que disparam `pointermove` global.

## Modelo de dados

```
TattooArt   id, filename, url, createdAt
Share       id, createdAt
Placement   id, shareId→Share, artId→TattooArt,
            posX/Y/Z, normX/Y/Z, rotation, width, height
```

Upload salvo em `data/uploads/<uuid>.png` (volume Docker). SQLite em `data/tatto.db`.

## Variáveis de ambiente

| Variável | Padrão (dev) | Produção |
|---|---|---|
| `DATABASE_URL` | `file:./prisma/dev.db` | `file:/app/data/tatto.db` |
| `UPLOADS_DIR` | `<cwd>/data/uploads` | `/app/data/uploads` |

## Desenvolvimento local

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy (Docker)

```bash
docker compose up --build -d   # expõe na porta 3002
docker compose logs web        # verificar startup
```

O container roda `migrate.mjs` antes de iniciar o servidor. Na primeira execução, cria o SQLite em branco no volume `tatto_data`. Uploads e banco persistem entre restarts.

## AGENTS.md

> This is NOT the Next.js you know — APIs, conventions, and file structure may differ from training data. Read `node_modules/next/dist/docs/` before writing any code.

- Route handlers em Next.js 16: `params` são `Promise` — sempre `await params` antes de acessar propriedades.
- Prisma 7 usa driver adapters; `datasource.url` fica em `prisma.config.ts`, não no `schema.prisma`.
- ESLint react-hooks strict: não mutar o retorno de hooks fora de callbacks (`useTexture` → usar `onLoad`), não ler `ref.current` fora de `useEffect`/`useCallback`.
