import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Challan, Customer, Product, StockMovement } from '../types';
import { Title, Text, Grid, Paper, List, Table, ThemeIcon } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Paper withBorder p="md" radius="md">
      <Text size="xs" c="dimmed">{label}</Text>
      <Text size="xl" fw={700}>{value}</Text>
    </Paper>
  );
}

export function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);

  useEffect(() => {
    Promise.all([
      api.customers({ limit: 100 }),
      api.products({ limit: 100 }),
      api.challans(),
      api.stockMovements(),
    ]).then(([customerResponse, productResponse, challanData, movementData]) => {
      setCustomers(customerResponse.data.items);
      setProducts(productResponse.data.items);
      setChallans(challanData);
      setMovements(movementData);
    });
  }, []);

  const lowStock = products.filter((product) => product.currentStock <= product.minimumStockAlertQuantity);

  return (
    <>
      <Title order={1} mb="xs">Command Center</Title>
      <Text mb="xl">Keep sales, warehouse, and accounts aligned on every transaction.</Text>

      <Grid>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}><StatCard label="Customers" value={customers.length} /></Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}><StatCard label="Products" value={products.length} /></Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}><StatCard label="Challans" value={challans.length} /></Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}><StatCard label="Low stock alerts" value={lowStock.length} /></Grid.Col>
      </Grid>

      <Grid mt="xl">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Paper withBorder p="md" radius="md">
            <Title order={2} size="h3" mb="md">Recent stock movement</Title>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {movements.slice(0, 5).map((movement) => (
                  <Table.Tr key={movement.id}>
                    <Table.Td>{movement.productName}</Table.Td>
                    <Table.Td>{movement.movementType}</Table.Td>
                    <Table.Td>{movement.quantityChanged}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Paper withBorder p="md" radius="md">
            <Title order={2} size="h3" mb="md">What LedgerFlow handles</Title>
            <List
              spacing="xs"
              size="sm"
              center
              icon={
                <ThemeIcon color="teal" size={24} radius="xl">
                  <IconCheck size={16} />
                </ThemeIcon>
              }
            >
              <List.Item>Customer follow-ups, account notes, and relationship tracking</List.Item>
              <List.Item>Inventory monitoring with low-stock visibility and movement history</List.Item>
              <List.Item>Draft and confirmed challans with secure item snapshots</List.Item>
              <List.Item>Role-specific access for operations teams</List.Item>
            </List>
          </Paper>
        </Grid.Col>
      </Grid>
    </>
  );
}
