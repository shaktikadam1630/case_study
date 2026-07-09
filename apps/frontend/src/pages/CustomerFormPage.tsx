import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import type { CustomerInput } from '../types';
import { TextInput, Select, Textarea, Button, Group, Paper, Title, Grid } from '@mantine/core';

const emptyCustomer: CustomerInput = {
  customerName: '',
  mobileNumber: '',
  email: '',
  businessName: '',
  gstNumber: '',
  customerType: 'Wholesale',
  address: '',
  status: 'Lead',
  followUpDate: '',
};

export function CustomerFormPage({ id, isEdit, onDone }: { id?: number; isEdit: boolean; onDone: () => void }) {
  const [form, setForm] = useState<CustomerInput>(emptyCustomer);
  const title = isEdit ? 'Edit customer' : 'Create customer';

  useEffect(() => {
    if (!id) return;
    api.customer(id).then((response) => {
      const item = response.data;
      setForm({
        customerName: item.customerName,
        mobileNumber: item.mobileNumber,
        email: item.email,
        businessName: item.businessName,
        gstNumber: item.gstNumber ?? '',
        customerType: item.customerType,
        address: item.address,
        status: item.status,
        followUpDate: item.followUpDate ?? '',
      });
    });
  }, [id]);

  const updateField = (field: keyof CustomerInput, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const payload: CustomerInput = {
      ...form,
      gstNumber: form.gstNumber || undefined,
      followUpDate: form.followUpDate || undefined,
    };
    if (isEdit && id) {
      await api.updateCustomer(id, payload);
    } else {
      await api.createCustomer(payload);
    }
    onDone();
  };

  return (
    <>
        <Title order={1} mb="xl">{title}</Title>
        <Paper withBorder p="md">
            <form onSubmit={submit}>
                <Grid>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput label="Customer name" value={form.customerName} onChange={(event) => updateField('customerName', event.currentTarget.value)} required />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput label="Mobile number" value={form.mobileNumber} onChange={(event) => updateField('mobileNumber', event.currentTarget.value)} required />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput label="Email" value={form.email} onChange={(event) => updateField('email', event.currentTarget.value)} required />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput label="Business name" value={form.businessName} onChange={(event) => updateField('businessName', event.currentTarget.value)} required />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput label="GST number" value={form.gstNumber ?? ''} onChange={(event) => updateField('gstNumber', event.currentTarget.value)} />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <Select
                            label="Customer type"
                            value={form.customerType}
                            onChange={(value) => updateField('customerType', value || 'Wholesale')}
                            data={['Retail', 'Wholesale', 'Distributor']}
                            required
                        />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <Select
                            label="Status"
                            value={form.status}
                            onChange={(value) => updateField('status', value || 'Lead')}
                            data={['Lead', 'Active', 'Inactive']}
                            required
                        />
                    </Grid.Col>
                    <Grid.Col span={{base: 12, md: 6}}>
                        <TextInput type="date" label="Follow-up date" value={form.followUpDate ?? ''} onChange={(event) => updateField('followUpDate', event.currentTarget.value)} />
                    </Grid.Col>
                    <Grid.Col span={12}>
                        <Textarea label="Address" placeholder="Enter the full billing or shipping address" value={form.address} onChange={(event) => updateField('address', event.currentTarget.value)} required />
                    </Grid.Col>
                </Grid>
                <Group justify="flex-end" mt="xl">
                    <Button variant="outline" onClick={onDone}>Cancel</Button>
                    <Button type="submit">Save customer</Button>
                </Group>
            </form>
        </Paper>
    </>
  );
}
