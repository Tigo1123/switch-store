import Hero from "./Hero";
import Philosophy from "./Philosophy";
import Collection from "./Collection";

export default function Home({ onAdd }) {
  return (
    <>
      <Hero />
      <Philosophy />
      <Collection onAdd={onAdd} />
    </>
  );
}
