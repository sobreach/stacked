import { Bug, CodeXml, Eye } from "lucide-react";

export function Materials() {
  return (
    <defs>
      <linearGradient id="silver" x2=".84" y2="1">
        <stop stopColor="#e2e6ed" />
        <stop offset=".3" stopColor="#fafbfc" />
        <stop offset=".75" stopColor="#d6dae0" />
        <stop offset="1" stopColor="#acb4c2" />
      </linearGradient>
      <linearGradient id="edge">
        <stop stopColor="#8c96a7" />
        <stop offset=".04" stopColor="#b7becb" />
        <stop offset=".39" stopColor="#e1e5eb" />
        <stop offset=".49" stopColor="#f9fbff" />
        <stop offset=".55" stopColor="#afb6c0" />
        <stop offset=".62" stopColor="#858e9b" />
        <stop offset=".93" stopColor="#737c8c" />
        <stop offset="1" stopColor="#4a5361" />
      </linearGradient>
      <linearGradient id="glass" x2=".4" y2="1">
        <stop stopColor="#2b374e" />
        <stop offset="1" stopColor="#0c111d" />
      </linearGradient>
      <linearGradient id="blueSteel">
        <stop stopColor="#245aff" />
        <stop offset=".44" stopColor="#679cff" />
        <stop offset=".5" stopColor="#c7ebff" />
        <stop offset=".57" stopColor="#407dff" />
        <stop offset="1" stopColor="#2146fd" />
      </linearGradient>
      <linearGradient id="band" x2=".95" y2=".7">
        <stop stopColor="#224eff" />
        <stop offset=".55" stopColor="#458dff" />
        <stop offset="1" stopColor="#5fd0ff" />
      </linearGradient>
      <filter id="shadow" x="-50%" y="-100%" width="200%" height="300%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <filter id="contact" x="-60%" y="-100%" width="220%" height="300%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
      <filter id="glow" x="-60%" y="-100%" width="220%" height="300%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>
  );
}

const snippets = [
  [0, 18, 23, 15],
  [0, 12, 27],
  [],
  [0, 11, 25, 21, 9],
  [6, 16, 11, 20],
  [12, 28, 8, 14],
  [12, 11, 17],
  [6, 6],
  [],
  [0, 14, 13, 21],
  [6, 18, 23],
  [0, 6],
];
const syntax = ["#ba95ff", "#70b4ff", "#5ee4c0", "#ffae81", "#e2edff"];

export function Laptop() {
  return (
    <g transform="translate(-106 -92)">
      <path d="M12 148 133 94 218 134 95 190Z" fill="#142961" opacity=".29" filter="url(#shadow)" />
      <path d="M16 142 133 93 213 131 93 184Z" opacity=".55" fill="#233358" filter="url(#contact)" />
      <g transform="matrix(1 -.417 .14 1 4 51)">
        <rect x="-2.6" y="-2" width="122" height="95" rx="6" fill="url(#edge)" stroke="#768295" />
        <rect width="121" height="93" rx="5" fill="#070912" stroke="#222638" />
        <rect x="4" y="4" width="113" height="84" rx="2" fill="url(#glass)" />
        <path d="M51 3h19v2q0 2-2 2H53q-2 0-2-2Z" fill="#090a0f" />
        {["#ff745d", "#fdc14a", "#46d398"].map((color, i) => (
          <circle key={color} cx={9 + i * 4} cy="9" r="1.1" fill={color} />
        ))}
        <path d="M4 14H117M30 14V86" stroke="#3d4c66" strokeWidth=".8" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(9 ${20 + i * 5})`}>
            <rect width="2.5" height="2.5" rx=".6" fill={i % 3 === 0 ? "#6095ed" : "#7b899d"} />
            <rect x="5" width={i % 2 ? 9 : 13} height="2" rx="1" fill="#71829d" opacity=".66" />
          </g>
        ))}
        {snippets.map(([offset, ...lengths], row) => (
          <g key={row} transform={`translate(38 ${20 + row * 5})`}>
            <rect width="2" height="1.7" x="-5" fill="#536581" />
            {lengths.map((length, index) => (
              <rect
                key={index}
                x={Number(offset) + lengths.slice(0, index).reduce((n, l) => n + l + 3, 0)}
                width={length}
                height="2.1"
                rx="1"
                fill={syntax[(row + index) % 5]}
              />
            ))}
          </g>
        ))}
        <path d="M5 85H117" stroke="#3069cf" strokeWidth="3" />
        <path d="M5 6H115L38 85H5Z" fill="white" opacity=".035" />
      </g>
      <path
        d="m16 140 120-50 78 36v4q0 3-5 5L100 183q-6 3-13 0l-67-34q-4-2-4-9"
        fill="url(#edge)"
        stroke="#737d90"
        strokeWidth=".6"
      />
      <g transform="matrix(1 -.425 .99 .49 16 140)">
        <rect width="120" height="80" rx="5" fill="url(#silver)" stroke="#f5f7fc" />
        <rect x="6" width="109" height="3" rx="1" fill="#1f2735" />
        <rect x="6" y="8" width="108" height="42" rx="2" fill="#828b98" />
        {Array.from({ length: 6 }, (_, row) =>
          Array.from({ length: 14 }, (_key, col) =>
            row === 5 && col > 3 && col < 10 ? null : (
              <rect
                key={row * 14 + col}
                x={7 + col * 7.6}
                y={9 + row * 6.8}
                width={row === 5 && col === 3 ? 52 : 6.6}
                height="5.6"
                rx="1"
                fill="#202632"
              />
            ),
          ),
        )}
        <rect
          x="37"
          y="53"
          width="46"
          height="23"
          rx="2"
          fill="#c5ccd5"
          stroke="#929ca9"
          strokeWidth=".8"
        />
        <path d="M50 80q0-2 4-2h13q4 0 4 2" fill="#8e99a9" />
      </g>
      <path d="m28 149 6 3m4 2 5 2.5" stroke="#333c4e" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function Phone() {
  return (
    <g transform="translate(-42 -85)">
      <path d="m-12 148 33-11 78 25-22 17Z" fill="#163264" opacity=".32" filter="url(#shadow)" />
      <path d="m0 144 9-6 74 27-9 5Z" opacity=".5" fill="#182136" filter="url(#contact)" />
      <g transform="matrix(1 .344 0 1 3 1)">
        <rect x="6" y="-5" width="76" height="148" rx="13" stroke="#626c7e" fill="url(#edge)" />
        <path d="M78 33v19" stroke="#4c5460" strokeWidth="2.5" strokeLinecap="round" />
        <rect
          x="-1"
          y="-.5"
          width="77"
          height="148"
          rx="12"
          fill="#141722"
          stroke="#515564"
          strokeWidth="1.5"
        />
        <rect
          x="2"
          y="2"
          width="71"
          height="142"
          rx="10"
          fill="url(#glass)"
          stroke="#050811"
          strokeWidth="2"
        />
        <rect x="27" y="6" width="21" height="5" rx="2.5" fill="#040509" />
        <path d="M10 9h7m41 0h6" stroke="#eee" strokeWidth="1.5" />
        <text x="9" y="28" fill="white" fontSize="9" fontWeight="700">
          T3 Code
        </text>
        <circle cx="63" cy="24" r="2" fill="#5ef5c6" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(8 ${36 + i * 30})`}>
            <rect width="59" height="25" rx="4" fill={i ? "#303a4d" : "url(#band)"} />
            <circle cx="9" cy="9" r="3" fill={i ? "#5ed7b1" : "#dbeaff"} />
            <path d="M17 8h29" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M17 15h17" stroke="#c6d9f4" strokeWidth="2" strokeLinecap="round" />
            {i === 0 ? <path d="M6 20h40" stroke="#a9e7ff" strokeWidth="1.6" /> : null}
          </g>
        ))}
        <path d="M25 139h25" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    </g>
  );
}

const lid =
  "M-109 -9 -20 -50 Q0 -59 20 -50 L109 -9 Q129 0 109 10 L20 52 Q0 61 -20 52 L-109 10 Q-129 0 -109 -9Z";
const side = "M-119 0V41 Q-119 46 -109 51 L-20 93 Q0 102 20 93 L109 51 Q119 46 119 41V0Z";

export function Mini() {
  return (
    <g transform="translate(0 -23)">
      <path d={lid} transform="translate(0 65)" fill="#244579" opacity=".3" filter="url(#shadow)" />
      <path
        d={lid}
        transform="translate(0 55) scale(1.08)"
        fill="#2768ff"
        opacity=".55"
        filter="url(#glow)"
      />
      <path d={lid} transform="translate(0 58) scale(1.07)" fill="url(#blueSteel)" stroke="#164cfe" />
      <path
        d={lid}
        transform="translate(0 53) scale(1.07)"
        fill="#7bb2ff"
        stroke="#e4faff"
        strokeWidth="1.7"
      />
      <path d={lid} transform="translate(0 52) scale(.98)" fill="#0a41fb" filter="url(#contact)" />
      <path d={lid} transform="translate(0 49) scale(.89)" fill="#17223a" />
      <path d={side} fill="url(#edge)" stroke="#737e8c" strokeWidth=".7" />
      <path d={lid} fill="url(#silver)" stroke="#fff" strokeWidth="1.4" />
      <path d={lid} transform="scale(.992 .981)" fill="none" stroke="#d3dae4" strokeWidth=".7" />
      <g transform="matrix(.79 .36 -.78 .37 -1 -2)" fill="#353c48">
        <path d="M0-12C-9-19-20-12-20 0c0 10 8 23 14 22 5-1 6-3 12-1 6 3 12-6 14-13C9 3 12-9 18-11 14-17 7-16 0-12Z" />
        <path d="M0-15Q0-25 10-27Q10-18 0-15" />
      </g>
      <g transform="matrix(1 .47 0 1 -94 35)">
        {[0, 17].map((x) => (
          <rect
            key={x}
            x={x}
            width="10"
            height="4"
            rx="2"
            fill="#171b22"
            stroke="#68707b"
            strokeWidth=".8"
          />
        ))}
        <circle cx="54" cy="2.3" r="3.3" fill="#272e3b" stroke="#8e94a0" />
        <circle cx="72" cy="3" r="1.7" fill="white" />
      </g>
    </g>
  );
}

const folders = {
  build: ["#78baff", "#327aff", "#1949e8", CodeXml],
  debug: ["#c8a5ff", "#9261f8", "#6530d8", Bug],
  review: ["#62e8d1", "#0bc2aa", "#008b82", Eye],
} as const;

export function Folder({ kind }: { kind: keyof typeof folders }) {
  const [light, main, dark, Icon] = folders[kind];
  return (
    <g transform="translate(-66 -54)">
      <defs>
        <linearGradient id={kind} x1=".27" y1="0" x2=".5" y2="1">
          <stop stopColor={light} />
          <stop offset=".32" stopColor={main} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d="m3 92 101-23 40 12-105 33Z" fill="#162b59" opacity=".24" filter="url(#shadow)" />
      <path d="m9 95 104-23 22 8-112 32Z" fill={dark} opacity=".5" filter="url(#contact)" />
      <g transform="matrix(1 -.26 .08 1 1 30)">
        <path
          d="M0 65V6Q0 0 6 0H36Q40 0 43 4L50 12H103Q109 12 109 18V75L17 79Z"
          fill={dark}
          stroke={dark}
          strokeWidth="2"
        />
        <path d="M1 68V6Q1 1 6 1H35Q40 1 43 5L49 13H104L105 70Z" fill={main} />
        {[0, 1, 2].map((i) => (
          <g transform={`translate(${6 + i * 4} ${12 + i * 5})`} key={i}>
            <rect width="98" height="52" rx="4" fill="#d7dfef" stroke={dark} strokeOpacity=".35" />
            <rect x="1" y="1" width="97" height="51" rx="4" fill="#fff" />
            <path d="M8 7h31m9 0h9" stroke="#c1cce2" strokeWidth="2" />
          </g>
        ))}
        <path d="M0 65 Q0 74 12 80L19 83H121L109 68 72 60Z" fill={dark} />
        <g transform="matrix(1 0 .17 1 11 28)">
          <rect y="2" width="110" height="55" rx="7" fill={dark} />
          <rect width="110" height="55" rx="7" fill={`url(#${kind})`} stroke={light} strokeWidth="1.4" />
          <path d="M3 5Q5 1 9 1H101" stroke="white" strokeOpacity=".5" fill="none" />
          <Icon x="39" y="12" size={32} stroke="white" strokeWidth={2.2} />
        </g>
      </g>
    </g>
  );
}
