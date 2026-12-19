import Logo from "./Logo";
import { WHATSAPP_NUMBER, INSTAGRAM_URL } from "./config";

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer__brand">
        <Logo size={56} />
        <span className="footer__name gold-text">Switch</span>
        <p className="footer__tag">Timeless style. Endless confidence.</p>
      </div>

      <div className="footer__col">
        <span className="eyebrow">Contact</span>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
          Instagram
        </a>
      </div>

      <div className="footer__col">
        <span className="eyebrow">Explore</span>
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#collection">Collection</a>
      </div>

      <p className="footer__copy">
        © {new Date().getFullYear()} Switch. All rights reserved.
      </p>
    </footer>
  );
}
