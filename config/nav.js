// Sidebar items per role. Admin/officer/adviser use the navy theme, members the light theme.
const MEMBER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Equipment', href: '/equipment' },
  { label: 'My Borrowings', href: '/borrowing/mine' },
  { label: 'Events', href: '/events' },
];

const OFFICER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Members', href: '/members' },
  { label: 'Approvals', href: '/approvals' },
  { label: 'Equipment', href: '/equipment' },
  { label: 'My Borrowings', href: '/borrowing/mine' },
  { label: 'Events', href: '/events' },
  { label: 'Reports', href: '/reports' },
];

const ADVISER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Approvals', href: '/approvals' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Events', href: '/events' },
  { label: 'Reports', href: '/reports' },
  { label: 'Compliance', href: '/compliance' },
];

const ADMIN = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Members', href: '/members' },
  { label: 'Borrowing Request', href: '/borrowing/requests' },
  { label: 'Equipment Inventory', href: '/equipment' },
  { label: 'Operations', href: '/operations' },
  { label: 'Borrowing Records', href: '/borrowing/records' },
  { label: 'Events', href: '/events' },
  { label: 'Reports', href: '/reports' },
  { label: 'Compliance', href: '/compliance' },
];

function navFor(role) {
  return { admin: ADMIN, adviser: ADVISER, officer: OFFICER, member: MEMBER }[role] || MEMBER;
}

module.exports = { navFor };
