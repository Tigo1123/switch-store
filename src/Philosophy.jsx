import Logo from "./Logo";
import Arrow from "./Arrow";

export default function Philosophy() {
  return (
    <section className="philosophy" id="about">
      {/* العمود 1: اللوغو */}
      <div className="philosophy__image philosophy__image--left">
        <Logo size={110} />
      </div>

      {/* العمود 2: النص */}
      <div className="philosophy__text">
        <span className="eyebrow">Our Philosophy</span>

        <h2 className="philosophy__title">
          Minimal in design.
          <br />
          Maximal in impact.
        </h2>

        <span className="gold-line" />

        <p className="philosophy__desc">
          Switch is more than fashion — it’s a statement of identity crafted for
          those who lead with confidence.
        </p>

        <a href="#journal" className="link-arrow">
          Read more <Arrow />
        </a>
      </div>

      {/* العمود 3: الصورة */}
      <img
        className="philosophy__image"
        src="/images/tag.jpg"
        alt="Clothes rack"
      />
    </section>
  );
}
