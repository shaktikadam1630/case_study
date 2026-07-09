import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Product } from '../types';
import { Table, Button, Group, TextInput, Paper, Title, Text } from '@mantine/core';

export function ProductListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [products, setProducts] = useState<Product[]>([]);

  const load = async () => {
    const response = await api.products({ search, category: category || undefined, limit: 50 });
    setProducts(response.data.items);
  };

  useEffect(() => { void load(); }, []);

  const rows = products.map((product) => (
    <Table.Tr key={product.id}>
      <Table.Td>{product.productName}</Table.Td>
      <Table.Td>{product.sku}</Table.Td>
      <Table.Td>{product.category}</Table.Td>
      <Table.Td>{product.currentStock}</Table.Td>
      <Table.Td>{product.minimumStockAlertQuantity}</Table.Td>
      <Table.Td>
        <Group>
          <Button variant="outline" size="xs" onClick={() => navigate(`/products/${product.id}`)}>View</Button>
          <Button variant="outline" size="xs" onClick={() => navigate(`/products/${product.id}/edit`)}>Edit</Button>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between" mb="xl">
        <div>
            <Title order={1}>Inventory Control</Title>
            <Text>Maintain current stock, pricing, categories, and alerts.</Text>
        </div>
        <Button onClick={() => navigate('/products/new')}>Add item</Button>
      </Group>

      <Paper withBorder p="md" mb="xl">
        <Group>
          <TextInput
            placeholder="Search products"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <TextInput
            placeholder="Category"
            value={category}
            onChange={(event) => setCategory(event.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Button onClick={load}>Filter</Button>
        </Group>
      </Paper>

      <Paper withBorder p="md">
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>SKU</Table.Th>
              <Table.Th>Category</Table.Th>
              <Table.Th>Stock</Table.Th>
              <Table.Th>Min alert</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.length > 0 ? rows : (
              <Table.Tr>
                <Table.Td colSpan={6}>
                  <Text align="center" mt="md" mb="md">
                    No items match this filter.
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
