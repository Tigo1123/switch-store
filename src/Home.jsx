import Hero from "./Hero";
import Philosophy from "./Philosophy";
import Collection from "./Collection";
import Info from "./Info";

export default function Home({ onAdd }) {
  return (
    <>
      <Hero />
      <Philosophy />
      <Collection onAdd={onAdd} />
      <Info />
    </>
  );
}
