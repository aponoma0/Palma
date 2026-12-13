import { useState, useId } from "react";
import { CONNECTIONS } from "../computer-vision/render";
const points = [
  [225, 433],
  [163, 365],
  [115, 329],
  [76, 293],
  [44, 263],
  [166, 277],
  [137, 209],
  [116, 149],
  [103, 98],
  [220, 256],
  [205, 164],
  [196, 94],
  [187, 38],
  [268, 271],
  [270, 187],
  [274, 126],
  [277, 73],
  [310, 305],
  [333, 250],
  [351, 207],
  [368, 167],
];
export function HandIllustration({
  interactive = false,
}: {
  interactive?: boolean;
}) {
  const gridId = useId();
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="hand-plate">
      <svg
        viewBox="0 0 430 500"
        role="img"
        aria-label="Illustrative hand anatomy with 21 computer vision landmarks"
      >
        <defs>
          <pattern
            id={gridId}
            width="43"
            height="50"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M43 0H0V50"
              fill="none"
              stroke="currentColor"
              strokeOpacity=".15"
            />
          </pattern>
        </defs>
        <rect width="430" height="500" fill={`url(#${gridId})`} />
        <ellipse
          cx="216"
          cy="244"
          rx="199"
          ry="225"
          fill="#B9B5EF"
          fillOpacity=".12"
        />
        <g className="hand-anatomy">
          <path
            d="M170 485L146 417Q126 378 88 340L25 280Q8 258 26 245Q40 232 58 245L128 297L79 112Q72 82 96 77Q118 73 127 101L176 239L164 52Q161 18 185 17Q208 16 213 47L239 235L254 82Q257 51 279 51Q303 54 300 82L286 254L347 162Q361 138 380 150Q398 164 385 188L324 332Q315 391 286 431L267 485Z"
            fill="#B9B5EF"
            fillOpacity=".15"
            stroke="#B9B5EF"
            strokeWidth="1.5"
          />
          {CONNECTIONS.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={points[a][0]}
              y1={points[a][1]}
              x2={points[b][0]}
              y2={points[b][1]}
              stroke="#B9B5EF"
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          {points.map(([x, y], i) => (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r={i === selected ? 12 : 6}
                fill={i === 0 || i === selected ? "#E0ED59" : "#F3F0E8"}
              />
              {[0, 4, 8, 12, 16, 20].includes(i) && (
                <text
                  x={x + 12}
                  y={y + 4}
                  fill="#B9B5EF"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {String(i).padStart(2, "0")}
                </text>
              )}
            </g>
          ))}
        </g>
        <path
          d="M9 445H105M9 445V350M327 23H418V114"
          stroke="#B9B5EF"
          fill="none"
          strokeWidth="1"
        />
        <text
          x="12"
          y="474"
          fill="#B9B5EF"
          fontSize="10"
          fontFamily="monospace"
        >
          PALMA / LANDMARK STUDY
        </text>
      </svg>
      {interactive && (
        <div className="landmark-picker">
          <label htmlFor="landmark">
            Inspect landmark{" "}
            <span className="mono">
              {String(selected ?? 0).padStart(2, "0")}
            </span>
          </label>
          <input
            id="landmark"
            type="range"
            min="0"
            max="20"
            value={selected ?? 0}
            onChange={(e) => setSelected(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
