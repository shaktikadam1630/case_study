import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AppShell as MantineAppShell, Burger, Group, Button, Text, NavLink as MantineNavLink, Box } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import type { AuthUser, UserRole } from '../types';

const navLinks: Record<UserRole, { label: string; path: string }[]> = {
  Admin: [
    { label: 'Dashboard', path: '/' },
    { label: 'Customers', path: '/customers' },
    { label: 'Products', path: '/products' },
    { label: 'Challans', path: '/challans' },
  ],
  Sales: [
    { label: 'Dashboard', path: '/' },
    { label: 'Customers', path: '/customers' },
    { label: 'Challans', path: '/challans' },
  ],
  Warehouse: [
    { label: 'Dashboard', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Challans', path: '/challans' },
  ],
  Accounts: [
    { label: 'Dashboard', path: '/' },
    { label: 'Challans', path: '/challans' },
  ],
};

export function AppShell({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const [opened, { toggle }] = useDisclosure();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };
  
  const links = navLinks[user.role] || [];

  return (
    <MantineAppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <MantineAppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text size="xl" fw={700}>LedgerFlow</Text>
          </Group>
          <Group>
            <Text>{user.fullName} ({user.role})</Text>
            <Button variant="outline" onClick={handleLogout}>
              Sign out
            </Button>
          </Group>
        </Group>
      </MantineAppShell.Header>

      <MantineAppShell.Navbar p="md">
        {links.map((link) => (
          <MantineNavLink
            key={link.path}
            component={NavLink}
            to={link.path}
            label={link.label}
            end
          />
        ))}
      </MantineAppShell.Navbar>

      <MantineAppShell.Main>
        <Outlet />
      </MantineAppShell.Main>
    </MantineAppShell>
  );
}
