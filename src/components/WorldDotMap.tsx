// Crisp procedural halftone dotted world map inspired by idg-security.com
// Pure inline SVG (zero external assets, retina-sharp, CSP-safe)

const MAP_ROWS: readonly string[] = [
  '................................................................',
  '......########.............###..................................',
  '....###########..........#######.......#######..................',
  '...##############.......#########...################............',
  '..################.....########....#######################......',
  '...###############......######....##########################....',
  '....#############........####.....###########################...',
  '.....###########.........####....############################...',
  '......#########.........#####...#############################...',
  '.......#######..........######..############################....',
  '........#####..........########.###########################.....',
  '.........####.........####################################......',
  '..........###........####################################.......',
  '...........##........###################################........',
  '............##.......#############..###################.........',
  '.............##......###########.....#################..........',
  '..............##.....##########.......######.########...........',
  '...............###...#########.........####...######............',
  '...............#####.########...........##.....####.............',
  '................#####.#######...................##.#............',
  '................######.######.......................##..........',
  '.................#####..#####........................###........',
  '..................####..#####.........................####......',
  '...................###...####.......................#######.....',
  '...................###...####......................#########....',
  '....................##....###......................#########....',
  '....................##....##........................#######.....',
  '.....................#...............................#####......',
  '................................................................',
];

// Approximate grid coordinates [col, row] for IDG's international operating hubs
const IDG_HUBS: readonly { col: number; row: number; label: string }[] = [
  { col: 14, row: 10, label: 'Americas' },
  { col: 28, row: 7, label: 'London' },
  { col: 36, row: 11, label: 'Baghdad' },
  { col: 38, row: 12, label: 'Dubai HQ' },
  { col: 41, row: 11, label: 'Kabul' },
  { col: 44, row: 13, label: 'India' },
  { col: 46, row: 12, label: 'Nepal' },
  { col: 49, row: 14, label: 'Myanmar' },
];

const COL_STEP = 14;
const ROW_STEP = 14;
const WIDTH = 64 * COL_STEP;
const HEIGHT = MAP_ROWS.length * ROW_STEP;

export function WorldDotMap({ className = '' }: { className?: string }) {
  const dots: { x: number; y: number; key: string }[] = [];
  for (let row = 0; row < MAP_ROWS.length; row += 1) {
    const line = MAP_ROWS[row];
    for (let col = 0; col < line.length; col += 1) {
      if (line[col] === '#') {
        dots.push({
          x: col * COL_STEP + COL_STEP / 2,
          y: row * ROW_STEP + ROW_STEP / 2,
          key: `${col}-${row}`,
        });
      }
    }
  }

  return (
    <svg
      className={`world-dot-map${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g className="world-dot-land">
        {dots.map((d) => (
          <circle key={d.key} cx={d.x} cy={d.y} r={3.1} />
        ))}
      </g>
      <g className="world-dot-hubs">
        {IDG_HUBS.map((hub) => {
          const cx = hub.col * COL_STEP + COL_STEP / 2;
          const cy = hub.row * ROW_STEP + ROW_STEP / 2;
          return (
            <g key={hub.label}>
              <circle cx={cx} cy={cy} r={8.5} className="world-dot-hub-ring" />
              <circle cx={cx} cy={cy} r={3.8} className="world-dot-hub-core" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
