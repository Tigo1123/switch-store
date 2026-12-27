import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminProducts from "./AdminProducts";
import Logo from "./Logo";
import { errorText } from "./adminApi";
import { useSettings } from "./SettingsContext";
import { supabase } from "./supabase";
import "./admin.css";

function SignIn({ expired }) {
  const { t } = useSettings();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      // عند النجاح يغيّر onAuthStateChange الصفحة
    } catch (err) {
      setError(
        err.code === "invalid_credentials"
          ? t("admin.err.login")
          : errorText(err, t),
      );
      setBusy(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={submit}>
      <h1 className="admin-title">{t("admin.signin")}</h1>
      {expired && <p className="admin-notice">{t("admin.err.session")}</p>}
      <label className="admin-field">
        <span>{t("admin.email")}</span>
        <input
          className="field"
          type="email"
          dir="ltr"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="admin-field">
        <span>{t("admin.password")}</span>
        <input
          className="field"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      <button className="product__btn" disabled={busy}>
        {t(busy ? "admin.wait" : "admin.signin")}
      </button>
    </form>
  );
}

// بعد الدخول: هل هذا المستخدم موجود في جدول admins؟
function AdminGate({ user }) {
  const { t } = useSettings();
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const { data, error } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (error) throw error;
        if (!cancelled) setStatus(data ? "admin" : "denied");
      } catch (err) {
        if (cancelled) return;
        console.error("Could not check the admins table:", err);
        setStatus("error");
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [user.id, attempt]);

  if (status === "admin") return <AdminProducts />;
  if (status === "checking") {
    return <p className="col__status">{t("loading")}</p>;
  }

  return (
    <div className="admin-card">
      <p className="admin-error" role="alert">
        {t(status === "denied" ? "admin.notAdmin" : "admin.err.check")}
      </p>
      <p className="admin-muted" dir="ltr">
        {user.email}
      </p>
      {status === "error" && (
        <button
          className="product__btn"
          onClick={() => {
            setStatus("checking");
            setAttempt(attempt + 1);
          }}
        >
          {t("admin.retry")}
        </button>
      )}
    </div>
  );
}

export default function Admin() {
  const { lang, setLang, t } = useSettings();
  // undefined: لم نعرف بعد، null: غير مسجّل
  const [user, setUser] = useState(supabase ? undefined : null);
  // آخر مستخدم: إذا انتهت الجلسة فجأة نخفي صفحته ولا نمسح ما كتبه
  const [lastUser, setLastUser] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session) setLastUser(session.user);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t("admin.title")} | Switch`;
    return () => {
      document.title = previous;
    };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  async function signOut() {
    setLastUser(null);
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) console.error("Could not sign out:", error);
  }

  const shownUser = user || lastUser;

  return (
    <div className="admin">
      <header className="admin-bar">
        <span className="admin-bar__brand">
          <Logo size={34} />
          <span className="gold-text">{t("admin.title")}</span>
        </span>
        <div className="admin-bar__actions">
          <button
            className="switch-btn"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          >
            {lang === "ar" ? "EN" : "عربي"}
          </button>
          <Link className="switch-btn" to="/">
            {t("admin.store")}
          </Link>
          {user && (
            <button className="switch-btn" onClick={signOut}>
              {t("admin.signout")}
            </button>
          )}
        </div>
      </header>

      <main className="admin-main">
        {!supabase ? (
          <p className="admin-error">{t("admin.err.config")}</p>
        ) : user === undefined ? (
          <p className="col__status">{t("loading")}</p>
        ) : (
          <>
            {!user && <SignIn expired={Boolean(lastUser)} />}
            {shownUser && (
              <div key={shownUser.id} hidden={!user}>
                <AdminGate user={shownUser} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
