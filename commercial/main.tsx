import { createRoot } from "react-dom/client";
import { ArrowIcon, CONTACT_EMAIL, Home, Privacy, Wordmark, isValidEvent } from "./Site";

const EVENT_URL = "https://cal.com/sobreach/fit";
const isPrivacy = location.pathname.startsWith("/privacy/");

function Header() {
  const valid = isValidEvent(EVENT_URL);
  return (
    <header className="wrap header" id="top">
      <a className="logo" href={isPrivacy ? "/" : "#top"} aria-label="SoBreach home">
        <Wordmark />
      </a>
      <nav className="nav" aria-label="Main">
        {isPrivacy ? (
          <a href="/">Home</a>
        ) : (
          <>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#josh">About Josh</a>
          </>
        )}
      </nav>
      {valid ? (
        <a className="button small" href={EVENT_URL}>
          Book a call
          <ArrowIcon />
        </a>
      ) : (
        <a className="button small" href={`mailto:${CONTACT_EMAIL}`}>
          Email Josh
        </a>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="wrap">
      <div className="foot">
        <a className="logo" href={isPrivacy ? "/" : "#top"} aria-label="SoBreach, back to top">
          <Wordmark />
        </a>
        <div className="footerlinks">
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a href={isPrivacy ? "/" : "/privacy/"}>{isPrivacy ? "Home" : "Privacy"}</a>
          <a href="#top">Back to top</a>
        </div>
      </div>
      <div className="legal">
        <p>
          Josh Auman operates SoBreach independently. The LLC will be formed and verified before either party signs.
        </p>
        <p>
          <b>Privacy.</b> Quote Press runs strictly in this browser. Your numbers aren’t sent to me or saved by this page. Booking a call takes you to Cal.com, where its privacy policy applies.
        </p>
      </div>
    </footer>
  );
}

createRoot(document.getElementById("root")!).render(
  <>
    <Header />
    {isPrivacy ? <Privacy /> : <Home event={EVENT_URL} />}
    <Footer />
  </>,
);
