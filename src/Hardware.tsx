import { nodes } from "./blueprint";

function Metal({
  id,
  colors,
  direction = "diagonal",
}: {
  id: string;
  colors: string;
  direction?: "diagonal" | "horizontal" | "vertical";
}) {
  return (
    <linearGradient
      id={id}
      x1={direction === "diagonal" ? 0.14 : 0}
      x2={direction === "diagonal" ? 0.8 : direction === "horizontal" ? 1 : 0}
      y2={direction === "horizontal" ? 0 : 1}
    >
      {colors.split(" ").map((color, i, stops) => (
        <stop key={i} offset={i / (stops.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  );
}

export function Materials() {
  return (
    <defs>
      <Metal id="keyboard" colors="#18252f #2c3e4a #10171f" />
      <Metal id="screen" colors="#2b3e4b #0e1923 #080e14 #172028" />
      <Metal id="bezel" colors="#415360 #92a6b3 #24323d #0a1119 #748797" direction="horizontal" />
      <Metal id="case" colors="#72818d #ccd9db #23303c #445461 #8596a3 #161e26 #afbec8" direction="vertical" />
      <Metal id="glass" colors="#324856 #0b1720 #070f17 #162431" />
      <Metal id="lid" colors="#25313c #52606c #435361 #293640 #202931" />
      <Metal id="trim" colors="#778b9c #f6fafb #91a8b9 #778899 #38414a #93a6b3" direction="horizontal" />
      <Metal id="base" colors="#19212b #46545c #253340" direction="horizontal" />
      <Metal id="lit-base" colors="#833506 #fca440 #ffebc2 #f88d32 #78340e" direction="horizontal" />
      <Metal id="heat" colors="#242b3300 #432c1600 #98482433 #fd8c304d" direction="vertical" />
      <linearGradient id="hull">
        <stop stopColor="#43515d" />
        <stop offset=".012" stopColor="#636f7d" />
        <stop offset=".06" stopColor="#1d2328" />
        <stop offset=".56" stopColor="#1d2328" />
        <stop offset=".63" stopColor="#29323b" />
        <stop offset=".656" stopColor="#515d68" />
        <stop offset=".68" stopColor="#101519" />
        <stop offset=".96" stopColor="#0e1012" />
        <stop offset="1" stopColor="#29343d" />
      </linearGradient>
      <Metal id="rim" colors="#16202b #9baeba #344551 #151e26 #43515b #b3bfc7 #10171f" />
      <Metal id="well" colors="#3f515f #101c25 #070e15 #16232c" />
      <Metal id="lit-well" colors="#9b562b #2a1c16 #402517" />
    </defs>
  );
}

export function Laptop() {
  return (
    <>
      <g transform="matrix(.916 -.164 -.09 .98 -2 -6)">
        <rect x="-79" y="-60" width="156" height="101" rx="5" fill="#222e36" stroke="url(#bezel)" strokeWidth="1.8" />
        <rect x="-77" y="-60" width="155" height="101" rx="5" fill="#070b0e" stroke="#97a7b2" strokeWidth=".8" />
        <rect x="-73" y="-55" width="147" height="91" rx="2" fill="url(#screen)" />
        <rect x="-73" y="-55" width="147" height="8" rx="2" fill="#25333d" />
        {["#dbc9b4", "#79919f", "#617886"].map((color, i) => (
          <circle key={color} cx={-68 + i * 4} cy="-51" r="1.15" fill={color} />
        ))}
        <rect x="-73" y="-47" width="31" height="83" fill="#14202c" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-69 + (i % 3) * 3} y={-42 + i * 5} width={10 + ((i * 7) % 9)} height="1" fill="#5e6d76" />
        ))}
        {[0, 10, 10, 14, 14, 22, 15, 10, 8, 8, 0].map((indent, i) => (
          <g key={i} transform={`translate(${indent - 35} ${i * 6 - 40})`}>
            <rect width="10" height="1.7" rx=".6" fill="#839aae" />
            <rect x="13" width="20" height="1.7" rx=".6" fill="#d4e2ea" />
            <rect x="37" width={8 + ((i * 7) % 27)} height="1.7" rx=".6" fill="#6c92a7" />
          </g>
        ))}
        <rect x="-73" y="32" width="147" height="4" fill="#3c505f" />
        <circle cy="-57" r="1" fill="#536679" />
      </g>
      <g transform="matrix(.916 -.164 .73 .43 -77 48)">
        <rect x="-1" y="1" width="157" height="56" rx="5" fill="#0e1720" stroke="url(#bezel)" strokeWidth="2" />
        <rect width="156" height="51" rx="4" fill="url(#keyboard)" stroke="#81939c" strokeWidth=".95" />
        {Array.from({ length: 75 }, (_, i) => (
          <rect key={i} x={7 + (i % 15) * 9.55} y={3 + Math.floor(i / 15) * 5.6}
            width="8" height="4.5" rx=".7" fill="#080e14" stroke="#6a7d89" strokeWidth=".32" />
        ))}
        <rect x="52" y="33" width="55" height="15" rx="1.5" fill="#2c3d48" stroke="#647681" strokeWidth=".65" />
      </g>
      <path d="M-36 70l139-25 -1 4L-34 74z" fill="url(#bezel)" stroke="#a0b1be" strokeWidth=".55" />
    </>
  );
}

const waveform = [4, 11, 7, 15, 26, 11, 18, 39, 25, 17, 7, 13, 30, 22, 9, 14, 19, 7, 3];

export function Phone() {
  return (
    <g transform="matrix(.973 .157 -.066 1 0 -3)">
      <rect x="-35" y="-68" width="66" height="136" rx="11" fill="url(#case)" stroke="#131a22" />
      <rect x="-36" y="-33" width="2" height="17" rx=".9" fill="#7b8b99" />
      <rect x="-36" y="-11" width="2" height="15" rx=".9" fill="#546676" />
      <rect x="-31" y="-68" width="65" height="136" rx="11" fill="#06090b" stroke="url(#case)" strokeWidth="1.6" />
      <rect x="-28" y="-65" width="59" height="130" rx="9" fill="url(#glass)" />
      <rect x="-8" y="-62" width="19" height="5" rx="2.4" fill="#020508" />
      <circle cx="6" cy="-59.5" r="1" fill="#192d3d" />
      <rect x="-20" y="-48" width="43" height=".6" fill="#6c8494" />
      <rect x="-9" y="59" width="20" height="1.5" rx=".75" fill="#ced9de" />
      {waveform.map((height, i) => (
        <rect key={i} x={i * 2.45 - 21} y={-height / 2 - 4} width="1.55" height={height} rx=".7" fill="#c7deec" />
      ))}
      <circle cx="1" cy="37" r="8.5" fill="#263c4a" stroke="#8da5b6" strokeWidth=".8" />
      <rect x="-1.5" y="34" width="5" height="5" rx=".6" fill="#d6e4eb" />
    </g>
  );
}

export function Mini() {
  return (
    <>
      <g transform="matrix(.895 .152 .49 -.316 -110.1 48)">
        <rect width="159" height="159" rx="23" fill="#080b0e" />
        <rect className="base-light" x="6" y="6" width="147" height="147" rx="23" strokeWidth="5" fill="#0d0f11" />
      </g>
      <rect transform="matrix(.895 .152 .49 -.316 -110.1 40)" width="159" height="159" rx="23" fill="#162029" stroke="#4c5358" />
      <path fill="url(#hull)" d="M-101.7 -7.3V35.7Q-101 40 -89.5 42.5L11.6 59.7Q30 63 43.5 56L98.8 20.2Q102 18 101.7 16.3V-26.7Z" />
      <g transform="matrix(.895 .152 0 1 -110.1 -3.96)">
        <rect className="heat" x="23" width="113" height="42" fill="url(#heat)" />
        {[30, 52].map((x) => (
          <g key={x}>
            <rect x={x} y="18" width="14.5" height="5.3" rx="2.6" fill="#010307" stroke="#64707a" strokeWidth=".75" />
            <rect x={x + 2} y="20.5" width="10" height=".95" fill="#434b51" />
          </g>
        ))}
        <circle cx="108" cy="21" r="3.45" fill="#020304" stroke="#657280" strokeWidth="1" />
        <circle cx="108" cy="21" r="2.15" fill="#13181d" />
        <circle className="lamp" cx="127" cy="21" r="1.9" fill="currentColor" />
      </g>
      <g transform="matrix(.49 -.316 0 1 32.2 20.2)">
        {Array.from({ length: 27 }, (_, i) => (
          <rect key={i} x={34 + i * 3.5} y="13" width="1.5" height="18" rx=".7" fill="#05080b" />
        ))}
      </g>
      <rect transform="matrix(.895 .152 .49 -.316 -110.1 -3.96)" width="159" height="159" rx="23" fill="url(#lid)" stroke="url(#trim)" strokeWidth="2" />
    </>
  );
}

export function Worktree({ kind }: { kind: "build" | "debug" | "review" }) {
  const Icon = nodes[kind].icon;
  return (
    <>
      <circle cy="1" r="54" fill="#070c0f" stroke="url(#rim)" strokeWidth="2" />
      <circle cy="-1" r="51" fill="url(#rim)" />
      <circle cy="-1" r="48" fill="#18222b" stroke="black" strokeWidth="1.2" />
      {Array.from({ length: 48 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 7.5})`}>
          {i % 6 === 0 ? (
            <circle cy="-44" r="2.15" fill="#0a1016" stroke="#80919a" strokeWidth=".85" />
          ) : (
            <rect x="-.5" y="-47" width=".8" height={i % 3 === 0 ? 5 : 2} fill="#687886" />
          )}
        </g>
      ))}
      <circle r="39" fill="#05080c" stroke="url(#rim)" strokeWidth="2" />
      <circle className="well" r="35" strokeWidth="1.4" />
      <g transform="translate(-21 -21)">
        <Icon size={42} />
      </g>
      <path className="lamp" d="M-13 44Q0 48 13 44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}
