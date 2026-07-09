import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Challan } from '../types';
import { Paper, Title, Text, Button, Grid, Card, Group } from '@mantine/core';

function DetailItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <Text size="xs" c="dimmed">{label}</Text>
            <Text>{value}</Text>
        </div>
    );
}

export function ChallanDetailPage({ id }: { id: number }) {
  const navigate = useNavigate();
  const [challan, setChallan] = useState<Challan | null>(null);

  useEffect(() => {
    api.challan(id).then((response) => setChallan(response.data));
  }, [id]);

  if (!challan) return <Paper p="xl" withBorder>Loading challan...</Paper>;

  return (
    <>
        <Group justify="space-between" mb="xl">
            <div>
                <Title order={1}>{challan.challanNumber}</Title>
                <Text>{`${challan.customerName} · ${challan.status} · dispatch record`}</Text>
            </div>
            <Button onClick={() => navigate(`/challans/${challan.id}/edit`)}>Edit dispatch</Button>
        </Group>

        <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="md" radius="md">
                    <Title order={2} size="h3" mb="md">Details</Title>
                    <Grid>
                        <Grid.Col span={6}><DetailItem label="Total quantity" value={String(challan.totalQuantity)} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Created by" value={challan.createdBy} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Created at" value={challan.createdAt} /></Grid.Col>
                        <Grid.Col span={6}><DetailItem label="Status" value={challan.status} /></Grid.Col>
                    </Grid>
                </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="md" radius="md">
                    <Title order={2} size="h3" mb="md">Product snapshot</Title>
                    {challan.items.length > 0 ? (
                        <Group gap="xs" style={{width: '100%', flexDirection: 'column'}}>
                        {challan.items.map((item) => (
                            <Card key={`${item.productId}-${item.sku}`} withBorder style={{width: '100%'}}>
                                <Text>{item.productName}</Text>
                                <Group justify="space-between" mt="sm">
                                    <Text size="xs" c="dimmed">{item.sku}</Text>
                                    <Text size="xs" c="dimmed">{item.quantity} × ₹{item.unitPrice} = ₹{item.lineTotal}</Text>
                                </Group>
                            </Card>
                        ))}
                        </Group>
                    ) : (
                        <Text>No items in this record.</Text>
                    )}
                </Paper>
            </Grid.Col>
        </Grid>
    </>
  );
}
