# Tooling capabilities and limitations

Verified in the cloud build container on 2026-12-08. "Verified" means exercised in this session; "available" means
the tool is present but was not exercised; "blocked" means present but not usable without user action.

## Runtime
| Item | Status | Evidence |
|---|---|---|
| Node 22.23, npm 10.9, pnpm 10.28 | Verified | `node -v` etc. |
| Python 3.13, Pillow 13, NumPy 2.5 | Verified | import check |
| 4 CPU cores, 15 GiB RAM, **no GPU** | Verified | `nproc`, `free`, `nvidia-smi` absent |
| Network: unrestricted outbound via proxy | Verified | apple.com pages load (HTTP 200) |

## Browser testing
| Item | Status | Notes |
|---|---|---|
| Playwright 1.63 + Chromium (headless) | Verified | Used for all reference captures |
| WebGL / WebGL2 | Verified, **software only** | Renderer: ANGLE → SwiftShader (CPU). Fine for correctness, not for frame-rate benchmarking |
| Video decode H.264 / VP9 / AV1 | Verified | `canPlayType` → "probably" for all three |
| Mobile testing | **Emulation only** | Viewport + touch + iOS UA in Chromium. No real iOS Safari / WebKit, no physical devices. All mobile evidence must be labelled "Chromium emulation" |
| Playwright WebKit | Not installed | Do not run `playwright install` (environment rule). Safari-specific behaviour is unverified |
| Performance profiling | Limited | Headless + software GL: timing numbers are not representative of user hardware |

## Image generation and editing
| Item | Status | Notes |
|---|---|---|
| Figma MCP `generate_image` | Available (not exercised) | Figma account authenticated (`whoami` OK) |
| Figma Weave (third-party image/video models, e.g. Veo) | **Blocked** | Account not linked to Weave. User must link at app.weavy.ai (Figma sign-in) |
| Adobe for Creativity — Firefly-backed edits (generative fill/expand, remove background, lens blur, effects, vectorize) | Available (not exercised) | Adobe account type `auth` (full account) |
| Adobe Stock search / licence + download | Available (not exercised) | Licensing may consume user's Stock entitlements — needs explicit user approval per asset |
| Adobe Fonts (search, kits) | Available | Kit creation writes to user's account — needs approval |
| ImageMagick 6.9, Pillow | Verified | Compositing, resizing, format conversion |
| Direct text-to-image generation inside this container | **Not available** | No local diffusion model, no GPU |

## Video production
| Item | Status | Notes |
|---|---|---|
| FFmpeg 6.1 (libx264, libx265, libvpx-vp9, libaom-av1, libsvtav1, libwebp) | Verified | Encoding of rendered frame sequences, poster frames, responsive variants |
| Browser-rendered motion → video (Playwright frame capture + FFmpeg) | Available | For custom animated compositions (Information, Side Quests) |
| Adobe video tools (render, resize, quick cut) | Available (not exercised) | Requires uploading source media to Adobe |
| AI video generation | **Blocked** | Only via Figma Weave, not linked |
| Real-world filmed footage | **Not available** | Must be supplied by user or licensed (Adobe Stock video) |

## 3D rendering
| Item | Status | Notes |
|---|---|---|
| Blender 5.3 as Python module (`bpy`, pip) | **Verified** | Cycles CPU render of a test scene succeeded (320×200, 16 spp, 0.96 s). Installed in a scratch venv; not part of the project. Suitable for photoreal book page-turn frame sequences (CPU-only → plan render budgets) |
| three.js 0.187 (npm) | Available | Real-time WebGL in the browser; headless verification uses SwiftShader |
| GPU path tracing | Not available | No GPU |

## Connected services
| Service | Status | Notes |
|---|---|---|
| GitHub `adamwilsondesign/profile` | Verified | **Repository visibility is PUBLIC.** See AGENTS.md hard rules |
| Vercel API (proxy-authenticated) | Available | Must **not** be used for public deployment. Private/protected previews only with user approval |
| Supplied screen recordings | **None found** | `/mnt/user-data/uploads` and attachments empty. See REFERENCE-REGISTRY |

## Consequences for the project
1. Mobile and Safari fidelity can only be verified in emulation; final sign-off needs a real-device pass by the user.
2. Photoreal book: Blender/Cycles pre-rendered image sequence is feasible here; real-time WebGL photorealism cannot be
   performance-verified without a GPU.
3. Cinematic hero video: no filmed footage and no AI video generation available. Options: licensed Adobe Stock video
   (needs approval), user-supplied footage, or a Blender-rendered cinematic sequence.
4. Reference screenshots must stay local because the repo is public.
