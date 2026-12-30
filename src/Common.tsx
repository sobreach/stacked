import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, X } from "lucide-react";
import { animate } from "./motion";

export function FocusHeading({
  as: Heading,
  active,
  children,
}: {
  as: "h2" | "h3";
  active: boolean;
  children: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active && children) ref.current?.focus();
  }, [active, children]);
  return (
    <Heading ref={ref} tabIndex={-1}>
      {children}
    </Heading>
  );
}

/** Keeps room for the longest text this spot can show, so a change of words never moves the page. */
export function Steady({ text, among }: { text: string; among: readonly string[] }) {
  return (
    <span className="steady">
      <span>{text}</span>
      {[...new Set(among)].map((other) => (
        <i key={other} data-text={other} />
      ))}
    </span>
  );
}

/** Fills to value. With from, it also fills when it first appears. */
export function Progress({ value, from }: { value: number; from?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (from !== undefined) animate(ref.current!, { transform: `scaleX(${from})` }, "--settle");
  }, [from]);
  return (
    <div className="progress">
      <div ref={ref} style={{ transform: `scaleX(${value})` }} />
    </div>
  );
}

export function Snippet({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy the text");
    }
  }
  return (
    <div className="snippet">
      <code>{text}</code>
      <button
        className="icon copy"
        data-copied={status === "Copied"}
        aria-label="Copy to clipboard"
        title="Copy to clipboard"
        onClick={copy}
      >
        <Copy />
        <Check />
      </button>
      {status && <span role="status">{status}</span>}
    </div>
  );
}

export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Closes before React removes the window, so the browser can return focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-content">
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
