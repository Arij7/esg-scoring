import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

/** Logo de l'entreprise (chargé avec le jeton) ou, à défaut, les initiales. */
export default function CompanyAvatar({ size = 44, name = '' }) {
  const { user, logoRev } = useAuth();
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let url = null;
    let cancelled = false;
    setSrc(null);
    if (user?.hasLogo) {
      api
        .get('/company/me/logo', { responseType: 'blob' })
        .then(({ data }) => {
          if (cancelled) return;
          url = URL.createObjectURL(data);
          setSrc(url);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [user?.hasLogo, logoRev]);

  const initials = (name || user?.companyName || user?.fullName || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {src ? <img src={src} alt="" /> : initials}
    </div>
  );
}
