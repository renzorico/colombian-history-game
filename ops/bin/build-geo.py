#!/usr/bin/env python3
"""Build the small map layers the app needs from Natural Earth 10m GeoJSON (public domain).

Download first (about 60 MB, not committed):
  https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
  ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces, ne_10m_rivers_lake_centerlines

Usage:  python3 -I ops/bin/build-geo.py <natural-earth-dir> app/public/geo
Writes: land.geojson (Colombia + neighbours), departamentos.geojson, rios.geojson
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

COLOMBIA = "COL"
NEIGHBOURS = {"VEN", "ECU", "PER", "BRA", "PAN", "NIC", "CRI", "JAM", "HND"}
# Lon/lat box around Colombia, including San Andrés and the Amazon trapezium.
BBOX = (-84.0, -5.0, -65.0, 14.5)
COORDINATE_DECIMALS = 3
MAX_RIVER_SCALERANK = 7


def round_coordinates(value):
    if isinstance(value, float):
        return round(value, COORDINATE_DECIMALS)
    if isinstance(value, list):
        return [round_coordinates(item) for item in value]
    return value


def iter_points(coordinates):
    if coordinates and isinstance(coordinates[0], (int, float)):
        yield coordinates
        return
    for item in coordinates:
        yield from iter_points(item)


def touches_bbox(geometry: dict) -> bool:
    west, south, east, north = BBOX
    return any(
        west <= lon <= east and south <= lat <= north
        for lon, lat in iter_points(geometry["coordinates"])
    )


def feature(geometry: dict, properties: dict) -> dict:
    return {
        "type": "Feature",
        "properties": properties,
        "geometry": {
            "type": geometry["type"],
            "coordinates": round_coordinates(geometry["coordinates"]),
        },
    }


def load(path: Path) -> list[dict]:
    return json.loads(path.read_text(encoding="utf-8"))["features"]


def write(path: Path, features: list[dict]) -> None:
    path.write_text(
        json.dumps(
            {"type": "FeatureCollection", "features": features},
            ensure_ascii=False,
            separators=(",", ":"),
        ),
        encoding="utf-8",
    )
    print(f"{path.name}: {len(features)} features, {path.stat().st_size // 1024} KB")


def main() -> int:
    source_dir, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)

    land = [
        feature(
            f["geometry"],
            {
                "iso": f["properties"]["ADM0_A3"],
                "colombia": f["properties"]["ADM0_A3"] == COLOMBIA,
            },
        )
        for f in load(source_dir / "ne_10m_admin_0_countries.geojson")
        if f["properties"]["ADM0_A3"] in NEIGHBOURS | {COLOMBIA}
    ]
    departments = [
        feature(f["geometry"], {"nombre": f["properties"]["name"]})
        for f in load(source_dir / "ne_10m_admin_1_states_provinces.geojson")
        if f["properties"]["adm0_a3"] == COLOMBIA
    ]
    rivers = [
        feature(
            f["geometry"],
            {
                "nombre": f["properties"].get("name") or "",
                "rango": f["properties"]["scalerank"],
            },
        )
        for f in load(source_dir / "ne_10m_rivers_lake_centerlines.geojson")
        if f["geometry"]
        and f["properties"]["scalerank"] <= MAX_RIVER_SCALERANK
        and touches_bbox(f["geometry"])
    ]

    write(out_dir / "land.geojson", land)
    write(out_dir / "departamentos.geojson", departments)
    write(out_dir / "rios.geojson", rivers)
    return 0


if __name__ == "__main__":
    sys.exit(main())
