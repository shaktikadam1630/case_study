import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Product, StockMovement } from '../types';
import { Paper, Title, Text, Button, Grid, Card, Group } from '@mantine/core';

function DetailItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <Text size="xs" c="dimmed">{label}</Text>
            <Text>{value}</Text>
        </div>
    );
}

export function ProductDetailPage({ id }: { id: number }) {
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);

  useEffect(() => {
    Promise.all([api.product(id), api.stockMovements(id)]).then(([productResponse, movementData]) => {
      setProduct(productResponse.data);
      setMovements(movementData);
    });
  }, [id]);

  if (!product) return <Paper p="xl" withBorder>Loading product...</Paper>;

  return (
    <>
        <Group justify="space-between" mb="xl">
            <div>
                <Title order={1}>{product.productName}</Title>
                <Text>{`${product.sku} · ${product.category} · live stock ${product.currentStock}`}</Text>
            </div>
            <Button onClick={() => navigate(`/products/${product.id}/edit`)}>Edit item</Button>
        </Group>

        <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="md" radius="md">
                    <Title order={2} size="h3" mb="md">Details</Title>
                    <Grid>
                        <Grid.Col span={6}><DetailItem label="Unit price" value={`₹${product.unitPrice}`} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Current stock" value={String(product.currentStock)} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Minimum alert" value={String(product.minimumStockAlertQuantity)} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Location" value={product.location} /></Grid.Col>
                    </Grid>
                </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="md" radius="md">
                    <Title order={2} size="h3" mb="md">Movement history</Title>
                    {movements.length > 0 ? (
                        <Group gap="xs" style={{width: '100%', flexDirection: 'column'}}>
                        {movements.map((movement) => (
                            <Card key={movement.id} withBorder style={{width: '100%'}}>
                                <Text>{movement.reason}</Text>
                                <Group justify="space-between" mt="sm">
                                    <Text size="xs" c="dimmed">{movement.movementType} · {movement.quantityChanged}</Text>
                                    <Text size="xs" c="dimmed">{movement.createdBy}</Text>
                                </Group>
                            </Card>
                        ))}
                        </Group>
                    ) : (
                        <Text>No stock movements yet.</Text>
                    )}
                </Paper>
            </Grid.Col>
        </Grid>
    </>
  );
}
