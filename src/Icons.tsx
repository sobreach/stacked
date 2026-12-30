function symbol(path: string) {
  return function SymbolIcon({ size = 18 }: { size?: number }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="symbol"
      >
        <path d={path} />
      </svg>
    );
  };
}

export const ArchitectureIcon = symbol("M3 8 12 3l9 5-9 5z M2 12l10 5.5L22 12M3 16.5l9 5 9-5");
export const WorkflowIcon = symbol("M6 8v8 M9 5h4q5 0 5 5v1 M15 9l3 3 3-3 M3 3h6v5H3z M3 16h6v5H3z M15 16h6v5h-6z");
export const Library = symbol("M3 4h5v16H3z M11 4v16 M14 5l4-1 4 15-4 1z M3 8h5 M3 17h5");
export const SetupIcon = symbol("M2 6l2 2 4-5M11 6h10M2 13l2 2 4-5M11 13h10M3 20h4M11 20h10");
export const Radio = symbol("M4 5a10 10 0 0 0 0 14 M20 5a10 10 0 0 1 0 14 M7.5 8a5.6 5.6 0 0 0 0 8 M16.5 8a5.6 5.6 0 0 1 0 8 M12 10l2 2-2 2-2-2z");
export const Hub = symbol("M3 6h18l1 2v8l-1 2H3l-1-2V8zM2 13h20M6 16h2m9 0h1M6 9.5h3");
export const Build = symbol("m7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18");
export const Debug = symbol("M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5M2 12h5l3-5 4 10 3-5h5");
export const Review = symbol("M1 12Q12 -3 23 12Q12 27 1 12zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0");
export const Laptop = symbol("M4 16V5h16v11M1 17h22l-2 2H3zM8 8l2 2-2 2m4 0h4");
export const Phone = symbol("M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2ZM10 5h4M10 19h4");
export const Machine = symbol("M2 4h20v6H2zM2 14h20v6H2zM5 7h1m-1 10h1");
export const Service = symbol("M4 7l8-5 8 5v10l-8 5-8-5zM4 7l8 5 8-5M12 12v10");
export const Power = symbol("M12 2v10M7 5a9 9 0 1 0 10 0");
export const Scan = symbol("M3 8V3h5M16 3h5v5M3 16v5h5M16 21h5v-5M8 12h8M12 8v8");
export const BookOpen = symbol("M12 6 4 4H2v14l10 2 10-2V4h-2zM12 6v14");
export const Terminal = symbol("M2 5h20v14H2zM6 9l3 3-3 3m6 0h5");
export const Branch = symbol("M5 8v8M8 5h7l4 4v7M3 3h5v5H3zM3 16h5v5H3zM16 16h5v5h-5z");
export const ShieldCheck = symbol("M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6");
export const GitPullRequest = symbol("M5 7v10M11 5h5q3 0 3 3v9M14 2l-3 3 3 3M3 3h4v4H3zM3 17h4v4H3zM17 17h4v4h-4z");
