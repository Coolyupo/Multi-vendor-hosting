# Phase 0 Specification: Multi-Vendor Hosting MVP

This spec is the contract for Phase 0. Agents must not invent parallel layouts, CLI flags, or mock shapes.

---

## 🎯 Phase Goals

Stand up the **multi-vendor hosting** repository so several AI coding agents can work in parallel, and host the first real vendor application.

- [ ] Register **Grok** as a first-class ACPS agent (config, `agent-sync`, auto-loaded rules), matching Claude / Codex / Antigravity / Kiro.
- [ ] Define a **vendor app contract**: each hosted product lives in its own top-level folder with a stable manifest, entrypoint, env example, and test command.
- [ ] Scaffold **`icloud-label/`** as vendor app `001`: a Python CLI that scans iCloud Photos for a calendar day and labels matching assets by creating/joining an album (optional local download + EXIF backup).
- [ ] Provide an **iCloud mock** so tests and other agents never need a live Apple ID.

Out of scope for Phase 0: multi-cloud deploy, a web UI, extra vendor apps, and writing real iCloud credentials into the repo.

---

## 🗺️ Architectural Changes

This repo is a **hosting standard**, not a Node application. `package.json` only drives ACPS tooling (`agent:sync`). Product code lives in vendor folders.

```text
multi-vendor-hosting/
├── .agentic/                  # ACPS phases, agent configs, records
├── .grok/rules/               # Auto-loaded Grok instructions
├── vendors.manifest.json      # Registry of hosted vendor apps
├── icloud-label/              # Vendor 001 — iCloud photo date labeler
│   ├── icloud_labeler.py      # CLI entrypoint
│   ├── icloud_client.py       # iCloud adapter (real vs mock)
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
├── AGENTS.md                  # Active Codex mount (when Codex is synced)
├── GROK.md                    # Active Grok mount (when Grok is synced)
└── package.json
```

### File Boundary Allocations

- `.agentic/config/grok/` , `.grok/rules/` , `.agentic/bin/agent-sync.js` , `.agentic/README.md` → Task-001 (Grok)
- `vendors.manifest.json` , `.gitignore` → Task-001 (Grok)
- `icloud-label/` (all files under this folder) → Task-002 (Grok)
- `.agentic/config/claude|codex|antigravity|kiro|generic/` → **owned by those agents**; Grok must not rewrite them except to mention Grok in shared docs (`.agentic/README.md` only)

---

## 🔌 API & Module Contracts (Parallel Key)

### Vendor registry (`vendors.manifest.json`)

```typescript
export type VendorLanguage = "python" | "node" | "go";

export interface VendorApp {
  id: string;                 // stable slug, e.g. "icloud-label"
  name: string;               // human title
  rootDir: string;            // repo-relative folder, e.g. "icloud-label"
  language: VendorLanguage;
  entrypoint: string;         // repo-relative path to the main program
  testCommand: string;        // command run from repository root
  envExample?: string;        // repo-relative path to .env.example
}

export interface VendorManifest {
  schemaVersion: 1;
  apps: VendorApp[];
}
```

Phase 0 seed value:

```json
{
  "schemaVersion": 1,
  "apps": [
    {
      "id": "icloud-label",
      "name": "iCloud Photo Date Scanner & Labeler",
      "rootDir": "icloud-label",
      "language": "python",
      "entrypoint": "icloud-label/icloud_labeler.py",
      "testCommand": "icloud-label/.venv/bin/python -m pytest icloud-label/tests",
      "envExample": "icloud-label/.env.example"
    }
  ]
}
```

### iCloud Label CLI

Entrypoint: `icloud-label/icloud_labeler.py`

| Flag | Required | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `-d, --date` | interactive if omitted | — | Capture date `YYYY-MM-DD` (also accepts `YYYY/MM/DD`) |
| `-l, --label` | no | the date string | iCloud album name to create or join |
| `-u, --username` | no | `ICLOUD_USERNAME` or prompt | Apple ID |
| `-p, --password` | no | `ICLOUD_PASSWORD` or prompt | Apple ID password (never log it) |
| `--download` | no | false | Download matches and write EXIF `ImageDescription` |
| `--output-dir` | no | `downloaded_photos` | Local download root (gitignored) |
| `--dry-run` | no | false | Scan only; do not create albums or add photos |
| `--use-mock` | no | false | Use the in-repo mock client (tests / demos) |

Exit codes: `0` success, `1` usage / auth / iCloud error.

### TypeScript / Data Interfaces

```typescript
export interface PhotoAsset {
  id: string;
  filename: string;
  created: string; // ISO-8601
}

export interface ICloudLabelRequest {
  date: string;          // YYYY-MM-DD
  label?: string;
  username?: string;
  password?: string;
  download?: boolean;
  outputDir?: string;
  dryRun?: boolean;
  useMock?: boolean;
}

export interface ICloudLabelResult {
  date: string;
  label: string;
  matchedCount: number;
  addedCount: number;    // 0 when dryRun is true
  photos: PhotoAsset[];
  dryRun: boolean;
  downloadedTo?: string;
}

export interface Album {
  name: string;
  addPhoto(photo: PhotoAsset): boolean;
}

export interface ICloudPhotosClient {
  accountName: string;
  listAllPhotos(): PhotoAsset[];
  getAlbum(name: string): Album | null;
  createAlbum(name: string): Album;
  download(photo: PhotoAsset): Uint8Array;
}
```

Python modules must implement the same shapes (TypedDict / Protocol is enough; no extra runtime framework).

### Mocking Protocol

- **Service Mock Path**: `icloud-label/tests/mocks/fake_icloud.py` (and importable as `icloud_client.MockICloudPhotosClient`)
- **Expected Mock Data** (`icloud-label/tests/fixtures/photos.json`):

```json
{
  "accountName": "mock-user",
  "photos": [
    {
      "id": "photo-2024-05-20-1",
      "filename": "IMG_0001.JPG",
      "created": "2024-05-20T04:15:00+00:00"
    },
    {
      "id": "photo-2024-05-20-2",
      "filename": "IMG_0002.JPG",
      "created": "2024-05-20T09:02:00+00:00"
    },
    {
      "id": "photo-2024-05-21-1",
      "filename": "IMG_0003.JPG",
      "created": "2024-05-21T11:00:00+00:00"
    }
  ]
}
```

- **Agent Action**: Any agent that needs “photos on 2024-05-20” must use this fixture and `--use-mock` / `MockICloudPhotosClient`. Do not call live `pyicloud` in tests.
- **Auth mock**: `MockICloudPhotosClient` never prompts, never reads `.env`, and never talks to Apple. 2FA paths are unit-tested only behind a fake that accepts code `000000`.

### Environment contract

`icloud-label/.env.example`:

```env
ICLOUD_USERNAME=
ICLOUD_PASSWORD=
```

Real `.env` is gitignored. Credentials may only be supplied via env, CLI, or interactive prompt.

---

## 📋 Task Breakdown & Agents Assignment

| Task ID | Component / Scope | Primary Agent | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | Grok ACPS bootstrap, vendor manifest, gitignore, auto-loaded rules | Grok | In progress | None |
| `task-002` | `icloud-label` Python CLI, mock client, tests, README | Grok | Pending | `task-001` (manifest + folder contract) |

Application code for `task-002` starts only after user sign-off in `.agentic/records/phase-0-mvp/03-approval/sign-off.md`.
