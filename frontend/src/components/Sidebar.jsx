import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  IconDashboard,
  IconBooking,
  IconPlane,
  IconAircraftType,
  IconSeat,
  IconAirport,
  IconPassenger,
  IconReport,
} from './Icons.jsx';
import './Sidebar.css';

const sections = [
  {
    label: 'OVERVIEW',
    items: [{ to: '/dashboard', label: 'Dashboard', Icon: IconDashboard }],
  },
  {
    label: 'OPERATIONS',
    items: [
      { to: '/bookings', label: 'Bookings', Icon: IconBooking },
      { to: '/flights', label: 'Flight', Icon: IconPlane },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { to: '/aircraft-types', label: 'Aircraft Type', Icon: IconAircraftType },
      { to: '/seat-configuration', label: 'Seat Configuration', Icon: IconSeat },
      { to: '/airports', label: 'Airport Information', Icon: IconAirport },
      { to: '/passengers', label: 'Passenger', Icon: IconPassenger },
    ],
  },
  {
    label: 'REPORT',
    items: [{ to: '/reports', label: 'Reports', Icon: IconReport }],
  },
];

export default function Sidebar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const initials = (user?.email || '?').slice(0, 2).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <IconPlane width={22} height={22} stroke="#0d1b34" />
        </div>
        <div className="brand-text">
          <div className="brand-name">Sun and Sky</div>
          <div className="brand-sub">Airplane Operation System</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map((section) => (
          <div className="nav-section" key={section.label}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  'nav-item' + (isActive ? ' nav-item-active' : '')
                }
              >
                <Icon width={17} height={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {user && (
        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="user-avatar">{initials}</span>
            <span className="user-email" title={user.email}>{user.email}</span>
          </div>
          <button className="sign-out" onClick={handleSignOut}>Sign out</button>
        </div>
      )}
    </aside>
  );
}
