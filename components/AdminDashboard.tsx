'use client';

import { Button, Card, Modal, message, Table, Form, Input, Select, Space, Popconfirm } from 'antd';
import { DeleteOutlined, WarningOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';

interface User {
    id: string;
    name: string;
    username: string;
    role: string;
    createdAt: string;
}

export default function AdminDashboard() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [form] = Form.useForm();
    const [passwordForm] = Form.useForm();

    const fetchUsers = async () => {
        try {
            const res = await fetch('/coins/api/admin/users');
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    useEffect(() => {
        if (session?.user?.role === 'admin') {
            fetchUsers();
        }
    }, [session]);

    if (session?.user?.role !== 'admin') {
        return null;
    }

    const handleClearDatabase = () => {
        Modal.confirm({
            title: 'Tem certeza absoluta?',
            icon: <WarningOutlined className="text-red-500" />,
            content: 'Isso apagará TODAS as despesas do sistema. Essa ação não pode ser desfeita.',
            okText: 'Sim, apagar tudo',
            okType: 'danger',
            cancelText: 'Cancelar',
            onOk: async () => {
                setLoading(true);
                try {
                    const res = await fetch('/coins/api/admin/clear', { method: 'POST' });
                    if (res.ok) {
                        message.success('Banco de dados limpo com sucesso!');
                        window.location.reload();
                    } else {
                        message.error('Erro ao limpar.');
                    }
                } catch (error) {
                    message.error('Erro de conexão.');
                } finally {
                    setLoading(false);
                }
            }
        });
    };

    const handleCreateUser = async (values: any) => {
        try {
            const res = await fetch('/coins/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values)
            });
            if (res.ok) {
                message.success('Usuário criado com sucesso!');
                setIsModalVisible(false);
                form.resetFields();
                fetchUsers();
            } else {
                const err = await res.json();
                message.error(err.error || 'Erro ao criar usuário');
            }
        } catch (error) {
            message.error('Erro de conexão');
        }
    };

    const handleDeleteUser = async (id: string) => {
        try {
            const res = await fetch(`/coins/api/admin/users/${id}`, { method: 'DELETE' });
            if (res.ok) {
                message.success('Usuário excluído!');
                fetchUsers();
            } else {
                message.error('Erro ao excluir');
            }
        } catch (error) {
            message.error('Erro de conexão');
        }
    };

    const handleChangePassword = async (values: any) => {
        if (!selectedUserId) return;
        try {
            const res = await fetch(`/coins/api/admin/users/${selectedUserId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: values.password })
            });
            if (res.ok) {
                message.success('Senha atualizada!');
                setIsPasswordModalVisible(false);
                passwordForm.resetFields();
            } else {
                message.error('Erro ao atualizar senha');
            }
        } catch (error) {
            message.error('Erro de conexão');
        }
    };

    const columns = [
        { title: 'Nome', dataIndex: 'name', key: 'name' },
        { title: 'Login', dataIndex: 'username', key: 'username' },
        { title: 'Perfil', dataIndex: 'role', key: 'role' },
        {
            title: 'Ações',
            key: 'actions',
            render: (_: any, record: User) => (
                <Space size="middle">
                    <Button 
                        type="link" 
                        icon={<EditOutlined />}
                        onClick={() => {
                            setSelectedUserId(record.id);
                            setIsPasswordModalVisible(true);
                        }}
                    >
                        Trocar Senha
                    </Button>
                    <Popconfirm
                        title="Deletar este usuário?"
                        onConfirm={() => handleDeleteUser(record.id)}
                        okText="Sim"
                        cancelText="Não"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>Excluir</Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <Card title="Controle de Usuários" className="glass-card" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>Novo Usuário</Button>}>
                <Table 
                    columns={columns} 
                    dataSource={users} 
                    rowKey="id" 
                    pagination={false}
                    className="overflow-x-auto"
                />
            </Card>

            <Card className="border-red-900/30 bg-red-900/10">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-red-400">Zona de Perigo</h3>
                        <p className="text-gray-400 text-sm">Ações destrutivas e gerenciamento avançado.</p>
                    </div>
                    <Button
                        danger
                        type="primary"
                        icon={<DeleteOutlined />}
                        onClick={handleClearDatabase}
                        loading={loading}
                    >
                        Zerar Base de Dados
                    </Button>
                </div>
            </Card>

            <Modal title="Novo Usuário" open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null}>
                <Form form={form} layout="vertical" onFinish={handleCreateUser}>
                    <Form.Item name="name" label="Nome" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="username" label="Login (Username)" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="password" label="Senha" rules={[{ required: true }]}>
                        <Input.Password />
                    </Form.Item>
                    <Form.Item name="role" label="Perfil" initialValue="user">
                        <Select>
                            <Select.Option value="user">Usuário Comum</Select.Option>
                            <Select.Option value="admin">Administrador</Select.Option>
                        </Select>
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block>Cadastrar</Button>
                </Form>
            </Modal>

            <Modal title="Trocar Senha" open={isPasswordModalVisible} onCancel={() => setIsPasswordModalVisible(false)} footer={null}>
                <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
                    <Form.Item name="password" label="Nova Senha" rules={[{ required: true }]}>
                        <Input.Password />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" block>Atualizar Senha</Button>
                </Form>
            </Modal>
        </div>
    );
}
