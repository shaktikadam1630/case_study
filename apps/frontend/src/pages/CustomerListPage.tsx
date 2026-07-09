import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Customer } from '../types';
import { Table, Button, Group, TextInput, Select, Paper, Title, Text } from '@mantine/core';

export function CustomerListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);

  const load = async () => {
    const response = await api.customers({ search, status: status || undefined, limit: 50 });
    setCustomers(response.data.items);
  };

  useEffect(() => { void load(); }, []);

  const rows = customers.map((customer) => (
    <Table.Tr key={customer.id}>
      <Table.Td>{customer.customerName}</Table.Td>
      <Table.Td>{customer.businessName}</Table.Td>
      <Table.Td>{customer.customerType}</Table.Td>
      <Table.Td>{customer.status}</Table.Td>
      <Table.Td>{customer.followUpDate ?? '-'}</Table.Td>
      <Table.Td>
        <Group>
          <Button variant="outline" size="xs" onClick={() => navigate(`/customers/${customer.id}`)}>View</Button>
          <Button variant="outline" size="xs" onClick={() => navigate(`/customers/${customer.id}/edit`)}>Edit</Button>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between" mb="xl">
        <div>
            <Title order={1}>Customer Intelligence</Title>
            <Text>Manage customer profiles, business details, and follow-up history from one place.</Text>
        </div>
        <Button onClick={() => navigate('/customers/new')}>Add customer</Button>
      </Group>

      <Paper withBorder p="md" mb="xl">
        <Group>
          <TextInput
            placeholder="Search by customer, business, email, or mobile"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Select
            value={status}
            onChange={(value) => setStatus(value || '')}
            data={[
              { value: '', label: 'All statuses' },
              { value: 'Lead', label: 'Lead' },
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
          <Button onClick={load}>Filter</Button>
        </Group>
      </Paper>

      <Paper withBorder p="md">
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Business</Table.Th>
              <Table.Th>Type</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Follow-up</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.length > 0 ? rows : (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text align="center" mt="md" mb="md">
                    No customer records match the current filter.
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Paper>
    </>
  );
}
