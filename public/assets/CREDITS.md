# Third-party assets (3D world)

All files are local copies so the demo does not depend on third-party CDNs.

| File | Source | Licence |
|---|---|---|
| characters/rpm-female.glb | TalkingHead by met4citizen, `avatars/brunette-t.glb` (Ready Player Me avatar), https://github.com/met4citizen/TalkingHead | CC BY-NC 4.0 (non-commercial use, attribution: Ready Player Me / TalkingHead) |
| characters/Xbot.glb | three.js examples, `examples/models/gltf/Xbot.glb` (Mixamo). Used only as the animation source (idle / walk / run), never rendered | Mixamo / Adobe, as redistributed with the three.js examples |
| hdri/hospital_room_1k.hdr | Poly Haven, "Hospital Room" HDRI, https://polyhaven.com/a/hospital_room | CC0 |
| models/potted_plant_02/*_lod.glb | Poly Haven, "Potted Plant 02", https://polyhaven.com/a/potted_plant_02 (decimated with glTF-Transform) | CC0 |
| models/wheelchair_01/*_lod.glb | Poly Haven, "Wheelchair 01", https://polyhaven.com/a/wheelchair_01 (decimated) | CC0 |
| models/korean_fire_extinguisher_01/*_lod.glb | Poly Haven, "Korean Fire Extinguisher 01", https://polyhaven.com/a/korean_fire_extinguisher_01 (decimated) | CC0 |
| models/wall_clock/ | Poly Haven, "Wall Clock", https://polyhaven.com/a/wall_clock | CC0 |
| models/plastic_monobloc_chair_01/ | Poly Haven, "Plastic Monobloc Chair 01", https://polyhaven.com/a/plastic_monobloc_chair_01 | CC0 |
| fonts/inter-*.woff, *.woff2 | Inter by Rasmus Andersson, via @fontsource/inter 5.0.18 | SIL Open Font License 1.1 |
| fonts/noto-devanagari-600.woff2 | Noto Sans Devanagari (Google), via @fontsource/noto-sans-devanagari 5.3.0 | SIL Open Font License 1.1 |

Everything else in the corridor and clinic room (walls, doors, signage, furniture,
textures for floor, ceiling, sky view, artwork, hair, dupatta, stethoscope) is
generated procedurally in code.

## Auscultation sounds (sounds/)

Trimmed to 8-10 s, mixed to mono, loudness-normalised and re-encoded as 64 kbps MP3 with ffmpeg.
The CC BY-SA clips stay under CC BY-SA (same licence as the source).

| File | Source | Author | Licence |
|---|---|---|---|
| sounds/normal-heart.mp3 | Wikimedia Commons, "Human heart beating at 61 bpm (Cc-by-3.0).ogg", https://commons.wikimedia.org/wiki/File:Human_heart_beating_at_61_bpm_(Cc-by-3.0).ogg | Benboncan (Freesound.org) | CC BY 3.0 |
| sounds/murmur-systolic.mp3 | Wikimedia Commons, "Ventricular Septal Defect.wav" (pansystolic murmur, 6-14 s segment), https://commons.wikimedia.org/wiki/File:Ventricular_Septal_Defect.wav | Emmadon3 (Emma Donnelly) | CC BY-SA 4.0 |
| sounds/crackles.mp3 | Wikimedia Commons, "Crackles pneumoniaO.ogg", https://commons.wikimedia.org/wiki/File:Crackles_pneumoniaO.ogg | James Heilman, MD | CC BY-SA 3.0 |
| sounds/wheeze.mp3 | Wikimedia Commons, "Wheeze2O noise reduced.ogg", https://commons.wikimedia.org/wiki/File:Wheeze2O_noise_reduced.ogg | James Heilman, MD; noise reduction by Natural Philo | CC BY-SA 3.0 |

No openly licensed recordings were found for diastolic murmur, S3 gallop, pericardial rub, normal
vesicular breathing, bronchial breathing or absent breath sounds. Those are synthesised at runtime with
the Web Audio API in `src/voice/auscultation.ts` (no files).
