import { FaWhatsapp, FaInstagram, FaTiktok, FaFacebookF } from "react-icons/fa";

const ICONS = {
  whatsapp: FaWhatsapp,
  instagram: FaInstagram,
  tiktok: FaTiktok,
  facebook: FaFacebookF,
};

export default function SocialIcon({ name, size = 22 }) {
  const Icon = ICONS[name];
  return <Icon size={size} aria-hidden="true" />;
}
