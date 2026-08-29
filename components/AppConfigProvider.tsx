'use client';

import React from 'react';
import { ConfigProvider, theme } from 'antd';
import ptBR from 'antd/locale/pt_BR';

const appTheme = {
    algorithm: theme.darkAlgorithm,
    token: {
        colorPrimary: '#7c3aed', // Purple
        colorBgBase: '#0a0a0a',
        colorBgContainer: '#1f1f1f',
    },
};

export default function AppConfigProvider({ children }: { children: React.ReactNode }) {
    return (
        <ConfigProvider theme={appTheme} locale={ptBR}>
            <div className="min-h-screen bg-transparent text-gray-200">
                {children}
            </div>
        </ConfigProvider>
    );
}
