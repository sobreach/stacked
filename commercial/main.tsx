import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Moon, Sun } from "lucide-react";
import { Home, Privacy } from "./Site";

const privacy = location.pathname.startsWith("/privacy/");

function Header() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === "light");
  function toggle() {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setLight(!light);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // The current page still works when storage is blocked.
    }
  }
  return (
    <header>
      <nav className="wrap" aria-label="Main">
        <a className="logo" aria-label="SoBreach home" href="/" />
        {privacy ? <a href="/">Home</a> : <>
          <a href="#setup">Setup</a>
          <a href="#pricing">Pricing</a>
        </>}
        <button onClick={toggle} aria-label={light ? "Dark mode" : "Light mode"}>
          {light ? <Moon /> : <Sun />}
          {light ? "Dark" : "Light"}
        </button>
      </nav>
    </header>
  );
}

createRoot(document.getElementById("root")!).render(
  <>
    <Header />
    {privacy ? <Privacy /> : <Home event="https://cal.com/sobreach/fit" />}
    <footer className="wrap">
      <span>SoBreach · Josh Auman</span>
      <a href={privacy ? "/" : "/privacy/"}>{privacy ? "Home" : "Privacy"}</a>
    </footer>
  </>,
);
