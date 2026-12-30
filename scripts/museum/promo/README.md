# The museum's promo clips

Vertical clips (1080 x 1920, 60 a second, no sound) filmed inside the real museum (`themes/christmas-museum/v1`) for ads.
Everything runs on this computer, picture by picture on its own clock: nothing here is part of the website or changes it.

```bash
pip install opencv-python-headless numpy                      # once, for the entrance's layers
export NODE_PATH=$(npm root -g) LAYERS=/some/folder/layers    # Playwright; where the layers are
python3 scripts/museum/promo/layers.py "$LAYERS"              # the entrance's artwork by depth
sh scripts/museum/promo/photo.sh /some/folder                 # the sample photo for the painting: couple0.jpg
node scripts/museum/promo/promo.cjs 04_Painting out.mp4 --photo /some/folder/couple0.jpg --jobs 4
```

- `--draft`: small and quick, to judge the movement. `<folder> --stills 12` instead of a file: that many pictures (`--full`: at full size).
- `TMP_FRAMES`: where the pictures wait before they become a film (about 2 GB for a clip).
- Drawn at twice the size and made smaller (`--over 2`), H.264 at crf 12, a second of handle at both ends, no fades.

| File | What it is |
| --- | --- |
| `story.cjs`, `story.ts` | everything a couple can save, on one Instagram story picture (`node scripts/museum/promo/story.cjs out.png`) |
| `clips.ts` | the shots: which room, what happens when, where the camera is |
| `stage.ts` | the museum's stage on our clock, the camera, and `ORDER`: names, date, looks, words |
| `facade.ts`, `layers.py` | the entrance in depth: on the website the doors are a picture; here its own pixels are laid on the shapes they show |
| `ticket.tsx` | the website's own ticket (`Entrance.tsx`), its movements on our clock |
| `record.ts`, `promo.cjs`, `bench.cjs` | playing, saving, making the film |
| `survey.cjs` | stills of any room from anywhere, to plan a shot |

A new shot: look round with `survey.cjs`, add it to `CLIPS`, then `--stills`, `--draft`, and the film.
Scenes are the museum's own (`stage.glide`, `openGate`, `path`); only pauses are shortened. Keep it so: show nothing a customer can't get.
