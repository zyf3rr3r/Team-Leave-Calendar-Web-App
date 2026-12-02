// Precision hexagonal halftone world map inspired by idg-security.com
// Pure inline SVG sampled from geographic continent outlines (zero external assets, CSP-safe)

type LonLat = readonly [number, number];

const LAND_POLYGONS: readonly (readonly LonLat[])[] = [
  // North America
  [
    [-166, 65], [-161, 70], [-140, 70], [-125, 69], [-110, 68], [-95, 68],
    [-82, 63], [-92, 58], [-82, 52], [-77, 58], [-64, 60], [-56, 52],
    [-60, 46], [-67, 44], [-70, 42], [-75, 38], [-80, 32], [-81, 25],
    [-83, 29], [-90, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 20],
    [-84, 14], [-80, 9], [-78, 8], [-84, 10], [-92, 15], [-104, 19],
    [-110, 24], [-114, 31], [-118, 34], [-124, 41], [-125, 49], [-135, 57],
    [-150, 60], [-162, 56], [-166, 60],
  ],
  // Canadian Arctic Archipelago
  [
    [-122, 74], [-102, 75], [-82, 74], [-70, 68], [-78, 65], [-96, 69], [-116, 70],
  ],
  // Greenland
  [
    [-52, 60], [-42, 61], [-32, 68], [-20, 76], [-26, 82], [-48, 82], [-64, 76], [-56, 68],
  ],
  // Cuba & Hispaniola
  [
    [-84, 22], [-75, 20], [-74, 19], [-83, 21],
  ],
  // South America
  [
    [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-42, -3], [-35, -6],
    [-38, -14], [-41, -22], [-48, -26], [-54, -34], [-63, -41], [-68, -54],
    [-73, -53], [-74, -42], [-71, -30], [-71, -18], [-81, -5], [-79, 2],
  ],
  // Iceland
  [
    [-24, 65], [-14, 66], [-14, 64], [-23, 64],
  ],
  // Great Britain & Ireland
  [
    [-6, 58], [-2, 58], [1.5, 53], [1, 51], [-5, 50], [-5, 54], [-9, 54], [-9, 52], [-6, 52],
  ],
  // Continental Europe, Middle East & Asia (Eurasia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [12, 54],
    [10, 58], [6, 61], [14, 68], [26, 71], [32, 69], [28, 60], [22, 60],
    [20, 55], [28, 60], [38, 66], [46, 68], [60, 70], [72, 72], [95, 76],
    [125, 73], [155, 70], [176, 66], [164, 59], [160, 52], [142, 55],
    [136, 44], [129, 39], [127, 35], [122, 38], [120, 34], [122, 30],
    [119, 24], [110, 21], [108, 16], [109, 11], [104, 10], [101, 13],
    [103, 2], [100, 6], [98, 16], [92, 22], [88, 22], [80, 14],
    [77, 8], [73, 18], [68, 23], [61, 25], [56, 26], [50, 29],
    [54, 24], [59, 22], [53, 16], [44, 13], [40, 21], [35, 29],
    [35, 36], [27, 37], [26, 41], [23, 37], [19, 41], [14, 45],
    [16, 40], [12, 42], [6, 43], [3, 42], [-1, 37], [-6, 36],
  ],
  // Africa
  [
    [-17, 15], [-13, 27], [-6, 36], [3, 37], [11, 37], [12, 33],
    [20, 32], [32, 31], [35, 26], [40, 18], [43, 12], [51, 11],
    [46, 4], [40, -5], [40, -15], [35, -24], [28, -33], [19, -35],
    [15, -26], [12, -16], [12, -6], [9, 4], [1, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [
    [49, -13], [50, -18], [47, -25], [44, -24], [45, -17],
  ],
  // Sri Lanka
  [
    [80, 9.5], [81.8, 7.5], [80.5, 6], [79.8, 7.8],
  ],
  // Japan
  [
    [141, 44], [145, 43], [141, 38], [139, 35], [131, 32], [130, 34], [136, 37], [140, 41],
  ],
  // Philippines
  [
    [120, 18], [122.5, 16], [125, 11], [126, 7], [122, 7], [120, 14],
  ],
  // Sumatra & Java
  [
    [95, 5], [100, 2], [105, -5], [114, -8], [105, -7], [98, -1],
  ],
  // Borneo
  [
    [110, 1], [116, 6], [118.5, 4], [117, -3], [111, -3],
  ],
  // New Guinea
  [
    [132, -1], [141, -3], [150, -10], [146, -9], [137, -5],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -18],
    [153, -27], [150, -37], [141, -38], [134, -33], [125, -33], [115, -34], [113, -26],
  ],
  // Tasmania
  [
    [145, -41], [148, -41], [147, -43.5], [145, -43],
  ],
  // New Zealand
  [
    [173, -35], [178, -38], [174, -42], [168, -46], [167, -44], [173, -39],
  ],
];

const IDG_HUBS: readonly { lon: number; lat: number; label: string; hq?: boolean }[] = [
  { lon: -77.1, lat: 38.9, label: 'Americas' },
  { lon: -0.1, lat: 51.5, label: 'London' },
  { lon: 44.4, lat: 33.3, label: 'Baghdad' },
  { lon: 55.3, lat: 25.2, label: 'Dubai HQ', hq: true },
  { lon: 69.2, lat: 34.5, label: 'Kabul' },
  { lon: 78.0, lat: 30.3, label: 'India' },
  { lon: 85.3, lat: 27.7, label: 'Nepal' },
  { lon: 96.2, lat: 16.9, label: 'Myanmar' },
];

const WIDTH = 1120;
const HEIGHT = 560;
const LON_MIN = -170;
const LON_MAX = 180;
const LAT_MIN = -56;
const LAT_MAX = 78;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * HEIGHT;
  return [x, y];
}

function pointInPolygon(lon: number, lat: number, poly: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersects =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  for (let i = 0; i < LAND_POLYGONS.length; i += 1) {
    if (pointInPolygon(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

interface MapDot {
  x: number;
  y: number;
  key: string;
}

// Sample once at module load on a fine staggered hexagonal lattice (~138x66 resolution)
const DOTS: readonly MapDot[] = (() => {
  const result: MapDot[] = [];
  const dx = 8;
  const dy = 7.4;
  const cols = Math.floor(WIDTH / dx);
  const rows = Math.floor(HEIGHT / dy);

  for (let row = 1; row < rows; row += 1) {
    const offset = row % 2 === 1 ? dx * 0.5 : 0;
    const y = row * dy;
    const lat = LAT_MAX - (y / HEIGHT) * (LAT_MAX - LAT_MIN);

    for (let col = 1; col < cols; col += 1) {
      const x = col * dx + offset;
      if (x >= WIDTH - 4) continue;
      const lon = LON_MIN + (x / WIDTH) * (LON_MAX - LON_MIN);
      if (isLand(lon, lat)) {
        result.push({
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          key: `${col}-${row}`,
        });
      }
    }
  }
  return result;
})();

const PROJECTED_HUBS = IDG_HUBS.map((hub) => {
  const [cx, cy] = project(hub.lon, hub.lat);
  return {
    ...hub,
    cx: Number(cx.toFixed(1)),
    cy: Number(cy.toFixed(1)),
  };
});

export function WorldDotMap({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`world-dot-map${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="idg-map-vignette" cx="52%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="72%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
        </radialGradient>
        <mask id="idg-map-mask">
          <rect width={WIDTH} height={HEIGHT} fill="url(#idg-map-vignette)" />
        </mask>
      </defs>

      <g mask="url(#idg-map-mask)">
        <g className="world-dot-land">
          {DOTS.map((d) => (
            <circle key={d.key} cx={d.x} cy={d.y} r={1.65} />
          ))}
        </g>

        <g className="world-dot-hubs">
          {PROJECTED_HUBS.map((hub) => (
            <g key={hub.label}>
              {hub.hq && <circle cx={hub.cx} cy={hub.cy} r={9} className="world-dot-hub-hq" />}
              <circle cx={hub.cx} cy={hub.cy} r={4.6} className="world-dot-hub-ring" />
              <circle cx={hub.cx} cy={hub.cy} r={2.2} className="world-dot-hub-core" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
