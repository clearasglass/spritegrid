# spritegrid

Turn a regular sprite sheet into JSON rectangles from the command line.
Supply the sheet dimensions and the size of one frame in pixels. The tool
needs only Node.js 22 or newer and never opens the image.

```sh
node spritegrid.mjs --image 74x38 --cell 16x16 --margin 2 --gap 2 --count 6
```

This sheet fits four columns and two rows. The first six frames are occupied.
Frame 4 starts the second row, so its entry in the `frames` array is

```json
{"index":4,"x":2,"y":20,"width":16,"height":16}
```

Coordinates start at the top left. Frames are numbered from zero, left to
right, then top to bottom. The JSON also includes `image.width`, `image.height`,
`columns` and `rows`. The grid dimensions describe the full sheet even when
`--count` skips unused frames at the end.

| Option | Meaning |
| --- | --- |
| `--image WxH` | Full sheet size, including any border |
| `--cell WxH` | Width and height of one frame, excluding spacing |
| `--margin PX` | Border reserved on all four sides, default 0 |
| `--gap PX` | Space between adjacent rows and columns, default 0 |
| `--count N` | Positive number of frames, defaults to all complete cells |

All sizes use whole pixels. Partial cells along the right or bottom edge
are ignored. Invalid input exits with status 1 and writes errors to stderr.
Redirect stdout to save the atlas, for example `node spritegrid.mjs --image 128x32 --cell 32x32 > atlas.json`.

Run the tests with `node --test`.
