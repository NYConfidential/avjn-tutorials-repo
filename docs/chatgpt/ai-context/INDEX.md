# AVJN repository knowledge index

Analyzed source baseline: `414bbf05bd60abb0ef5b9cc7d58253c33e07a86e` (dev).
Scope: selected architectural entry points, contracts, repository tree and existing guides; not an exhaustive source audit.

Use this routing table after reading [PROJECT-INSTRUCTIONS.md](PROJECT-INSTRUCTIONS.md), the authoritative entry point for Chat, Work and Codex. Read only the rows relevant to the assignment. Use the GitHub connection and explicitly specify the target branch.

| Task | Read next |
| --- | --- |
| Architecture and integration | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Find implementation files | [SOURCE-CODE-MAP.md](SOURCE-CODE-MAP.md) |
| Tutorial planning, implementation or resuming a checkpoint | [TUTORIAL-PLAYBOOK.md](TUTORIAL-PLAYBOOK.md), then the assigned tutorial’s plan and checkpoint |
| Tutorial metrics, coverage, snapshots or completion reports | [TUTORIAL-PLAYBOOK.md](TUTORIAL-PLAYBOOK.md) and [tooling configuration](../../../avjn-tutorials/docs/tutorial-development.json) |
| Tutorial JSON, assessment or visual changes | [DATA-CONTRACTS.md](DATA-CONTRACTS.md) and the applicable parts of the [content guide](../../../avjn-tutorials/docs/CONTENT-GUIDE.md) |
| React V2 or TypeScript curriculum targets or progress | [Implementation roadmap](../../react-v2/T01-Implementation-Roadmap.md), with the [T01 baseline](../../react-v2/T01-Content-Baseline.md) for accounting questions |
| Git, validation, deployment or status | [DEVELOPMENT-STATE.md](DEVELOPMENT-STATE.md) |

Supporting repository guidance: [root CLAUDE.md](../../../CLAUDE.md), [app rules](../../../avjn-tutorials/CLAUDE.md), [content guide](../../../avjn-tutorials/docs/CONTENT-GUIDE.md), [tutorial rules](../../../avjn-tutorials/docs/tutorial-rules.json), [component tags](../../../avjn-tutorials/docs/component-tags.md).

## Retrieval and maintenance

1. Check the current target ref and compare relevant paths against the recorded baseline. A different SHA alone does not invalidate every document.
2. Read only the relevant document and affected source files. Live code, active instructions and explicit user authorization take precedence.
3. Update affected knowledge documents in an authorized change when architecture, contracts, workflow or navigation changes. Record the source revision reviewed and note any uncertainty. Do not advance the shared baseline for a partial review without identifying which documents were verified.
4. Do not store credentials, private runtime data, or full copies of code. Do not trigger a deployment solely to refresh knowledge unless authorized.
5. Do not assume feature-branch content is present on dev. Check refs separately.

Targeted documentation synchronization at `41a0dd78555a61fdbdcb3ca95a083f7128fbc6b1`: reviewed tutorial registry/interface, example activation condition and workflow filters; updated corresponding manual notes. Other flagged inputs still require semantic review. The shared manual review baseline and generated sections remain unchanged.

For the full project instructions, see [PROJECT-INSTRUCTIONS.md](PROJECT-INSTRUCTIONS.md). Reference this directory on dev; no separate ChatGPT upload is required if the GitHub connection can read it.

<!-- BEGIN GENERATED AI CONTEXT -->
## Generated knowledge status

Manual review baseline: `414bbf05bd60abb0ef5b9cc7d58253c33e07a86e`.

**Semantic review required** — 46 changed input(s) since the manual baseline. Generated facts are current, but architectural/contract prose is not certified.

- `.github/workflows/ai-context.yml` — `29ce66bfb3025f9b24b0fff0e25f097645e37fbe`
- `.github/workflows/deploy.yml` — `63983b8dae5f08d8d4539e2cee11a72db9015c2d`
- `avjn-tutorials/docs/CONTENT-GUIDE.md` — `be3ac2191ee0eee6cd44795f9afec0e5f0fd43bf`
- `avjn-tutorials/docs/tutorial-development.json` — `b4113c0fdc58f6bfc5e37d66c219df770cbfd474`
- `avjn-tutorials/docs/tutorial-rules.json` — `a535056ac9267d2977419ec1a486efaa08bdd5c1`
- `avjn-tutorials/package-lock.json` — `7670d708934c0dc0e17e3ba793dc8eaff732b6be`
- `avjn-tutorials/package.json` — `48ae2342e87b448469961bfabb47a4bf89dec758`
- `avjn-tutorials/src/App.tsx` — `63c31d993f649d6bf4d4286cb2366485aa3b4a46`
- `avjn-tutorials/src/app/tutorials.json` — `c70fce90452aeb5b20bff7407e1537fe53507ee6`
- `avjn-tutorials/src/app/tutorials.ts` — `54688045cb201a52b43f4a4d6e7a63b2c2948cc6`
- `avjn-tutorials/src/components/BackBadge.tsx` — `50594018fbc30917851132da2574cec73c92ae20`
- `avjn-tutorials/src/features/bookmark/BookmarkLine.tsx` — `a7fe2ccda3db8eb8bd57c267ee0d82568b082b91`
- `avjn-tutorials/src/features/code/CodePanel.tsx` — `da9462c9135416581babcb9ced1c345c159e7c69`
- `avjn-tutorials/src/features/code/useShowBox.ts` — `d2f8ee1abfda1800e37141cc21e41eaee044bc3f`
- `avjn-tutorials/src/features/discuss/DiscussWithClaude.tsx` — `0eb63ca4e5670b2c48d35afa82f450f748332881`
- `avjn-tutorials/src/features/discuss/ai.ts` — `693e1f13c3017cc9ea09f2b61e1bc97426b15291`
- `avjn-tutorials/src/features/discuss/discuss.css` — `74005957cff24580cf128043aaa5e96d4bab079d`
- `avjn-tutorials/src/features/discuss/prompts.ts` — `02b8caf1fb546d757a1e1aba1dd1180ef560e54c`
- `avjn-tutorials/src/features/home/HomePage.tsx` — `416aa181cc1f8d730bc46a13aca3e6b60a6ab660`
- `avjn-tutorials/src/features/home/home.css` — `787f425b080f61199306e62055202bf28a46b997`
- `avjn-tutorials/src/features/home/useTutorialList.ts` — `9808d6e2cfe59bc837594b4b7b851acf704743f7`
- `avjn-tutorials/src/features/lessons/BackToTop.tsx` — `2555249564fefa24225f39e0bbb4211bf85c5ff2`
- `avjn-tutorials/src/features/lessons/LessonPage.tsx` — `58802c5ed963f7c157e0bbc65f01e50766d43187`
- `avjn-tutorials/src/features/lessons/RichText.tsx` — `3111630c7cc1286301008254572537516d2344fa`
- `avjn-tutorials/src/features/lessons/SubsectionView.tsx` — `5aaa06aca07b8a5a982cb7cf2694f5f9c8576193`
- `avjn-tutorials/src/features/lessons/TopicTypes.tsx` — `9f4e5e2db5438632a9f0311bb5fea01f43101ea1`
- `avjn-tutorials/src/features/lessons/TypeDescription.tsx` — `68b395e27288f1a4999e27b1b354d977c9a9f711`
- `avjn-tutorials/src/features/lessons/compact.css` — `e1c7b973320ae54232541cc90cbc7f6701dee274`
- `avjn-tutorials/src/features/navigation/history.ts` — `6883ab548d806de007a382a766dab636de01ae29`
- `avjn-tutorials/src/features/options/UpdateHistoryPanel.tsx` — `c5f42df5e051d7c539527de1eaf6f069622e33f1`
- `avjn-tutorials/src/features/outline/LevelLabel.tsx` — `cf9beeb54ffa6525632e21c6a0764ad23d38708e`
- `avjn-tutorials/src/features/outline/useModuleNumbers.ts` — `aa8c5a51f092f7977d8a344d82b09ccedc8d0b7d`
- `avjn-tutorials/src/features/refs/RefText.tsx` — `ab1e0fe5a666d20cb6982476e009b39a745f2c71`
- `avjn-tutorials/src/features/settings/lines.ts` — `b9fb6e61c6c419d464b217bc6320fa5c170bad0e`
- `avjn-tutorials/src/features/settings/themeBack.css` — `fd134d4a995f3afe9ab3352a79bf85888cc062a5`
- `avjn-tutorials/src/features/visuals/TutorialChart.tsx` — `be05b997d2a590865ccd3d4679a7105314c3a421`
- `avjn-tutorials/src/features/visuals/TutorialDiagram.tsx` — `d40a27ce1998547463898af695a54600625e8e8d`
- `avjn-tutorials/src/features/visuals/TutorialImage.tsx` — `59bd7c5131f1821f63c1378d586883754ac13dc4`
- `avjn-tutorials/src/features/visuals/TutorialTable.tsx` — `d6117a570936cb5f36f2bf892b87c1f89033e6fe`
- `avjn-tutorials/src/features/visuals/TutorialVisual.tsx` — `255d65f543223d152f03fc3747b9fc65f54b006e`
- `avjn-tutorials/src/features/visuals/VisualScroll.tsx` — `dd8695a865e3da7d7b23d41eb4d408b98258c1a6`
- `avjn-tutorials/src/features/visuals/visualModel.ts` — `61152309a932ca8a49527e2b2fabf673d435629d`
- `avjn-tutorials/src/features/visuals/visuals.css` — `1ad0180b4aeede9261f15666c2679c5896ac1766`
- `avjn-tutorials/src/features/warnings/Warnings.tsx` — `c58bdc1ad3b9ead2263a6066bf71d3412226f60b`
- `avjn-tutorials/src/features/warnings/warnings.css` — `1e51ddfd972d7b0fadfbaf6efc8a18000d1aa2dd`
- `avjn-tutorials/src/types/lesson.ts` — `4d52d5c7f0bf0f0d58f6c485ccc7dbeac4ca0679`

Run the refresh/check commands from the application directory. Generated sections are factual inventories, not semantic review. Only an authorized reviewer can advance the manual baseline after checking affected prose.
<!-- END GENERATED AI CONTEXT -->
