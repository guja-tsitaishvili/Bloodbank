import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/utils/api';

export default function DevLogin() {
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        // calls GET /api/dev/login-token?user=U-1
        const { data } = await api.get<{ token: string; user: { roles: string[] } }>('/dev/login-token', {
          params: { user: 'U-1' }, // seeded admin
        });

        // store in the exact shape your axios interceptor expects
        localStorage.setItem('auth_state', JSON.stringify({
          token: data.token,
          roles: data.user.roles,
        }));

        // go straight to Control Room
        nav('/control-room', { replace: true });
      } catch (e) {
        console.error('DevLogin failed', e);
        alert('Dev login failed. Check backend dev route.');
      }
    })();
  }, [nav]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Dev Login</h2>
      <p>Logging you in as <code>U-1 (admin)</code>…</p>
    </div>
  );
}
