# Task 002: iCloud Label Vendor App

- **Assigned Agent**: Grok
- **Target Files**:
  - `[NEW] /icloud-label/icloud_labeler.py`
  - `[NEW] /icloud-label/icloud_client.py`
  - `[NEW] /icloud-label/requirements.txt`
  - `[NEW] /icloud-label/.env.example`
  - `[NEW] /icloud-label/README.md`
  - `[NEW] /icloud-label/tests/test_labeler.py`
  - `[NEW] /icloud-label/tests/mocks/fake_icloud.py`
  - `[NEW] /icloud-label/tests/fixtures/photos.json`
- **Dependencies**: Task-001 (vendor folder contract + `vendors.manifest.json`)

---

## 📝 Implementation Progress

- [ ] **Setup & Verification**
  - [ ] Confirm Task-001 manifest `id: icloud-label` and `rootDir: icloud-label`
  - [ ] Review spec CLI flags, `ICloudPhotosClient`, and mock fixture
- [ ] **Development**
  - [ ] Write Mock client (`MockICloudPhotosClient` + `photos.json` fixture)
  - [ ] Implement CLI: date scan, album label, dry-run, optional download/EXIF
  - [ ] Add `.env.example` (no secrets) and README usage matching the spec
- [ ] **Testing**
  - [ ] Unit tests against the mock only (`--use-mock`, date `2024-05-20` → 2 photos)
  - [ ] Dry-run does not create albums; live mock add increments `addedCount`
- [ ] **Handover**
  - [ ] Test report + acceptance walkthrough

---

## ⚠️ Blockers & Notes

- Do not implement until `.agentic/records/phase-0-mvp/03-approval/sign-off.md` authorizes Task-002.
- Reference implementation exists at `/Users/alanchou/Desktop/workspace/icloud-label` (sibling repo). Port behavior; do not import that tree as a git submodule.
- Never log passwords, 2FA codes, or write `.env` into git.
