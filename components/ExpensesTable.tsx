'use client';

import React, { useState } from 'react';
import { Table, Tag, Button, Modal, Form, Input, InputNumber, message, Select, Switch, Popconfirm, Space } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { Expense } from '@/types';
import dayjs from 'dayjs';
import { useSession } from 'next-auth/react';

interface ExpensesTableProps {
    expenses: Expense[];
    loading: boolean;
}

export default function ExpensesTable({ expenses, loading }: ExpensesTableProps) {
    const { data: session } = useSession();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    const handleEdit = (record: Expense) => {
        setEditingExpense(record);
        form.setFieldsValue({
            ...record,
            data: dayjs(record.data).format('YYYY-MM-DD') // Simplificação para input
        });
        setIsEditModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            const res = await fetch(`/coins/api/expenses?id=${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                message.success('Despesa excluída!');
                window.location.reload();
            } else {
                message.error('Erro ao excluir');
            }
        } catch (error) {
            message.error('Erro de conexão');
        }
    };

    const handleUpdate = async (values: any) => {
        if (!editingExpense) return;

        try {
            const res = await fetch('/coins/api/expenses', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...editingExpense, ...values })
            });

            if (res.ok) {
                message.success('Despesa atualizada!');
                setIsEditModalOpen(false);
                window.location.reload(); // Recarregar para ver mudanças
            } else {
                message.error('Erro ao atualizar');
            }
        } catch (error) {
            message.error('Erro de conexão');
        }
    };

    // Filter by search text
    const filteredDataSource = expenses.filter((item) =>
        item.descricao.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns: any[] = [
        {
            title: 'Data',
            dataIndex: 'data',
            key: 'data',
            render: (text: string) => dayjs(text).format('DD/MM/YYYY'),
            sorter: (a: Expense, b: Expense) => dayjs(a.data).unix() - dayjs(b.data).unix(),
        },
        {
            title: 'Descrição',
            dataIndex: 'descricao',
            key: 'descricao',
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
                <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
                    <Input
                        placeholder="Buscar descrição"
                        value={selectedKeys[0]}
                        onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                        onPressEnter={() => confirm()}
                        style={{ marginBottom: 8, display: 'block' }}
                    />
                    <Space>
                        <Button
                            type="primary"
                            onClick={() => confirm()}
                            icon={<SearchOutlined />}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Buscar
                        </Button>
                        <Button
                            onClick={() => clearFilters && clearFilters()}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Limpar
                        </Button>
                    </Space>
                </div>
            ),
            filterIcon: (filtered: boolean) => (
                <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
            ),
            onFilter: (value: string, record: Expense) =>
                record.descricao.toString().toLowerCase().includes(value.toLowerCase()),
        },
        {
            title: 'Valor',
            dataIndex: 'valor',
            key: 'valor',
            render: (val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`,
            sorter: (a: Expense, b: Expense) => a.valor - b.valor,
        },
        {
            title: 'Resp.',
            dataIndex: 'responsavel',
            key: 'responsavel',
            filters: [
                { text: 'Felipe', value: 'Felipe' },
                { text: 'Iolanda', value: 'Iolanda' },
                { text: 'Partilhado', value: 'Partilhado' },
            ],
            onFilter: (value: string, record: Expense) => record.responsavel === value,
            render: (resp: string) => {
                let color = 'default';
                if (resp === 'Felipe') color = 'blue';
                if (resp === 'Iolanda') color = 'magenta';
                if (resp === 'Partilhado') color = 'purple';
                return <Tag color={color}>{resp}</Tag>;
            }
        },
        {
            title: 'Cartão',
            dataIndex: 'cartao_utilizado',
            key: 'cartao_utilizado',
            filters: [
                { text: 'Felipe', value: 'Felipe' },
                { text: 'Iolanda', value: 'Iolanda' },
            ],
            onFilter: (value: string, record: Expense) => record.cartao_utilizado === value,
            render: (card: string) => {
                let color = 'default';
                if (card === 'Felipe') color = 'cyan';
                if (card === 'Iolanda') color = 'pink';
                return <Tag color={color}>{card}</Tag>;
            }
        },
        {
            title: 'Parc.',
            key: 'parcela',
            render: (_: any, record: Expense) => (
                record.parcelado ? <Tag>{record.parcela_atual}</Tag> : '-'
            )
        }
    ];

    if (session?.user?.role === 'admin') {
        columns.push({
            title: 'Ações',
            key: 'actions',
            render: (_: any, record: Expense) => (
                <Space>
                    <Button
                        icon={<EditOutlined />}
                        size="small"
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title="Excluir despesa"
                        description="Tem certeza que deseja excluir esta despesa?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Sim"
                        cancelText="Não"
                    >
                        <Button
                            icon={<DeleteOutlined />}
                            size="small"
                            danger
                        />
                    </Popconfirm>
                </Space>
            )
        });
    }

    return (
        <>
            <div className="mb-4">
                <Input.Search
                    placeholder="Pesquisar por descrição..."
                    onChange={(e) => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
            </div>

            <Table
                columns={columns}
                dataSource={filteredDataSource}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
                className="shadow-sm glass-panel rounded-lg"
            />

            <Modal
                title="Editar Despesa (Admin)"
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                onOk={() => form.submit()}
                className="glass-panel"
                confirmLoading={false}
            >
                <Form form={form} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="descricao" label="Descrição" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="valor" label="Valor" rules={[{ required: true }]}>
                        <InputNumber className="w-full" precision={2} prefix="R$" />
                    </Form.Item>
                    <Form.Item name="data" label="Data (YYYY-MM-DD)" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <div className="grid grid-cols-2 gap-4">
                        <Form.Item name="responsavel" label="Responsável" rules={[{ required: true }]}>
                            <Select>
                                <Select.Option value="Felipe">Felipe</Select.Option>
                                <Select.Option value="Iolanda">Iolanda</Select.Option>
                                <Select.Option value="Partilhado">Partilhado</Select.Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="cartao_utilizado" label="Cartão" rules={[{ required: true }]}>
                            <Select>
                                <Select.Option value="Felipe">Felipe</Select.Option>
                                <Select.Option value="Iolanda">Iolanda</Select.Option>
                            </Select>
                        </Form.Item>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Form.Item name="parcelado" label="É Parcelado?" valuePropName="checked">
                            <Switch />
                        </Form.Item>
                        <Form.Item name="parcela_atual" label="Parcela (Ex: 1/10)">
                            <Input placeholder="1/10" />
                        </Form.Item>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Form.Item name="meio_a_meio" label="Despesa 50%?" valuePropName="checked">
                            <Switch />
                        </Form.Item>
                    </div>
                </Form>
            </Modal>
        </>
    );
}
