import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Challan } from '../types';
import { Table, Button, Group, Paper, Title, Text } from '@mantine/core';

export function ChallanListPage() {
  const navigate = useNavigate();
  const [challans, setChallans] = useState<Challan[]>([]);

  useEffect(() => {
    void api.challans().then(setChallans);
  }, []);

  const rows = challans.map((challan) => (
    <Table.Tr key={challan.id}>
      <Table.Td>{challan.challanNumber}</Table.Td>
      <Table.Td>{challan.customerName}</Table.Td>
      <Table.Td>{challan.status}</Table.Td>
      <Table.Td>{challan.totalQuantity}</Table.Td>
      <Table.Td>{challan.createdBy}</Table.Td>
      <Table.Td>
        <Group>
          <Button variant="outline" size="xs" onClick={() => navigate(`/challans/${challan.id}`)}>View</Button>
          <Button variant="outline" size="xs" onClick={() => navigate(`/challans/${challan.id}/edit`)}>Edit</Button>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between" mb="xl">
        <div>
            <Title order={1}>Dispatch Register</Title>
            <Text>Create drafts, confirm dispatch, and keep historical item snapshots.</Text>
        </div>
        <Button onClick={() => navigate('/challans/new')}>Create dispatch</Button>
      </Group>

      <Paper withBorder p="md">
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Number</Table.Th>
              <Table.Th>Customer</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Total qty</Table.Th>
              <Table.Th>Created by</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.length > 0 ? rows : (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text align="center" mt="md" mb="md">
                    No dispatch records yet.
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
