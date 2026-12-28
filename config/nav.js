// Sidebar items per role. Admin/officer/adviser use the navy theme, members the light theme.
const MEMBER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Equipments', href: '/equipment' },
  { label: 'My Borrowings', href: '/borrowing/mine' },
];

const OFFICER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Members', href: '/members' },
  { label: 'Approvals', href: '/approvals' },
  { label: 'Equipments', href: '/equipment' },
  { label: 'My Borrowings', href: '/borrowing/mine' },
];

const ADVISER = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Approvals', href: '/approvals' },
  { label: 'Announcements', href: '/announcements' },
];

const ADMIN = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Announcements', href: '/announcements' },
  { label: 'Members', href: '/members' },
  { label: 'Borrowing Request', href: '/borrowing/requests' },
  { label: 'Equipments Inventory', href: '/equipment' },
  { label: 'Borrowing Records', href: '/borrowing/records' },
];

function navFor(role) {
  return { admin: ADMIN, adviser: ADVISER, officer: OFFICER, member: MEMBER }[role] || MEMBER;
}

module.exports = { navFor };
