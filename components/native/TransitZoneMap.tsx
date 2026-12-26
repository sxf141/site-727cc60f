// Interactive 24-Province Permitted vs. 7 Restricted Regions SVG Cartogram Map.
// Derived directly from TRANSIT_PROVINCE_ZONES and TRANSIT_OPEN_PORTS in lib/visa-policy.ts
// so rendered facts never drift from the Visa Checker.
"use client";

import { useMemo, useState } from "react";
import { TRANSIT_OPEN_PORTS, TRANSIT_PROVINCE_ZONES, CHECKED_AT_DISPLAY } from "@/lib/visa-policy";
import { PSEO_PORTS, isIndexedPortSlug } from "@/lib/pseo-data";

type TilePos = {
  id: string;
  short: string;
  provinceName: string;
  col: number;
  row: number;
};

const MAP_TILES: readonly TilePos[] = [
  // Row 0
  { id: "heilongjiang", short: "Heilongjiang", provinceName: "Heilongjiang", col: 8, row: 0 },
  // Row 1
  { id: "xinjiang", short: "Xinjiang", provinceName: "Xinjiang", col: 0, row: 1 },
  { id: "inner-mongolia", short: "Inner Mong.", provinceName: "Inner Mongolia", col: 5, row: 1 },
  { id: "jilin", short: "Jilin", provinceName: "Jilin", col: 8, row: 1 },
  // Row 2
  { id: "gansu", short: "Gansu", provinceName: "Gansu", col: 2, row: 2 },
  { id: "ningxia", short: "Ningxia", provinceName: "Ningxia", col: 3, row: 2 },
  { id: "shanxi", short: "Shanxi", provinceName: "Shanxi", col: 4, row: 2 },
  { id: "hebei", short: "Hebei", provinceName: "Hebei", col: 5, row: 2 },
  { id: "beijing", short: "Beijing", provinceName: "Beijing", col: 6, row: 2 },
  { id: "tianjin", short: "Tianjin", provinceName: "Tianjin", col: 7, row: 2 },
  { id: "liaoning", short: "Liaoning", provinceName: "Liaoning", col: 8, row: 2 },
  // Row 3
  { id: "qinghai", short: "Qinghai", provinceName: "Qinghai", col: 1, row: 3 },
  { id: "shaanxi", short: "Shaanxi", provinceName: "Shaanxi", col: 3, row: 3 },
  { id: "henan", short: "Henan", provinceName: "Henan", col: 4, row: 3 },
  { id: "shandong", short: "Shandong", provinceName: "Shandong", col: 6, row: 3 },
  // Row 4
  { id: "tibet", short: "Tibet", provinceName: "Tibet", col: 0, row: 4 },
  { id: "sichuan", short: "Sichuan", provinceName: "Sichuan", col: 2, row: 4 },
  { id: "chongqing", short: "Chongqing", provinceName: "Chongqing", col: 3, row: 4 },
  { id: "hubei", short: "Hubei", provinceName: "Hubei", col: 4, row: 4 },
  { id: "anhui", short: "Anhui", provinceName: "Anhui", col: 5, row: 4 },
  { id: "jiangsu", short: "Jiangsu", provinceName: "Jiangsu", col: 6, row: 4 },
  { id: "shanghai", short: "Shanghai", provinceName: "Shanghai", col: 7, row: 4 },
  // Row 5
  { id: "yunnan", short: "Yunnan", provinceName: "Yunnan", col: 2, row: 5 },
  { id: "guizhou", short: "Guizhou", provinceName: "Guizhou", col: 3, row: 5 },
  { id: "hunan", short: "Hunan", provinceName: "Hunan", col: 4, row: 5 },
  { id: "jiangxi", short: "Jiangxi", provinceName: "Jiangxi", col: 5, row: 5 },
  { id: "zhejiang", short: "Zhejiang", provinceName: "Zhejiang", col: 6, row: 5 },
  // Row 6
  { id: "guangxi", short: "Guangxi", provinceName: "Guangxi", col: 3, row: 6 },
  { id: "guangdong", short: "Guangdong", provinceName: "Guangdong", col: 4, row: 6 },
  { id: "fujian", short: "Fujian", provinceName: "Fujian", col: 5, row: 6 },
  // Row 7
  { id: "hainan", short: "Hainan", provinceName: "Hainan", col: 4, row: 7 },
];

const TILE_W = 76;
const TILE_H = 44;
const GAP = 6;
const PAD_X = 10;
const PAD_Y = 10;

export function TransitZoneMap() {
  const [selectedId, setSelectedId] = useState<string>("guangdong");
  const [filter, setFilter] = useState<"all" | "allowed" | "restricted">("all");

  const zoneById = useMemo(() => {
    const map = new Map<string, (typeof TRANSIT_PROVINCE_ZONES)[number]>();
    for (const z of TRANSIT_PROVINCE_ZONES) map.set(z.value, z);
    return map;
  }, []);

  const portSlugById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of PSEO_PORTS) {
      if (isIndexedPortSlug(p.slug)) map.set(p.portId, p.slug);
    }
    return map;
  }, []);

  const selectedTile = MAP_TILES.find((t) => t.id === selectedId) ?? MAP_TILES[0];
  const selectedZone = zoneById.get(selectedTile.id);
  const selectedPorts = useMemo(
    () => TRANSIT_OPEN_PORTS.filter((p) => p.province.toLowerCase() === selectedTile.provinceName.toLowerCase()),
    [selectedTile.provinceName],
  );

  const svgWidth = PAD_X * 2 + 9 * TILE_W + 8 * GAP;
  const svgHeight = PAD_Y * 2 + 8 * TILE_H + 7 * GAP;

  return (
    <section className="container page-section" id="transit-zone-map" aria-labelledby="transit-map-title">
      <div className="tool-card">
        <div className="tool-window-head">
          <h2 id="transit-map-title">Interactive 240-hour transit map: 24 permitted vs. 7 restricted regions</h2>
          <span className="fine">65 NIA open ports · checked {CHECKED_AT_DISPLAY}</span>
        </div>
        <p className="fine">
          Under China&apos;s 240-hour visa-free transit policy, eligible 57-country travelers may cross provincial borders across <strong>24 permitted regions</strong>, but must NOT enter the <strong>7 restricted regions</strong> (Tibet, Xinjiang, Qinghai, Gansu, Inner Mongolia, Ningxia, Jilin). Tap any province below to inspect its open ports and rules.
        </p>

        <div className="map-toolbar">
          <div role="group" className="quick-days" aria-label="Filter map regions">
            <button
              type="button"
              className={filter === "all" ? "day-pill day-pill--active" : "day-pill"}
              onClick={() => setFilter("all")}
            >
              All 31 mainland regions
            </button>
            <button
              type="button"
              className={filter === "allowed" ? "day-pill day-pill--active" : "day-pill"}
              onClick={() => setFilter("allowed")}
            >
              24 permitted (240h OK)
            </button>
            <button
              type="button"
              className={filter === "restricted" ? "day-pill day-pill--active" : "day-pill"}
              onClick={() => {
                setFilter("restricted");
                if (selectedZone?.allowed) setSelectedId("tibet");
              }}
            >
              7 outside 240h zone
            </button>
          </div>
          <div className="map-legend" aria-hidden="true">
            <span className="map-legend-item">
              <span className="map-swatch map-swatch--ok" /> Permitted (24)
            </span>
            <span className="map-legend-item">
              <span className="map-swatch map-swatch--no" /> Restricted (7)
            </span>
            <span className="map-legend-item">
              <span className="map-swatch map-swatch--third" /> Valid 3rd region
            </span>
          </div>
        </div>

        <div className="map-layout">
          <div className="map-svg-wrap">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              role="img"
              aria-label="Interactive tile map of China showing 24 permitted provinces and 7 restricted provinces for 240-hour visa-free transit"
              className="transit-map-svg"
            >
              {MAP_TILES.map((tile) => {
                const zone = zoneById.get(tile.id);
                const allowed = zone?.allowed ?? false;
                const dimmed =
                  (filter === "allowed" && !allowed) || (filter === "restricted" && allowed);
                const isSelected = tile.id === selectedTile.id;
                const x = PAD_X + tile.col * (TILE_W + GAP);
                const y = PAD_Y + tile.row * (TILE_H + GAP);
                const fill = allowed
                  ? isSelected
                    ? "#17685a"
                    : "#e3f1ee"
                  : isSelected
                    ? "#a82a26"
                    : "#f8e7e6";
                const stroke = allowed ? "#17685a" : "#a82a26";
                const textFill = isSelected ? "#ffffff" : allowed ? "#0f4c41" : "#7c1d1a";

                return (
                  <g
                    key={tile.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${tile.provinceName}: ${allowed ? "Permitted in 240-hour transit zone" : "Outside 240-hour transit zone"}`}
                    className="map-tile"
                    opacity={dimmed ? 0.28 : 1}
                    onClick={() => setSelectedId(tile.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(tile.id);
                      }
                    }}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={TILE_W}
                      height={TILE_H}
                      rx={7}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 2.5 : 1.25}
                      strokeDasharray={allowed ? undefined : "4 3"}
                    />
                    <text
                      x={x + TILE_W / 2}
                      y={y + 20}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={textFill}
                    >
                      {tile.short}
                    </text>
                    <text
                      x={x + TILE_W / 2}
                      y={y + 34}
                      textAnchor="middle"
                      fontSize="8.8"
                      fontWeight="600"
                      fill={isSelected ? "#eef5f4" : allowed ? "#17685a" : "#a82a26"}
                    >
                      {allowed ? "240h OK" : "✕ Outside"}
                    </text>
                  </g>
                );
              })}

              {/* Non-mainland valid third regions for A -> China -> C */}
              {[
                { label: "Taiwan", col: 7, row: 6 },
                { label: "Hong Kong", col: 6, row: 7 },
                { label: "Macau", col: 5, row: 7 },
              ].map((third) => {
                const x = PAD_X + third.col * (TILE_W + GAP);
                const y = PAD_Y + third.row * (TILE_H + GAP);
                return (
                  <g key={third.label}>
                    <rect
                      x={x}
                      y={y}
                      width={TILE_W}
                      height={TILE_H}
                      rx={7}
                      fill="#ecf1f2"
                      stroke="#6c7d87"
                      strokeWidth={1}
                    />
                    <text x={x + TILE_W / 2} y={y + 19} textAnchor="middle" fontSize="10" fontWeight="700" fill="#16232b">
                      {third.label}
                    </text>
                    <text x={x + TILE_W / 2} y={y + 33} textAnchor="middle" fontSize="8.5" fill="#465661">
                      3rd region ✓
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="map-inspector" role="region" aria-live="polite">
            <span className={selectedZone?.allowed ? "pseo-badge pseo-badge--ok" : "pseo-badge pseo-badge--ink"}>
              {selectedZone?.allowed ? "✓ Permitted in 240h zone" : "✕ Outside 240h transit zone"}
            </span>
            <h3>{selectedZone?.label.replace(/\s*—.*/, "") ?? selectedTile.provinceName}</h3>
            <p className="section-body">{selectedZone?.note}</p>

            {selectedZone?.allowed ? (
              <div className="map-ports-list">
                <p className="field-label">
                  Eligible NIA open ports in {selectedTile.provinceName} ({selectedPorts.length}):
                </p>
                <ul>
                  {selectedPorts.map((port) => {
                    const guideSlug = portSlugById.get(port.id);
                    return (
                      <li key={port.id}>
                        {guideSlug ? (
                          <a href={`/ports/${guideSlug}/`}>{port.label}</a>
                        ) : (
                          <span>{port.label}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <p className="fine">
                To visit {selectedTile.provinceName}, you need either an eligible <strong>30-day direct visa-free passport</strong> (plus a Tibet Travel Permit for Tibet) or a standard <strong>Chinese L tourist visa</strong> arranged in advance.
              </p>
            )}

            <div className="share-row">
              <a className="btn-quiet" href="/#check">
                Validate my route in Visa Checker
              </a>
              <a className="btn-quiet" href="/arrival-card/">
                Digital Arrival Card guide
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
