import film from "./assets/below-the-waterline.mp4";
import poster from "./assets/below-the-waterline.webp";
import { Modal } from "./Common";

const title = "Below the waterline";

/** The film about this setup. Its captions are part of the picture. */
export function Film({ close }: { close: () => void }) {
  return (
    <Modal title={title} close={close}>
      <h2>{title}</h2>
      <video src={film} poster={poster} aria-label={title} controls autoPlay playsInline />
      <p>How my setup works, in under two minutes. The footage and voice are AI-generated.</p>
    </Modal>
  );
}
