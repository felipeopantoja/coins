'use client';

import { Button, Card, Modal, message } from 'antd';
import { DeleteOutlined, WarningOutlined } from '@ant-design/icons';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

export default function AdminDashboard() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);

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
                    const res = await fetch('/api/admin/clear', { method: 'POST' });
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

    return (
        <Card className="mb-8 border-red-900/30 bg-red-900/10">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-red-400">Zona de Perigo (Admin)</h3>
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
    );
}
