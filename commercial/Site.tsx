import { useState } from "react";
import portrait from "./josh.jpg";
import { ArrowUpRight, CircleCheck, CirclePause, ReceiptText } from "lucide-react";

function Quote() {
  const [quantity, setQuantity] = useState(2);
  const hold = quantity === 3;
  return (
    <section className="quote" aria-labelledby="quote">
      <div className="row">
        <h2 id="quote"><ReceiptText /> Customer quote</h2>
        <span className="label">Simulation</span>
      </div>
      <p>Fictional order · $100 per unit · 10% off at either quantity. No fees or tax.</p>
      <div className="row">
        <strong>Quantity</strong>
        <div className="switch" role="group" aria-label="Quantity">
          {[2, 3].map(n => (
            <button key={n} aria-pressed={quantity === n} onClick={() => setQuantity(n)}>
              {n} units
            </button>
          ))}
        </div>
      </div>
      <div role="status" aria-atomic="true">
        <dl className="totals">
          <div><dt>Approved total</dt><dd>${hold ? 270 : 180}</dd></div>
          <div><dt>App total</dt><dd>${hold ? 300 : 180}</dd></div>
        </dl>
        {hold ? (
          <p className="hold"><CirclePause /><span><strong>Hold the change.</strong> The app dropped the $30 discount.</span></p>
        ) : (
          <p className="pass"><CircleCheck /><span><strong>Pass.</strong> The totals match. Try changing the quantity to 3 units.</span></p>
        )}
      </div>
      <small>This runs only in your browser. It uses no customer data and can’t stop a real release.</small>
    </section>
  );
}

const contact = "auman.josh@gmail.com";
type Booking = { event: string | null };

function Email() {
  return <a href={`mailto:${contact}`}>{contact}</a>;
}

function Invitation({ event }: Booking) {
  if (!event || !/^https:\/\/cal\.com\/sobreach\/[a-z0-9-]+$/.test(event)) {
    return <p>Online scheduling is unavailable. Email <Email /> to ask about a call.</p>;
  }
  return (
    <div className="invitation">
      <small>Scheduling on Cal.com · <a href="/privacy/">Privacy</a></small>
      <a className="primary" href={event}>Book a free 20-minute call <ArrowUpRight /></a>
    </div>
  );
}

const controls = [
  ["Check the answer", "You approve the right result independently of the app. We turn that answer into a repeatable check."],
  ["Stop a bad release", "A failed check blocks the change on the protected release path. You decide when a passing change can go live."],
  ["Limit data access", "We agree which records the tools can read or change, set permissions and test those limits."],
  ["Control spending", "We set hard caps where the provider supports them. An alert only warns you. We agree who steps in to stop spending."],
  ["Practice recovery", "We restore a working version together in the test environment. You keep the steps and decide when to use them."],
];

export function Home({ event }: Booking) {
  return (
    <main>
      <div className="hero wrap">
        <div>
          <p className="label">AI Software Verification Setup</p>
          <h1>One more unit.<br />A $30 overcharge.</h1>
          <p className="lead">Your team edits a quote and the discount disappears. I help you catch mistakes like this before a change to your AI-built app reaches staff.</p>
          <Invitation event={event} />
        </div>
        <Quote />
      </div>
      <section className="wrap split" id="setup">
        <div>
          <p className="label">The setup</p>
          <h2>What stops the next mistake?</h2>
          <p>I install five controls in your environment. You keep the accounts, the working setup and the final say on every approval.</p>
          <p>Finding a bug means the check worked. I still have to demonstrate all five controls at handoff.</p>
        </div>
        <ol>{controls.map(([title, detail]) => (
          <li key={title}><h3>{title}</h3><p>{detail}</p></li>
        ))}</ol>
      </section>
      <section className="wrap split">
        <div>
          <p className="label">Who it fits</p>
          <h2>Bring one workflow you still check by hand.</h2>
          <p>For owners and general managers with buying authority, 5–50 employees and no engineering lead. You can be preparing a staff pilot or fixing a process that’s already causing trouble.</p>
        </div>
        <div>
          <h3>Unsure about GitHub? We can talk.</h3>
          <p>Before paid work, we’ll confirm the business result, the actual app’s GitHub repository, who owns it, its visibility and plan. We’ll check permissions, a separate test environment and a release path that enforces required checks.</p>
          <p>GitHub Free supports protection for public repositories. Private ones usually need Pro for an individual or Team for an organization, or an eligible Enterprise plan. Keep private code private. We’ll confirm support before we commit.</p>
        </div>
      </section>
      <section className="founder wrap">
        <img src={portrait} width="384" height="384" alt="Josh Auman" />
        <div>
          <p className="label">Your workshop lead</p>
          <h2>I’m Josh Auman.</h2>
          <p>My background is in business operations. I run SoBreach independently. When I build with AI, I want to see what changed, how it was checked and who gets to approve it.</p>
          <a href="https://sobreach.github.io/stacked/">See how I work in Stacked <ArrowUpRight /></a>
        </div>
      </section>
      <section className="wrap split" id="pricing">
        <div>
          <p className="label">One setup workshop</p>
          <h2>$3,500</h2>
          <p>One internal app, one workflow and up to five business scenarios you approve independently. Includes 14 days of installation corrections and clarification after handoff.</p>
        </div>
        <div>
          <h3>When you pay</h3>
          <p>I’ll form and verify the LLC before either of us signs. The $1,750 deposit is due after we both sign. The remaining $1,750 is due when I demonstrate the setup at handoff.</p>
          <h3>What’s outside the workshop</h3>
          <p>Public SaaS, regulated industries, certification, software repairs, unlimited support and production administration. No check guarantees a defect-free app.</p>
        </div>
      </section>
      <section className="wrap split call">
        <div>
          <p className="label">Free fit assessment</p>
          <h2>What should your app get right?</h2>
          <p>Bring one example. Leave out passwords, customer records, code and sensitive information.</p>
        </div>
        <div>
          <p>Choose a time in your time zone. Only Cal.com confirms the appointment. Use its confirmation to reschedule or cancel.</p>
          <Invitation event={event} />
          <small>Can’t schedule? Email <Email />.</small>
        </div>
      </section>
    </main>
  );
}

export function Privacy() {
  return (
    <main className="notice wrap">
      <p className="label">SoBreach</p>
      <h1>Privacy</h1>
      <p className="lead">I’m Josh Auman. I operate SoBreach as an individual. Email <Email /> to ask a question or request access, correction or deletion.</p>
      <h2>Visiting this site</h2>
      <p>Cloudflare Pages processes connection details such as your IP address, browser and requested page to deliver and protect this site. Your theme choice stays in this browser. The quote runs locally. I use no tracking scripts or intake forms here.</p>
      <h2>Scheduling a call</h2>
      <p>When you follow a booking link, you leave this site. Cal.com receives your name, business email, company and approximate size, the app and who built it, GitHub status and main concern, along with your time zone and appointment time. “Unsure” is fine. Leave out credentials, code, customer records and sensitive information.</p>
      <p>Cal.com uses those details to schedule, confirm, reschedule or cancel your call. My connected Google Calendar checks for conflicts and stores event details, including the time, attendees and meeting link. Cal Video handles the audio and video when you join. See <a href="https://cal.com/privacy">Cal.com’s privacy notice</a>.</p>
      <h2>My private prospect tracker</h2>
      <p>Only I access this separate tracker. I keep a contact or prospect reference, business context, fit, conversation notes, follow-up, status and any payment milestones. I use it to assess fit, follow up and track agreed work and payments.</p>
      <h2>How long I keep records</h2>
      <p>Each month I review inactive prospects and delete their entire tracker entry and booking records under my control once 12 months have passed since our last contact. I keep records needed for active work, accounting or legal obligations for as long as needed for those purposes.</p>
      <p>Providers manage their own logs and backups under their own policies. If you request a correction or deletion, I’ll explain what I can change, what I need to retain and what requires a request to a provider.</p>
      <a href="/">Back to SoBreach</a>
    </main>
  );
}
