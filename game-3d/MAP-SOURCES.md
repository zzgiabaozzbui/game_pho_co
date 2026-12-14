# Geographic source and quality audit

## Dataset and licensing

The map geometry is derived from **© OpenStreetMap contributors**, available under the **Open Database License (ODbL 1.0)**. This notice and license apply to the raw OSM snapshot and derived geographic datasets; they do not assert a license for unrelated application code.

- Attribution/license: https://www.openstreetmap.org/copyright
- ODbL terms: https://opendatacommons.org/licenses/odbl/1-0/
- Live map: https://www.openstreetmap.org/#map=16/21.0328/105.8490
- Retrieval endpoint: `https://overpass-api.de/api/interpreter`
- Snapshot fetched: **2026-11-12T04:23:20.320Z** (11:23 ICT).
- OSM base timestamp: **2026-11-12T04:21:46Z**.
- Raw SHA-256: `2b16711ebda39a165aa4a2d6f9ef14acd2c718744e13854732196fa991f5995d`.
- Query bounds, `[west,south,east,north]`: `[105.839,21.0205,105.859,21.045]`.

Keep a visible **© OpenStreetMap contributors** credit in the interactive map, linked to the copyright page. Redistribute this notice with the datasets. The unmodified source is shipped at `public/data/osm-source.json`; the full query, endpoint, timestamp, hash and quality counts also live in `src/map-data.json.source`. No map tiles or paid service were used. Runtime does not call Overpass.

## Reproduction

From `game-3d`:

```powershell
node scripts/fetch-map.mjs --reuse
```

This rebuilds both normalized JSON files from the included snapshot, with no network access. To explicitly refresh the bounded snapshot, omit `--reuse`; that makes one Overpass POST, with no automatic retry loop. Respect the public service and do not run refresh on each build or page view. Nonzero exit signals missing, disconnected, outside-bound or collocated stations. Overpass errors and partial-response remarks are rejected.

## Geometry conventions

- WGS84 coordinate pairs are always `[longitude, latitude]` in degrees.
- Roads retain numeric OSM way IDs, ordered node IDs, aligned coordinates and original tags. Common nodes express topology; geometry intersections alone do not establish connectivity, preserving bridges and layers.
- `walkable` is a conservative static game filter: explicit `foot=no/private`, forbidden general access, motorway/trunk and construction/proposed segments are excluded unless explicit pedestrian permission overrides general restrictions. It does not evaluate timed restrictions, gates or current conditions. It is not a real-world navigation guarantee.
- Buildings and water have closed exterior `coordinates` and `holes`. Multipolygon outer/inner way fragments are stitched at exact endpoints; relation members are not duplicated as separate surfaces.
- Building `height` and `levels` are OSM numeric tags when present; missing values remain `null`. **Only 248 of 13,984 footprints have height or levels.** Rendering default heights must be described as estimated, not surveyed architecture.
- Named landmark way/relation points are bounding-box centers, not certified entrances. Node points retain exact OSM coordinates.
- Some ways or multipolygons cross query bounds and retain their full shape. In particular Hồ Trúc Bạch extends north/west; renderers may clip/cull outside the playable bounds. No fabricated roads, footprints, water or vegetation are added by this pipeline.

## Station placement

All 36 content slugs match actual named, walkable OSM roads. Matching uses strict Vietnamese `đ` preservation (`normalizeStrict`) on the first pass and prioritizes street ways (`Phố`/`Đường`) over alley ways (`Ngõ`/service ways) so `Phố Hàng Đậu` (`hang-dau`) matches **Phố Hàng Đậu** (`way/37449529`, node `324286168`) rather than `Ngõ Hàng Đậu` or `Phố Hàng Dầu`. `Hàng Hành` matches **Ngõ Hàng Hành**, OSM way **764854187**, whose `name:en` is `Hang Hanh Street`.

For a street split into multiple ways, the longest matching way is chosen and the existing topology node at/after its distance midpoint is used. This is a game station on the named road, **not a claimed real check-in installation or partner venue**. `station-locations.json` records the selected way/node, source name and all matched way IDs for independent inspection.

## Verified snapshot audit

| Check | Result |
| --- | --- |
| Road ways | 3,883 |
| Walkable road ways | 3,666 |
| Closed building polygons | 13,984 |
| Water polygons | 16 |
| Named landmarks | 602 |
| Matched stations | 36 / 36 |
| Stations outside bounds | 0 |
| Stations sharing a node | 0 |
| Stations unreachable from Hàng Bạc in static walking graph | 0 |
| Walking graph nodes | 11,418 |
| Nodes in Hàng Bạc connected component | 11,240 |

The topology audit is unweighted breadth-first reachability over pedestrian-eligible ways; walking ignores motor-vehicle oneway restrictions. It establishes virtual connectivity, not opening hours or physical access.

**Hoàn Kiếm** uses real multipolygon [relation 198437](https://www.openstreetmap.org/relation/198437): 119 exterior vertices and two island holes. Important verified source features include [Đền Ngọc Sơn](https://www.openstreetmap.org/way/178995262), [Tháp Rùa](https://www.openstreetmap.org/way/178995269), [Ô Quan Chưởng](https://www.openstreetmap.org/way/700627452), [Đình Kim Ngân](https://www.openstreetmap.org/way/700840685), [Đền Bạch Mã](https://www.openstreetmap.org/way/700840711), and [Cầu Thê Húc](https://www.openstreetmap.org/way/9566542).

OSM is community-maintained and can contain omissions or errors. The content stories/questions remain separately inherited from the project seed and were not historically verified by this geographic import.
