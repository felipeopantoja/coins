'use client';

import React, { useEffect, useState } from 'react';
import { Button, DatePicker, message, Spin, Tooltip } from 'antd';
import { PlusOutlined, LogoutOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ptBR from 'antd/es/date-picker/locale/pt_BR';

import DashboardStats from '@/components/DashboardStats';
import ExpensesTable from '@/components/ExpensesTable';
import ExpenseForm from '@/components/ExpenseForm';
import AdminDashboard from '@/components/AdminDashboard';
import { calculateSettlement } from '@/utils/calculations';
import { Expense } from '@/types';

export default function Home() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(dayjs());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            const res = await fetch('/coins/api/expenses');
            if (!res.ok) throw new Error('Falha ao buscar');
            const data = await res.json();
            setExpenses(data);
        } catch (err) {
            message.error('Erro ao carregar dados');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    useEffect(() => {
        // Recalcular sempre que mudar o mês ou a lista de despesas
        const result = calculateSettlement(expenses, currentMonth);
        setStats(result);

        // Filtrar lista para tabela
        const monthList = expenses.filter(e => dayjs(e.data).isSame(currentMonth, 'month'));
        setFilteredExpenses(monthList);
    }, [expenses, currentMonth]);

    return (
        <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
            <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Coins 💰</h1>
                    <p className="text-gray-500">Controle Financeiro & Acerto de Contas</p>
                </div>

                <div className="flex items-center gap-4">
                    <DatePicker
                        picker="month"
                        value={currentMonth}
                        onChange={(val) => val && setCurrentMonth(val)}
                        format="MMMM YYYY"
                        locale={ptBR}
                        allowClear={false}
                        className="w-40"
                    />
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600"
                    >
                        Nova Despesa
                    </Button>
                    <Tooltip title="Sair do Sistema">
                        <Button
                            icon={<LogoutOutlined />}
                            onClick={() => signOut({ callbackUrl: '/coins/login' })}
                            danger
                        />
                    </Tooltip>
                </div>
            </header>

            {loading && !stats ? (
                <div className="flex justify-center p-12"><Spin size="large" /></div>
            ) : (
                <>
                    {stats && <DashboardStats data={stats} />}
                    <AdminDashboard />
                    <ExpensesTable expenses={filteredExpenses} loading={loading} />
                </>
            )}

            <ExpenseForm
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    fetchExpenses();
                }}
            />
        </main>
    );
}
