import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import type { ProductInput } from '../types';
import { TextInput, NumberInput, Button, Group, Paper, Title, Grid } from '@mantine/core';

const emptyProduct: ProductInput = {
  productName: '',
  sku: '',
  category: '',
  unitPrice: 0,
  currentStock: 0,
  minimumStockAlertQuantity: 0,
  location: '',
};

export function ProductFormPage({ id, isEdit, onDone }: { id?: number; isEdit: boolean; onDone: () => void }) {
  const [form, setForm] = useState<ProductInput>(emptyProduct);
  const title = isEdit ? 'Edit item' : 'Add new item';

  useEffect(() => {
    if (!id) return;
    api.product(id).then((response) => {
      const item = response.data;
      setForm({
        productName: item.productName,
        sku: item.sku,
        category: item.category,
        unitPrice: item.unitPrice,
        currentStock: item.currentStock,
        minimumStockAlertQuantity: item.minimumStockAlertQuantity,
        location: item.location,
      });
    });
  }, [id]);

  const updateField = (field: keyof ProductInput, value: string | number) => setForm((current) => ({
    ...current,
    [field]: value,
  }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isEdit && id) {
      await api.updateProduct(id, form);
    } else {
      await api.createProduct(form);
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
                    <TextInput label="Product name" value={form.productName} onChange={(event) => updateField('productName', event.currentTarget.value)} required />
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 6}}>
                    <TextInput label="SKU" value={form.sku} onChange={(event) => updateField('sku', event.currentTarget.value)} required />
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 6}}>
                    <TextInput label="Category" value={form.category} onChange={(event) => updateField('category', event.currentTarget.value)} required />
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 6}}>
                    <NumberInput label="Unit price" value={form.unitPrice} onChange={(value) => updateField('unitPrice', value || 0)} required />
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 6}}>
                    <NumberInput label="Current stock" value={form.currentStock} onChange={(value) => updateField('currentStock', value || 0)} required />
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 6}}>
                    <NumberInput label="Minimum stock alert" value={form.minimumStockAlertQuantity} onChange={(value) => updateField('minimumStockAlertQuantity', value || 0)} required />
                </Grid.Col>
                <Grid.Col span={12}>
                    <TextInput label="Location" placeholder="Warehouse or shelf location" value={form.location} onChange={(event) => updateField('location', event.currentTarget.value)} required />
                </Grid.Col>
            </Grid>
            <Group justify="flex-end" mt="xl">
                <Button variant="outline" onClick={onDone}>Cancel</Button>
                <Button type="submit">Save product</Button>
            </Group>
        </form>
      </Paper>
    </>
  );
}
