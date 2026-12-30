import video from "./assets/below-the-waterline.mp4";
import poster from "./assets/below-the-waterline.webp";

export const title = "Below the waterline";

/** The film about this setup. Its captions are part of the picture. */
export function Film() {
  return (
    <>
      <h2>{title}</h2>
      <video src={video} poster={poster} aria-label={title} controls autoPlay playsInline />
      <p>How my setup works, in under two minutes. The footage and voice are AI-generated.</p>
    </>
  );
}
