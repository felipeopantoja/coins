'use client';

import { signIn } from 'next-auth/react';
import { Button, Form, Input, Card, Typography, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const { Title, Text } = Typography;

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values: any) => {
        setLoading(true);
        const res = await signIn('credentials', {
            redirect: false,
            username: values.username,
            password: values.password,
        });

        setLoading(false);

        if (res?.error) {
            message.error('Credenciais inválidas. Tente novamente.');
        } else {
            router.push('/');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 overflow-hidden relative">
            {/* Background effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-700 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-700 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-2000"></div>
            </div>

            <Card className="w-full max-w-md z-10 bg-gray-800/50 backdrop-blur-xl border-gray-700 shadow-2xl">
                <div className="text-center mb-8">
                    <Title level={2} style={{ color: '#fff', marginBottom: 0 }}>Coins 💰</Title>
                    <Text className="text-gray-400">Acesse sua conta para continuar</Text>
                </div>

                <Form
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    layout="vertical"
                    size="large"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: 'Digite seu usuário!' }]}
                    >
                        <Input
                            prefix={<UserOutlined className="text-gray-500" />}
                            placeholder="Usuário (Ex: felipe)"
                            className="bg-gray-900/50 border-gray-700 text-gray-300 placeholder-gray-500 hover:border-purple-500 focus:border-purple-500"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: 'Digite sua senha!' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined className="text-gray-500" />}
                            placeholder="Senha"
                            className="bg-gray-900/50 border-gray-700 text-gray-300 placeholder-gray-500 hover:border-purple-500 focus:border-purple-500"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 border-0 hover:from-purple-500 hover:to-cyan-500 h-10 font-bold"
                            loading={loading}
                        >
                            ENTRAR
                        </Button>
                    </Form.Item>
                </Form>

                <div className="text-center mt-4">
                    <Text className="text-xs text-gray-500">
                        Acesso Restrito ao Sistema Coins
                    </Text>
                </div>
            </Card>
        </div>
    );
}
