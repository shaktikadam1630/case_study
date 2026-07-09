import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { Customer } from '../types';
import { Paper, Title, Text, Button, Grid, Textarea, Card, Group } from '@mantine/core';

function DetailItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <Text size="xs" c="dimmed">{label}</Text>
            <Text>{value}</Text>
        </div>
    );
}

export function CustomerDetailPage({ id }: { id: number }) {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    api.customer(id).then((response) => setCustomer(response.data));
  }, [id]);

  const addNote = async (event: FormEvent) => {
    event.preventDefault();
    if (!note.trim()) return;
    const updated = await api.addCustomerNote(id, note);
    setCustomer(updated);
    setNote('');
  };

  if (!customer) return <Paper p="xl" withBorder>Loading customer...</Paper>;

  return (
    <>
        <Group justify="space-between" mb="xl">
            <div>
                <Title order={1}>{customer.customerName}</Title>
                <Text>{`${customer.businessName} · ${customer.customerType} customer · ${customer.status}`}</Text>
            </div>
            <Button onClick={() => navigate(`/customers/${customer.id}/edit`)}>Edit customer</Button>
        </Group>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
            <Paper withBorder p="md" radius="md">
                <Title order={2} size="h3" mb="md">Details</Title>
                <Grid>
                    <Grid.Col span={6}><DetailItem label="Mobile" value={customer.mobileNumber} /></Grid.Col>
                    <Grid.Col span={6}><DetailItem label="Email" value={customer.email} /></Grid.Col>
                    <Grid.Col span={6}><DetailItem label="Type" value={customer.customerType} /></Grid.Col>
                    <Grid.Col span={6}><DetailItem label="Status" value={customer.status} /></Grid.Col>
                    <Grid.Col span={6}><DetailItem label="GST" value={customer.gstNumber ?? 'Not provided'} /></Grid.Col>
                    <Grid.Col span={6}><DetailItem label="Follow-up" value={customer.followUpDate ?? 'Not set'} /></Grid.Col>
                </Grid>
            </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
            <Paper withBorder p="md" radius="md">
                <Title order={2} size="h3" mb="md">Business address</Title>
                <Text>{customer.address}</Text>
            </Paper>
        </Grid.Col>
      </Grid>
      
      <Paper withBorder p="md" radius="md" mt="xl">
        <Title order={2} size="h3" mb="md">Follow-up activity</Title>
        <form onSubmit={addNote}>
            <Group>
                <Textarea
                    placeholder="Add the next follow-up action"
                    value={note}
                    onChange={(event) => setNote(event.currentTarget.value)}
                    style={{ flex: 1 }}
                />
                <Button type="submit">Save note</Button>
            </Group>
        </form>
        
        <Group mt="md" gap="xs" style={{width: '100%', flexDirection: 'column'}}>
          {customer.notes.map((entry) => (
            <Card key={entry.id} withBorder style={{width: '100%'}}>
                <Text>{entry.note}</Text>
                <Group justify="space-between" mt="sm">
                    <Text size="xs" c="dimmed">{entry.createdBy}</Text>
                    <Text size="xs" c="dimmed">{new Date(entry.createdAt).toLocaleString()}</Text>
                </Group>
            </Card>
          ))}
        </Group>
      </Paper>
    </>
  );
}
