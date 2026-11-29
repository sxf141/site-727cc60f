// The dated entry stamp — the site's signature object, drawn in code.
// The checker's answer lands as this stamp; the footer seal and the table
// roundels are its small kin. Pure SVG, no images.
import { useId } from "react";

export type StampProps = {
  /** The big centre word: the number of days, or VISA / REQUIRED. */
  verdict: string;
  /** The small line under the verdict: DAYS, PER VISIT, REQUIRED. */
  sub?: string;
  /** The text running around the rim. */
  rim: string;
  tone?: "vermilion" | "ink";
  size?: number;
  label: string;
};

export function Stamp({ verdict, sub, rim, tone = "vermilion", size = 168, label }: StampProps) {
  const color = tone === "vermilion" ? "#A82A26" : "#3D4E58";
  const pathId = useId();
  const rimPath = `M 100 100 m -74 0 a 74 74 0 1 1 148 0 a 74 74 0 1 1 -148 0`;
  return (
    <svg
      className="stamp stamp-in"
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={label}
    >
      <circle cx="100" cy="100" r="93" fill="none" stroke={color} strokeWidth="6" />
      <circle cx="100" cy="100" r="86" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="100" cy="100" r="62" fill="none" stroke={color} strokeWidth="1.5" />
      <defs>
        <path id={pathId} d={rimPath} fill="none" />
      </defs>
      <text fontSize="11" letterSpacing="2.5" fill={color} style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>
        <textPath href={`#${pathId}`} startOffset="6">
          {rim}
        </textPath>
      </text>
      <text
        x="100"
        y={sub ? "97" : "108"}
        textAnchor="middle"
        fontSize="42"
        fontWeight="700"
        fill={color}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {verdict}
      </text>
      {sub ? (
        <text x="100" y="124" textAnchor="middle" fontSize="12" letterSpacing="2" fill={color} style={{ fontFamily: "var(--font-display)" }}>
          {sub}
        </text>
      ) : null}
    </svg>
  );
}
