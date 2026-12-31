import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import portrait from "./josh.jpg";
import {
  DEFAULT_VALUES,
  FIELDS,
  computeEstimate,
  formatField,
  formatMoney,
  parseField,
  type FieldValues,
} from "./quotePress";

export const CONTACT_EMAIL = "auman.josh@gmail.com";
const CAL_PATTERN = /^https:\/\/cal\.com\/sobreach\/[a-z0-9-]+$/;

export function isValidEvent(event: string | null): event is string {
  return Boolean(event && CAL_PATTERN.test(event));
}

export function Wordmark({ className, width }: { className?: string; width?: number }) {
  return (
    <svg
      className={className}
      width={width}
      viewBox="0 0 524.06 98"
      aria-hidden="true"
    >
      <g fill="currentColor" fillRule="evenodd">
        <path d="M68.4 35H50.6C50.3 25.6 46.2 21.2 38.6 21.2C31 21.2 26.4 25.2 26.4 32.4C26.4 39 30.6 41 43.4 44.2C60.4 48.45 70.1 55.6 70.1 71C70.1 72.74 69.98 74.41 69.74 76H50.62C50.87 74.9 51 73.7 51 72.4C51 65.6 46.6 63.45 34.4 60.4C18.4 56.4 7.6 48.4 7.6 33.8C7.6 18.2 19.2 8 38.2 8C56.2 8 67.4 17.6 68.4 35ZM62.85 80C59.35 91.47 48.68 98 32.2 98C15 98 3.8 91.4 0 80H17.8C20 82.8 26 84.8 32 84.8C36.92 84.8 40.7 83.14 42.89 80Z" />
        <path d="M74.7 64.5C74.7 44.9 88.5 31 107.95 31C127.4 31 141.2 44.9 141.2 64.5C141.2 68.61 140.59 72.47 139.46 76H120.39C121.81 72.81 122.6 68.88 122.6 64.4C122.6 52.16 116.74 44 107.95 44C99.16 44 93.3 52.16 93.3 64.4C93.3 68.88 94.08 72.81 95.51 76H76.44C75.31 72.47 74.7 68.61 74.7 64.5ZM131.88 80C126.66 91.03 115.72 98 101.95 98C88.18 98 77.24 91.03 72.02 80H91.95C94.47 83.07 97.9 84.8 101.95 84.8C106 84.8 109.43 83.07 111.95 80Z" />
        <path d="M147.8 27C150.2 20.87 154.2 14.07 159.8 9H183.8C199.8 9 208.8 17.4 208.8 31.4C208.8 41.4 204.4 48 196.2 50.7C206.4 53.4 212.3 61 212.3 72.2C212.3 73.51 212.23 74.78 212.09 76H192.93C193.31 74.43 193.5 72.63 193.5 70.6C193.5 61.6 189.8 57.2 181.8 57.2H166.4V76H147.8ZM205.35 80C202.45 90.93 193.02 97 178.4 97H141.8V80H160.4V84.2H175.8C180.16 84.2 183.31 82.82 185.23 80ZM166.4 22V44.6H180.4C187.4 44.6 190.8 41 190.8 33.2C190.8 25.6 187.6 22 180.8 22Z" />
        <path d="M219.3 32H237.3V44.4C240.5 36.4 247.1 32 256.5 32H260.3V47H255.3C243.7 47 237.3 53.4 237.3 65.5V76H219.3ZM231.3 80V97H213.3V80Z" />
        <path d="M261.5 64.5C261.5 44.9 275.09 31 294.25 31C311.49 31 324.23 42.26 326.6 58.8C326.86 60.64 327 62.54 327 64.5C327 66.04 326.92 67.54 326.75 69H280.39C280.72 71.61 281.35 73.96 282.24 76H263.22C262.1 72.47 261.5 68.61 261.5 64.5ZM317.73 80C312.59 91.03 301.82 98 288.25 98C274.68 98 263.91 91.03 258.77 80H278.59C281.03 83.07 284.34 84.8 288.25 84.8C292.16 84.8 295.47 83.07 297.91 80ZM307.97 58.8C306.5 49.73 301.37 44 294.25 44C287.13 44 282 49.73 280.53 58.8Z" />
        <path d="M333 53C333.8 39 344 31 361 31C379.4 31 389 39 389 54V76H371V65.4C368 67.2 363.8 68.2 359.4 69C352.75 70.19 348.86 72.11 347.86 76H330.23C331.71 65.47 340.38 60.98 354 58.8C365.6 56.94 371 55.8 371 50.8C371 46 367.4 43.4 360.4 43.4C353.6 43.4 350.3 46.6 349.6 53ZM383 80V97H365V89.4C361.2 95 355 98 346.6 98C332.84 98 324.3 91.24 324.01 80H341.76C342.5 83.82 345.69 85.8 350.4 85.8C354.87 85.8 361.5 84.02 364 80Z" />
        <path d="M395.6 64.5C395.6 44.9 408.78 31 427.35 31C442.57 31 454.17 40.34 457.86 54.5H439.12C437.07 47.96 432.85 44 427.35 44C419.46 44 414.2 52.16 414.2 64.4C414.2 68.88 414.9 72.81 416.18 76H397.27C396.18 72.47 395.6 68.61 395.6 64.5ZM449.93 80C444.95 91.03 434.5 98 421.35 98C408.2 98 397.75 91.03 392.77 80H412.37C414.64 83.07 417.71 84.8 421.35 84.8C424.99 84.8 428.06 83.07 430.33 80Z" />
        <path d="M463.06 27C466.66 17.8 472.66 7.6 481.06 0V41.6C484.66 34.8 491.26 31 499.86 31C515.46 31 524.06 40.4 524.06 57V76H506.06V60C506.06 50 502.06 45 494.46 45C486.26 45 481.06 51 481.06 61V76H463.06ZM475.06 80V97H457.06V80ZM518.06 80V97H500.06V80Z" />
      </g>
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 16 16 4M5 4h11v11" stroke="currentColor" fill="none" strokeWidth="1.9" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12H21" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12H21M12 3V21" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}

function DisplayTypeDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="defs">
      <defs>
        <path id="sb-B" fillRule="evenodd" d="M2 1h33q23 0 23 18 0 11-11 15 14 3 14 17 0 21-25 21H2zm16 13v15h15q9 0 9-8 0-7-10-7zm0 27v18h17q10 0 10-9t-11-9z" />
        <path id="sb-u" d="M2 19h15v30q0 11 9 11 12 0 12-14V19h15v53H38v-8q-6 9-17 9Q2 73 2 52Z" />
        <path id="sb-i" d="M2 0h15v13H2zm0 19h15v53H2Z" />
        <path id="sb-l" d="M2 0h15v72H2Z" />
        <path id="sb-d" fillRule="evenodd" d="M41 0h15v72H41v-7q-5 8-16 8Q1 73 1 45.5T25 18q11 0 16 8ZM29 30Q17 30 17 45.5T29 61q12.5 0 12.5-15.5T29 30Z" />
        <path id="sb-o" fillRule="evenodd" d="M28.5 18C45 18 56 29 56 45.5S45 73 28.5 73 1 62 1 45.5 12 18 28.5 18Zm0 12.4c-8.1 0-12 6.1-12 15.1s3.9 15.1 12 15.1 12-6.1 12-15.1-3.9-15.1-12-15.1Z" />
        <path id="sb-n" d="M2 19h15v8q6-9 17-9 19 0 19 21v33H38V42q0-11-9-11-12 0-12 14v27H2Z" />
        <path id="sb-e" fillRule="evenodd" d="M54 55Q49 73 28 73 1 73 1 45.5 1 18 28 18q28 0 27 32H16q1 12 13 12 8 0 10-7ZM16 40h23q-1-11-11-11T16 40Z" />
        <path id="sb-t" d="M8 5h15v14h11v12H23v22q0 7 7 7h4v12q-3 .6-8 .6-18 0-18-16V31H0V19h8Z" />
        <g id="sb-h"><use href="#sb-n" /><path d="M2 0h15v24H2z" /></g>
        <path id="sb-x" d="M0 19h17l10 16 10-16h17L36 45l19 27H37L27 55 16 72H-1l19-27Z" />
        <g id="sb-build"><use href="#sb-B" /><use href="#sb-u" x="62" /><use href="#sb-i" x="118" /><use href="#sb-l" x="139" /><use href="#sb-d" x="159" /></g>
      </defs>
    </svg>
  );
}

function Email() {
  return <a className="inline-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

type Booking = { event: string | null };

function CallButton({
  event,
  compactMobile = false,
}: Booking & { compactMobile?: boolean }) {
  if (!isValidEvent(event)) {
    return (
      <p className="fallback">
        Online scheduling is unavailable. Email <Email /> to ask about a call.
      </p>
    );
  }
  return (
    <a className="button" href={event}>
      {compactMobile ? (
        <span><span className="book">Book a </span>free 20-min call</span>
      ) : (
        <span>Book a free 20-min call</span>
      )}
      <ArrowIcon />
    </a>
  );
}

function QuotePress() {
  const [values, setValues] = useState<FieldValues>(DEFAULT_VALUES);
  const [focusedId, setFocusedId] = useState<keyof FieldValues | null>(null);
  const [badEdit, setBadEdit] = useState(false);
  const [slipOpen, setSlipOpen] = useState(false);
  const previousRef = useRef<Partial<FieldValues>>({});
  const cancelledRef = useRef(false);
  const inputRefs = useRef<Partial<Record<keyof FieldValues, HTMLInputElement | null>>>({});
  const tearRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const printRef = useRef<HTMLButtonElement>(null);

  const parsedEntries = FIELDS.map(spec => ({
    spec,
    value: parseField(spec.id, values[spec.id], spec.max),
  }));

  const firstInvalid = parsedEntries.find(entry => entry.value === null);
  const problem = firstInvalid
    ? `${firstInvalid.spec.label} must be 0–${firstInvalid.spec.max} (up to 2 decimals).`
    : "";

  const estimate = firstInvalid
    ? null
    : computeEstimate({
        hours: parsedEntries[0]!.value!,
        rate: parsedEntries[1]!.value!,
        materials: parsedEntries[2]!.value!,
        margin: parsedEntries[3]!.value!,
      });

  const isBlocked = Boolean(badEdit && estimate && estimate.discrepancy > 0);
  const badEditMatches = Boolean(badEdit && estimate && estimate.discrepancy === 0);

  useEffect(() => {
    if (!focusedId) return;
    inputRefs.current[focusedId]?.select();
  }, [focusedId]);

  useEffect(() => {
    if (!slipOpen) return;
    const root = document.getElementById("root");
    const trigger = tearRef.current;
    if (root) root.inert = true;
    dismissRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSlipOpen(false);
        return;
      }
      if (event.key === "Tab") {
        const first = dismissRef.current;
        const last = printRef.current;
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      if (root) root.inert = false;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [slipOpen]);

  function closeSlip() {
    setSlipOpen(false);
  }

  function stepField(spec: (typeof FIELDS)[number], direction: -1 | 1) {
    const current = parseField(spec.id, values[spec.id], spec.max);
    if (current === null) return;
    const next = Math.min(spec.max * 100, Math.max(0, current + spec.step * 100 * direction));
    setValues(prev => ({ ...prev, [spec.id]: formatField(spec.id, next) }));
  }

  function resetAll() {
    setValues(DEFAULT_VALUES);
    setBadEdit(false);
  }

  const displayQuote = estimate ? formatMoney(isBlocked ? estimate.brokenQuote : estimate.quote) : "";
  const quoteScale = displayQuote ? `${Math.min(1, 9.8 / displayQuote.length)}em` : "1em";

  return (
    <>
      <section
        className="machine"
        aria-label="Quote Press job estimator. Change the numbers or test what happens when someone uses markup instead of margin."
      >
        <svg className="cord" viewBox="0 0 530 236" aria-hidden="true">
          <defs>
            <path id="sb-wire" d="M32 223C37 145 149 186 158 92C166 7 58 3 80 82C114 201 376 92 550 114" fill="none" />
          </defs>
          <use href="#sb-wire" stroke="#171610" strokeWidth="14" />
          <use href="#sb-wire" stroke="#2e2e29" strokeWidth="11" y="-1" />
          <use href="#sb-wire" stroke="#44443d" strokeWidth="6" y="-2" />
          <use href="#sb-wire" stroke="#65655b" strokeWidth="2" y="-3" />
          <use href="#sb-wire" stroke="#151510" strokeWidth="13" strokeDasharray="1 3" opacity=".3" />
        </svg>
        <svg className="note" overflow="visible" viewBox="0 0 166 138" aria-hidden="true">
          <g strokeWidth="2.6">
            <path d="M6 18Q20 14 41 14M28 15Q20 31 15 52M31 31L25 51Q38 24 43 33M47 31Q38 63 60 33M61 30Q49 78 37 71Q26 64 62 49M88 10l-9 34q-3 15 11 1M73 29l26-3M98 52l13-43q-13 33-12 42 24-36 16-12t8 6M124 43q19-6 15-13t-14 7q-8 26 21 6" />
            <path d="M21 58 9 98m23-25L13 85l13 13M36 89c21-4 18-23 6-12-11 10-7 30 10 15M62 74c-6 24 1 32 16 1-5 25-13 48-23 42-9-7 15-17 26-23M105 77c-4-8-19-2-16 4 2 4 13 6 10 12-3 6-15 8-18 1M125 60l-10 26m-3 10-1 2" />
            <path d="M84 115q3 31 43 32m-12-13 13 13-17 8" />
          </g>
        </svg>

        <div className="feed">
          <div className="slot" />
          <div className="sheet">
            <div className={isBlocked ? "ticket is-blocked" : "ticket"}>
              <div className="grain" />
              <div role="status" aria-atomic="true">
                <div className={isBlocked ? "paper-top blocked" : "paper-top"}>
                  {problem ? "Check your entry" : isBlocked ? "Quote blocked" : badEditMatches ? "Same price" : "Job estimate"}
                </div>
                {problem ? (
                  <div className="error">{problem}</div>
                ) : estimate ? (
                  <div>
                    <div className={isBlocked ? "total blocked" : "total"}>
                      <span key={displayQuote} style={{ fontSize: quoteScale }}>{displayQuote}</span>
                    </div>
                    {isBlocked ? (
                      <p className="ticket-detail mistake">
                        Margin gives {formatMoney(estimate.quote, true)}. With markup, you lose {formatMoney(estimate.discrepancy, true)} in profit.
                      </p>
                    ) : (
                      <div className="ticket-detail">
                        <span>Cost {formatMoney(estimate.cost, true)}</span>
                        <span>Profit {formatMoney(estimate.profit, true)}</span>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="unit">
          <div className="grain" />
          <div className="machine-head">
            <div className="brandname">
              <svg className="mark" viewBox="0 0 34.16 42.35" aria-hidden="true">
                <path fill="currentColor" d="M33.36 12.71H24.99C24.85 8.28 22.92 6.21 19.34 6.21C15.76 6.21 13.6 8.09 13.6 11.48C13.6 14.59 15.58 15.53 21.6 17.04C29.6 19.04 34.16 22.4 34.16 29.65C34.16 29.73 34.16 29.8 34.16 29.88H25.16C24.98 27.01 22.84 26.03 17.36 24.66C9.84 22.78 4.75 19.01 4.75 12.14C4.75 4.8 10.21 0 19.15 0C27.62 0 32.89 4.52 33.36 12.71ZM29.57 33.88C27.93 39.28 22.91 42.35 15.15 42.35C7.06 42.35 1.79 39.25 0 33.88H8.38C9.41 35.2 12.24 36.14 15.06 36.14C17.37 36.14 19.15 35.36 20.18 33.88Z" />
              </svg>
              <strong>Quote Press</strong>
            </div>
            <span className="vents" />
            <span className="model">SB–01</span>
          </div>

          <div className="board">
            {parsedEntries.map(({ spec, value }) => {
              const text = values[spec.id];
              const sizeClass = text.length > 8 ? "longest" : text.length > 6 ? "long" : "";
              return (
                <div className="line" key={spec.id}>
                  <label htmlFor={spec.id}>{spec.label}</label>
                  <div className="readout">
                    <input
                      ref={el => {
                        inputRefs.current[spec.id] = el;
                      }}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      spellCheck={false}
                      id={spec.id}
                      className={sizeClass}
                      aria-label={spec.ariaLabel}
                      aria-invalid={value === null}
                      value={text}
                      onFocus={() => {
                        cancelledRef.current = false;
                        previousRef.current[spec.id] = text;
                        if (value !== null) {
                          setValues(prev => ({ ...prev, [spec.id]: String(value / 100) }));
                        }
                        setFocusedId(spec.id);
                      }}
                      onChange={e => {
                        const nextText = e.currentTarget.value;
                        setValues(prev => ({ ...prev, [spec.id]: nextText }));
                      }}
                      onBlur={e => {
                        setFocusedId(curr => (curr === spec.id ? null : curr));
                        if (cancelledRef.current) {
                          cancelledRef.current = false;
                          return;
                        }
                        const parsed = parseField(spec.id, e.currentTarget.value, spec.max);
                        if (parsed !== null) {
                          setValues(prev => ({ ...prev, [spec.id]: formatField(spec.id, parsed) }));
                        }
                      }}
                      onKeyDown={e => {
                        if (e.key === "Escape") {
                          const prevVal = previousRef.current[spec.id];
                          if (prevVal !== undefined) {
                            cancelledRef.current = true;
                            setValues(prev => ({ ...prev, [spec.id]: prevVal }));
                          }
                          e.currentTarget.blur();
                        }
                        if (e.key === "Enter") e.currentTarget.blur();
                        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                          e.preventDefault();
                          stepField(spec, e.key === "ArrowUp" ? 1 : -1);
                        }
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="key"
                    aria-label={spec.decLabel}
                    disabled={value === 0 || value === null}
                    onClick={() => stepField(spec, -1)}
                  >
                    <MinusIcon />
                  </button>
                  <button
                    type="button"
                    className="key"
                    aria-label={spec.incLabel}
                    disabled={value === spec.max * 100 || value === null}
                    onClick={() => stepField(spec, 1)}
                  >
                    <PlusIcon />
                  </button>
                </div>
              );
            })}

            <div className="action-keys">
              <button
                type="button"
                className="key"
                aria-label="Reset example values"
                title="Reset example values"
                onClick={resetAll}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 11a8 8 0 1 1 1.4 6M4 4v7h7" />
                </svg>
              </button>
              <button
                type="button"
                ref={tearRef}
                className="key tear"
                aria-haspopup="dialog"
                disabled={Boolean(problem) || isBlocked}
                onClick={() => setSlipOpen(true)}
              >
                <span>Tear off estimate</span>
                <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
                  <path d="M5 21V3h14v18l-3.5-2-3.5 2-3.5-2Z M8 8h8m-8 4h6" />
                </svg>
              </button>
            </div>

            <div className="gate-bar">
              <span className={problem || isBlocked ? "gate-state blocked" : "gate-state pass"}>
                <span className="led" aria-hidden="true" />
                {problem ? "Check input" : isBlocked ? "Markup instead of margin" : badEditMatches ? "Prices match" : "Quote ready"}
              </span>
              <button
                type="button"
                className={badEdit ? "key gate-btn is-fix" : "key gate-btn"}
                disabled={Boolean(problem)}
                onClick={() => setBadEdit(prev => !prev)}
              >
                <span>{badEdit ? "Use margin" : "Test bad math"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {slipOpen && estimate
        ? createPortal(
            <div
              className="modal-backdrop"
              onClick={e => {
                if (e.target === e.currentTarget) closeSlip();
              }}
            >
              <div className="modal" role="dialog" aria-modal="true" aria-labelledby="slip-title">
                <div className="slip">
                  <div className="slip-top">
                    <h2 id="slip-title">Job estimate</h2>
                    <Wordmark width={78} />
                  </div>
                  <dl>
                    <div>
                      <dt>{estimate.hours / 100} h × {formatMoney(estimate.rate)}/h</dt>
                      <dd>{formatMoney(estimate.labor)}</dd>
                    </div>
                    <div>
                      <dt>Materials</dt>
                      <dd>{formatMoney(estimate.materials)}</dd>
                    </div>
                    <div>
                      <dt>Total cost</dt>
                      <dd>{formatMoney(estimate.cost)}</dd>
                    </div>
                    <div>
                      <dt>Profit ({estimate.margin / 100}% target)</dt>
                      <dd>{formatMoney(estimate.profit)}</dd>
                    </div>
                    <div>
                      <dt>Quote</dt>
                      <dd>{formatMoney(estimate.quote)}</dd>
                    </div>
                  </dl>
                  <small>
                    Sample estimate in USD before tax, calculated on target gross margin.
                  </small>
                </div>
                <div className="slip-actions">
                  <button ref={dismissRef} className="button small" type="button" onClick={closeSlip}>
                    Back to edit
                  </button>
                  <button ref={printRef} className="button" type="button" onClick={() => window.print()}>
                    Print / Save PDF
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

const exampleFiles = [
  {
    label: "Follow-ups",
    title: "Quote follow-ups",
    description: "Quotes waiting a week or more for a reply.",
    rows: [
      ["Westside Mill", "$3,200", "12 days"],
      ["Hale Electric", "$960", "9 days"],
      ["Market Hall", "$1,475", "7 days"],
    ],
  },
  {
    label: "Crew board",
    title: "Daily crew and job board",
    description: "Where each crew goes and what to bring.",
    rows: [
      ["Crew A", "Market Hall", "Ladders"],
      ["Crew B", "Westside Mill", "Lift"],
      ["Crew C", "Hale Electric", "Conduit"],
    ],
  },
  {
    label: "Approvals",
    title: "Purchase approvals",
    description: "Orders over $500 need the owner’s OK.",
    rows: [
      ["Lift rental", "$825", "Review"],
      ["Cable reels", "$620", "Review"],
      ["Work gloves", "$80", "Cleared"],
    ],
  },
];

function ExampleFiles() {
  const [selected, setSelected] = useState(exampleFiles[0]!);
  return (
    <div className="file-box">
      <div className="dividers" role="group" aria-label="Sample tools">
        {exampleFiles.map(file => (
          <button key={file.label} type="button" aria-pressed={file === selected}
            onClick={() => setSelected(file)}>
            {file.label}
          </button>
        ))}
      </div>
      <div className="file-stack" aria-live="polite" aria-atomic="true">
        {exampleFiles.map(file => (
          <div className="record" key={file.label} aria-hidden={file !== selected}>
            <h3>{file.title}</h3>
            <p>{file.description}</p>
            <ul>
              {file.rows.map(([name, detail, result]) => (
                <li key={name}><strong>{name}</strong><span>{detail}</span><span>{result}</span></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="drawer"><span>Sample files</span></div>
    </div>
  );
}

export function Home({ event }: Booking) {
  useLayoutEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("offscreen", !isIntersecting);
      }
    });
    document.querySelectorAll(".machine, .steps, .file-box, .portrait, .close").forEach(el => {
      el.classList.add("animated", "offscreen");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <main>
      <DisplayTypeDefs />
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="pitch">
            <h1 aria-label="Build one tool with me. Build the next without me.">
              <svg aria-hidden="true" className="type" viewBox="0 0 622 76" fill="currentColor">
                <use href="#sb-build" />
                <use href="#sb-o" x="238" />
                <use href="#sb-n" x="295" />
                <use href="#sb-e" x="350" />
                <use href="#sb-t" x="425" />
                <use href="#sb-o" x="460" />
                <use href="#sb-o" x="517" />
                <use href="#sb-l" x="575" />
              </svg>
              <i>with me.</i>
              <svg aria-hidden="true" className="type" viewBox="0 0 622 76" fill="currentColor">
                <use href="#sb-build" />
                <use href="#sb-t" x="236" />
                <use href="#sb-h" x="272" />
                <use href="#sb-e" x="327" />
                <use href="#sb-n" x="402" />
                <use href="#sb-e" x="457" />
                <use href="#sb-x" x="512" />
                <use href="#sb-t" x="567" />
              </svg>
              <i>without me.</i>
            </h1>
            <p className="lede">
              Pick one thing your team wishes it had a real tool for — quoting, job intake, scheduling, or approvals. In 2–4 weeks, we’ll build it together, set up your own AI build system, and teach your team to run it.
            </p>
            <div className="cta">
              <CallButton event={event} compactMobile />
              <div className="rate">
                <b>$4,500 flat</b>
                Founding client rate
              </div>
            </div>
          </div>
          <div className="stage">
            <QuotePress />
          </div>
        </div>
      </section>

      <section className="work section" id="how">
        <div className="wrap">
          <div className="split">
            <h2>Where does work get held up?</h2>
            <p className="prose">
              Maybe the office takes job requests by email, the crew works from a whiteboard, and you’re the only one who knows when a purchase needs approval. We’ll pick one place to start.
            </p>
          </div>
          <div className="steps">
            <div className="step">
              <h3>Show me a recent job</h3>
              <p>
                Show me what came in, who needed it next, and what they had to chase down before they could start.
              </p>
            </div>
            <div className="step">
              <h3>We build in your rules</h3>
              <p>
                If a crew needs a site address before dispatch, we’ll make the job board flag missing addresses. We’ll test that rule every time the tool changes.
              </p>
            </div>
            <div className="step">
              <h3>Your team makes a change</h3>
              <p>
                Say you want a contact number on every job, too. I’ll walk your team through adding that rule, testing it on past jobs, and approving the update.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section second" id="second">
        <div className="wrap split">
          <div>
            <h2>What would you build next?</h2>
            <p className="prose">
              You’ve got the build system, the checks, and the know-how to build it yourselves.
            </p>
          </div>
          <ExampleFiles />
        </div>
      </section>

      <section className="wrap section split pricing" id="pricing">
        <div>
          <h2 className="price">$4,500 <span>flat</span></h2>
          <CallButton event={event} />
          <div className="price-note">
            <p>Founding rate for my first 3 clients while I build public case studies. $7,500+ after that.</p>
            <p>You don’t need a developer to run it. After training, you or your operations manager can make and approve changes.</p>
            <p>You pay for AI and hosting directly, typically $50–$150 a month. There’s no ongoing retainer to me.</p>
          </div>
        </div>
        <div className="prose">
          <h3>What you get</h3>
          <p>
            One working internal tool, your own AI build system, automatic checks, and hands-on training. You own the code and decide when changes go live.
          </p>
          <h3>When you pay</h3>
          <p>
            Half to start and half when I’ve delivered both the tool and the build system.
          </p>
          <h3>Is this a fit?</h3>
          <p>
            You own or run a business with 5–50 people and can sign off on the project. I don’t build public apps shared by multiple businesses, replace entire ERP systems, or work in regulated industries.
          </p>
        </div>
      </section>

      <section className="wrap section split about" id="josh">
        <img className="portrait" src={portrait} width="384" height="384" alt="Josh Auman" />
        <div>
          <h2>I’m Josh Auman.</h2>
          <div className="prose">
            <p>
              I’m a general manager, not a programmer. I build internal tools for the people who run day-to-day operations.
            </p>
            <p>
              I use one AI model to write changes, a second to review them, and automated checks to catch mistakes before anyone sees them.
            </p>
            <p>
              I documented the whole system publicly in Stacked so you can see how it works before we ever talk.
            </p>
          </div>
          <a className="link" href="https://sobreach.github.io/stacked/">
            See my setup in Stacked
            <ArrowIcon />
          </a>
        </div>
      </section>

      <section className="close">
        <div className="wrap">
          <h2>What tool should your team build first?</h2>
          <div className="close-cta">
            <CallButton event={event} />
            <p>
              Bring one real bottleneck. 20 minutes, zero pitch.
              <br />
              Scheduling on Cal.com · <a href="/privacy/">Privacy</a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export function Privacy() {
  return (
    <main className="notice wrap">
      <p className="eyebrow">SoBreach · Pre-LLC Notice</p>
      <h1>Privacy &amp; records</h1>
      <p className="lede">
        I’m Josh Auman. I operate SoBreach independently as an individual. The LLC will be formed and verified before either party signs. Email <Email /> to ask a question or request access, correction, or deletion.
      </p>
      <h2>Visiting this site</h2>
      <p>
        Cloudflare Pages processes connection details such as your IP address, browser, and requested page to deliver and protect this site. Quote Press runs strictly in this browser. Your numbers aren’t sent to me or saved by this page. I use no tracking scripts or intake forms here.
      </p>
      <h2>Scheduling a call</h2>
      <p>
        When you follow a booking link, you leave this site. Cal.com asks for your name, business email, company, approximate team size, and what you’d like to build first. You can also describe what your team uses today and add guests. Cal.com receives those details along with your time zone and appointment time. Leave out credentials, code, customer records, and sensitive information.
      </p>
      <p>
        Cal.com uses those details to schedule, confirm, reschedule, or cancel your call. My connected Google Calendar checks for conflicts and stores event details, including the time, attendees, and meeting link. Cal Video handles the audio and video when you join. See{" "}
        <a className="inline-link" href="https://cal.com/privacy">
          Cal.com’s privacy notice
        </a>
        .
      </p>
      <h2>My private prospect tracker</h2>
      <p>
        Only I access this separate tracker. I keep a contact or prospect reference, business context, fit, conversation notes, follow-up, status, and any payment milestones. I use it to assess fit, follow up, and track agreed work and payments.
      </p>
      <h2>How long I keep records</h2>
      <p>
        Each month I review inactive prospects and delete their entire tracker entry and booking records under my control once 12 months have passed since our last contact. I keep records needed for active work, accounting, or legal obligations for as long as needed for those purposes.
      </p>
      <p>
        Providers manage their own logs and backups under their own policies. If you request a correction or deletion, I’ll explain what I can change, what I need to retain, and what requires a request to a provider.
      </p>
      <a className="link back-link" href="/">
        Back to SoBreach
      </a>
    </main>
  );
}
