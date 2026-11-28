# Other designs' opening films

Golden Stitch's film lives at the top of this folder (`build_template.py`, `render_invite.py`). Every other design
with a film (manifest `film: true`) gets its own folder here, named after the design's key, e.g. `films/rose-ribbon/`:

- `build.py`: run by Blender while the image is built; writes `template.blend` next to itself.
- `render.py`: run by Blender for each couple, with the same arguments as `render_invite.py`
  (`--initials= --names= --date= --venue= --out=`, optional `--music= --shaped=`), printing `[progress] <done> <total>`
  per frame; assets are found through the `ASSET_DIR` environment variable.

The website sends the design's key as `film` with each job; the renderer lists the films it has at `/health`.
