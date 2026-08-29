'use client';

import React from 'react';
import { Card, Statistic } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, SwapOutlined } from '@ant-design/icons';

interface DashboardStatsProps {
    data: {
        totalGeral: number;
        felipeDeve: number;
        mensagem: string;
        totalGastosFelipe: number;
        totalGastosIolanda: number;
    }
}

export default function DashboardStats({ data }: DashboardStatsProps) {
    const isFelipePaying = data.felipeDeve > 0;
    const isSettled = Math.abs(data.felipeDeve) < 0.01;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 animate-slideUp">
            <Card bordered={false} className="glass-card">
                <Statistic
                    title={<span className="text-gray-400">Total do Mês</span>}
                    value={data.totalGeral}
                    precision={2}
                    prefix={<span className="text-gray-300">R$</span>}
                    valueStyle={{ color: '#fff' }}
                />
            </Card>

            <Card bordered={false} className="glass-card">
                <Statistic
                    title={<span className="text-purple-400">Parte Felipe (58%)</span>}
                    value={data.totalGastosFelipe}
                    precision={2}
                    valueStyle={{ color: '#a78bfa' }}
                    prefix="R$"
                />
            </Card>

            <Card bordered={false} className="glass-card">
                <Statistic
                    title={<span className="text-cyan-400">Parte Iolanda (42%)</span>}
                    value={data.totalGastosIolanda}
                    precision={2}
                    valueStyle={{ color: '#22d3ee' }}
                    prefix="R$"
                />
            </Card>

            <Card
                bordered={false}
                className={`glass-card ${isSettled ? 'shadow-green-500/20' : (isFelipePaying ? 'shadow-red-500/20' : 'shadow-blue-500/20')}`}
            >
                <Statistic
                    title={<span className="text-gray-400">Acerto de Contas</span>}
                    value={Math.abs(data.felipeDeve)}
                    precision={2}
                    prefix="R$"
                    suffix={<small className="text-xs text-gray-500 block mt-1">{data.mensagem}</small>}
                    valueStyle={{
                        color: isSettled ? '#4ade80' : (isFelipePaying ? '#f87171' : '#60a5fa'),
                        fontSize: '1.5rem',
                        fontWeight: 'bold'
                    }}
                />
            </Card>
        </div>
    );
}
