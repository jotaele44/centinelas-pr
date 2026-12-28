import React, { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowRightLeft,
  Building2,
  Database,
  Droplets,
  FileSearch,
  GitBranch,
  Radar,
  PanelLeft,
  RadioTower,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useTheme } from "@/lib/ThemeContext";
import { useLanguage } from "@/lib/LanguageContext";
import { permitHomeEntry } from "@/lib/homeEntryGuard";
import brandMark from "@/assets/icon-64.png?inline";
import styles from "./AppShell.module.css";
import { SIDEBAR_OPACITY, useGlassSidebar } from "./useGlassSidebar";

const navGroups = [
  {
    id: "watch",
    en: "Watch",
    es: "Vigilancia",
    items: [
      { to: "/monitor", en: "Monitor", es: "Monitor", icon: Radar },
      { to: "/signals", en: "Signals", es: "Señales", icon: RadioTower },
      { to: "/matters", en: "Matters", es: "Asuntos", icon: FileSearch },
    ],
  },
  {
    id: "records",
    en: "Records",
    es: "Registros",
    items: [
      { to: "/entidades", en: "Entities", es: "Entidades", icon: Building2 },
      { to: "/sources", en: "Sources", es: "Fuentes", icon: Database },
      { to: "/pipeline", en: "Pipeline", es: "Pipeline", icon: GitBranch },
    ],
  },
  {
    id: "operations",
    en: "Operations",
    es: "Operaciones",
    items: [
      { to: "/water-disruption", en: "Water disruptions", es: "Interrupciones de agua", icon: Droplets },
      { to: "/handoff", en: "Handoff", es: "Handoff", icon: ArrowRightLeft },
    ],
  },
];

// The settings pill: a small popover with the sidebar opacity slider.
const SettingsPill = ({ sidebar, t }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const percent = Math.round(sidebar.opacity * 100);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const label = t("Sidebar settings", "Ajustes de la barra lateral");
  return (
    <div className={styles.settings} ref={rootRef}>
      {open ? (
        <div className={styles.settingsPanel} id={panelId} role="group" aria-label={label}>
          <div className={styles.opacityRow}>
            <label htmlFor={`${panelId}-opacity`}>{t("Sidebar opacity", "Opacidad de la barra lateral")}</label>
            <output htmlFor={`${panelId}-opacity`}>{percent}%</output>
          </div>
          <input
            id={`${panelId}-opacity`}
            type="range"
            min={SIDEBAR_OPACITY.min * 100}
            max={SIDEBAR_OPACITY.max * 100}
            step={1}
            value={percent}
            aria-valuetext={`${percent}%`}
            onChange={(event) => sidebar.setOpacity(Number(event.target.value) / 100)}
          />
          <button type="button" className={styles.resetButton} onClick={sidebar.resetOpacity}>{t("Reset", "Restablecer")}</button>
        </div>
      ) : null}
      <div className={styles.pill}>
        <button type="button" ref={buttonRef} aria-label={label} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => setOpen((value) => !value)}>
          <Settings size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export const AppShell = ({ children }) => {
  const location = useLocation();
  const { lang, toggleLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = (en, es) => lang === "en" ? en : es;
  const sidebar = useGlassSidebar();
  const sidebarId = "app-sidebar";
  const navigate = sidebar.closeOnMobile;
  let index = 0;

  return (
    <div
      className={`zip-surface ${styles.shell}`}
      data-sidebar={sidebar.open ? "open" : "closed"}
      data-instant={sidebar.instant ? "true" : undefined}
      style={{ "--zip-sidebar-opacity": sidebar.opacity }}
    >
      <aside
        id={sidebarId}
        className={styles.sidebar}
        aria-label={t("Sidebar", "Barra lateral")}
        aria-hidden={sidebar.open ? undefined : true}
        inert={!sidebar.open}
        data-open={sidebar.open ? "true" : "false"}
        {...sidebar.swipe}
      >
        {/* No aria-label: the link's name is its visible text, so speech control
            ("click Centinelas") matches what is on screen. The Home entry permit
            is required for an explicit return; the mobile sidebar closes on
            navigation like every other link. */}
        <Link
          to="/"
          onClick={() => {
            permitHomeEntry();
            navigate();
          }}
          className={styles.brand}
          title={t("Centinelas Home", "Inicio de Centinelas")}
        >
          <div className={styles.brandMark} aria-hidden="true">
            <img src={brandMark} alt="" width="32" height="32" />
          </div>
          <div>
            <div className={styles.brandName}>CENTINELAS</div>
            <div className={styles.brandSub}>{t("Puerto Rico · signal desk", "Puerto Rico · mesa de señales")}</div>
          </div>
        </Link>

        <button type="button" ref={sidebar.closeRef} className={styles.closeButton} aria-label={t("Close navigation", "Cerrar navegación")} aria-controls={sidebarId} onClick={() => sidebar.setOpen(false)}>
          <X size={22} aria-hidden="true" />
        </button>

        <div className={styles.scroll}>
          <nav className={styles.nav} aria-label={t("Centinelas diagnostic navigation", "Navegación diagnóstica de Centinelas")}>
            {navGroups.map((group) => (
              <section key={group.id}>
                <h2 className={styles.groupHeading}>{t(group.en, group.es)}</h2>
                <ul className={styles.navList}>
                  {group.items.map(({ to, en, es, icon: Icon }) => {
                    const active = location.pathname === to || location.pathname.startsWith(`${to}/`);
                    const position = index++;
                    const primary = position < 3;
                    return (
                      <li key={to} className={styles.row} style={{ "--row-index": position }}>
                        <Link
                          to={to}
                          onClick={navigate}
                          aria-current={active ? "page" : undefined}
                          className={`${styles.navItem} ${primary ? styles.primary : ""} ${active ? styles.active : ""}`}
                        >
                          <Icon size={primary ? 24 : 17} aria-hidden="true" />
                          <span>{t(en, es)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className={styles.boundary}>
            <div className={styles.boundaryHead}>
              <ShieldCheck size={15} />
              <span>CENTINELAS · PR</span>
            </div>
            <p>{t("Local producer operations only. Federation-global administration is not exposed here.", "Solo operaciones locales del productor. La administración global de la federación no se expone aquí.")}</p>
          </div>
        </div>

        <div className={styles.dock}>
          <SettingsPill sidebar={sidebar} t={t} />
        </div>
      </aside>

      {/* Behind the full-screen mobile overlay nothing may take focus. */}
      <div className={styles.workspace} inert={sidebar.mobile && sidebar.open}>
        <header className={styles.topbar}>
          <div className={styles.topLeft}>
            <button
              type="button"
              ref={sidebar.toggleRef}
              className={styles.sidebarToggle}
              aria-label={sidebar.open ? t("Close navigation", "Cerrar navegación") : t("Open navigation", "Abrir navegación")}
              aria-expanded={sidebar.open}
              aria-controls={sidebarId}
              aria-keyshortcuts="Control+Backslash Meta+Backslash"
              onClick={sidebar.toggle}
            >
              <PanelLeft size={20} aria-hidden="true" />
            </button>
          <div className={styles.runtime}>
            <Activity size={15} />

            <span>{t("Diagnostic surface", "Superficie diagnóstica")}</span>
          </div>
          </div>
          <div className={styles.topActions}>
            <span className={styles.clockLabel}>{t("PRE-OFFICIAL SIGNAL PLANE", "PLANO DE SEÑALES PREOFICIALES")}</span>
            <button type="button" className={styles.languageToggle} onClick={toggleLang} aria-label={`${lang === "en" ? "ES" : "EN"}: ${t("Change language", "Cambiar idioma")}`}>{lang === "en" ? "ES" : "EN"}</button>
            <button type="button" className={styles.languageToggle} onClick={toggleTheme} aria-label={t("Change theme", "Cambiar tema")}>{theme === "dark" ? "☀" : "☾"}</button>
          </div>
        </header>
        <div data-offline-status-host style={{ padding: "2px 12px", flexShrink: 0 }} />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
};