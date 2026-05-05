import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { t } from '../systems/i18n';
import styles from './Navbar.module.css';

const navItems = [
  { path: '/', labelKey: 'nav.entrance' },
  { path: '/bar', labelKey: 'nav.bar' },
  { path: '/drinks', labelKey: 'nav.drinks' },
  { path: '/characters', labelKey: 'nav.characters' },
  { path: '/world', labelKey: 'nav.world' },
];

export default function Navbar() {
  const { lang, setLang } = useAppStore();
  const location = useLocation();

  return (
    <nav className={styles.nav}>
      <div className={styles.links}>
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`${styles.link} ${location.pathname === item.path ? styles.active : ''}`}
          >
            {t(item.labelKey, lang)}
          </Link>
        ))}
      </div>
      <button
        className={styles.langBtn}
        onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
      >
        {lang === 'zh' ? 'EN' : '中'}
      </button>
    </nav>
  );
}
