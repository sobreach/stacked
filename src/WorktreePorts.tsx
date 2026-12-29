import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

// POSIX cksum feeds the byte count into the CRC, least significant byte first.
function checksum(path: string) {
  const bytes = new TextEncoder().encode(path);
  let crc = 0;
  function feed(byte: number) {
    crc ^= byte << 24;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc << 1) ^ (crc < 0 ? 0x04c11db7 : 0);
    }
  }
  for (const byte of bytes) feed(byte);
  for (let size = bytes.length; size > 0; size >>>= 8) feed(size & 255);
  return ~crc >>> 0;
}

const examples = ["Build", "Debug", "Review"].map((name) => ({
  name,
  path: "/work/atlas/" + name.toLowerCase(),
}));

export function WorktreePorts() {
  const [paths, setPaths] = useState(examples);
  const next = useRef(4);
  const counts = new Map<string, number>();
  const groups = new Map<number, Set<string>>();
  const rows = paths.map(({ name, path }) => {
    if (!path.trim()) return { name, path };
    const crc = checksum(path);
    const port = 3100 + (crc % 800);
    counts.set(path, (counts.get(path) ?? 0) + 1);
    const group = groups.get(port) ?? new Set<string>();
    groups.set(port, group.add(path));
    return { name, path, crc, port };
  });

  return (
    <>
      <div className="tool-summary">
        <p>Enter each worktree’s full path. Spaces count. A calculated port may already be in use.</p>
        <code>3100 + (POSIX cksum % 800)</code>
      </div>
      <div className="range" aria-hidden="true">
        3100
        <div>
          {Array.from(groups, ([port, group]) => (
            <i
              key={port}
              title={String(port)}
              className={group.size > 1 ? "conflict" : ""}
              style={{ left: ((port - 3100) / 799) * 100 + "%" }}
            />
          ))}
        </div>
        3899
      </div>
      {rows.map(({ name, path, crc, port }) => {
        const collision = port !== undefined && groups.get(port)!.size > 1;
        return (
          <div role="group" aria-label={name} key={name} className="port-row">
            <label>
              {name}
              <textarea
                autoFocus={path === ""}
                rows={1}
                aria-label={name + " path"}
                spellCheck={false}
                placeholder="Enter a worktree path"
                value={path}
                onChange={(e) =>
                  setPaths(
                    paths.map((item) => (item.name === name ? { name, path: e.target.value } : item)),
                  )
                }
              />
            </label>
            {crc === undefined ? (
              <span className="blank">Enter a path</span>
            ) : (
              <>
                <div>
                  <small>Checksum</small>
                  <span>{crc}</span>
                </div>
                <div>
                  <small>Remainder</small>
                  <span>{crc % 800}</span>
                </div>
                <div>
                  <small>Port</small>
                  <strong>{port}</strong>
                </div>
              </>
            )}
            <button
              className="icon"
              aria-label={"Remove " + name}
              onClick={() => setPaths(paths.filter((item) => item.name !== name))}
            >
              <Trash2 />
            </button>
            <div className="warnings" aria-live="polite">
              {collision && <span>Collision on {port}</span>}
              {(counts.get(path) ?? 0) > 1 && <span>Duplicate path</span>}
            </div>
          </div>
        );
      })}
      <button
        className="primary"
        onClick={() => setPaths([...paths, { name: "Worktree " + next.current++, path: "" }])}
      >
        <Plus />
        Add path
      </button>
    </>
  );
}
