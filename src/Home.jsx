import Hero from "./Hero";
import TrustBar from "./TrustBar";
import Philosophy from "./Philosophy";
import Collection from "./Collection";
import Info from "./Info";

export default function Home({ onAdd }) {
  return (
    <>
      <Hero />
      <TrustBar />
      <Philosophy />
      <Collection onAdd={onAdd} />
      <Info />
    </>
  );
}
