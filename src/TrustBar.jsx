import {
  FiTruck,
  FiRefreshCw,
  FiMessageCircle,
  FiMapPin,
} from "react-icons/fi";
import Reveal from "./Reveal";
import { useSettings } from "./SettingsContext";

const ITEMS = [
  { icon: FiTruck, key: "delivery" },
  { icon: FiRefreshCw, key: "exchange" },
  { icon: FiMessageCircle, key: "support" },
  { icon: FiMapPin, key: "cover" },
];

export default function TrustBar() {
  const { t } = useSettings();

  return (
    <section className="trust">
      {ITEMS.map(({ icon: Icon, key }, i) => (
        <Reveal key={key} className="trust__item" delay={i * 100}>
          <Icon size={26} />
          <strong>{t(`trust.${key}.title`)}</strong>
          <span>{t(`trust.${key}.text`)}</span>
        </Reveal>
      ))}
    </section>
  );
}
