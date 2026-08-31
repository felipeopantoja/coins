'use client';

import React, { useState } from 'react';
import { Modal, Form, Input, InputNumber, Select, DatePicker, Switch, Button, message, Checkbox, Tabs, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { CreateExpenseDTO } from '@/types';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';

const { Dragger } = Upload;


interface ExpenseFormProps {
    open: boolean;
    onCancel: () => void;
    onSuccess: () => void;
}

export default function ExpenseForm({ open, onCancel, onSuccess }: ExpenseFormProps) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [isParcelado, setIsParcelado] = useState(false);
    const [isRecorrente, setIsRecorrente] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handleUpload: UploadProps['customRequest'] = async ({ file, onSuccess: uploadSuccess, onError }) => {
        setUploading(true);
        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const data = e.target?.result;
                    const workbook = XLSX.read(data, { type: 'binary' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const json = XLSX.utils.sheet_to_json(sheet);

                    let payload: CreateExpenseDTO[] = [];

                    const firstRowKeys = Object.keys(json[0] || {});
                    if (firstRowKeys.length === 1 && typeof firstRowKeys[0] === 'string' && firstRowKeys[0].includes(';')) {
                        const headerStr = firstRowKeys[0];
                        const headers = headerStr.split(';').map(h => h.trim().toUpperCase());

                        const descIndex = headers.findIndex(h => h.includes('DESCRICAO') || h.includes('DESCRIÇÃO'));
                        const valIndex = headers.findIndex(h => h.includes('VALOR'));
                        const respIndex = headers.findIndex(h => h.includes('RESPONSAVEL') || h.includes('RESPONSÁVEL') || h.includes('RESPONSÁVEL'));
                        const cartaoIndex = headers.findIndex(h => h.includes('CARTAO') || h.includes('CARTÃO'));

                        payload = json.map((row: any) => {
                            const values = row[headerStr]?.toString().split(';') || [];
                            let valorRaw = valIndex !== -1 ? values[valIndex] : '0';
                            let valorClean = typeof valorRaw === 'string' ? valorRaw.replace('R$', '').trim().replace(/\./g, '').replace(',', '.') : String(valorRaw);

                            return {
                                descricao: (descIndex !== -1 ? values[descIndex] : '') || 'Sem descrição',
                                valor: Number(valorClean) || 0,
                                data: dayjs().toISOString(),
                                responsavel: respIndex !== -1 ? values[respIndex] : 'Partilhado',
                                cartao_utilizado: cartaoIndex !== -1 ? values[cartaoIndex] : 'Felipe',
                                parcelado: false,
                                numero_parcelas: 1,
                                recorrente: false,
                                meses_recorrencia: 1,
                                parcela_atual: '1/1',
                                meio_a_meio: false,
                            };
                        }).filter(item => item.valor > 0);
                    } else {
                        payload = json.map((row: any) => {
                            const getKey = (keyOrList: string[]) => {
                                const rowKey = Object.keys(row).find(k => keyOrList.some(l => k.toUpperCase().includes(l.toUpperCase())));
                                return rowKey ? row[rowKey] : undefined;
                            };

                            let desc = getKey(['DESCRICAO', 'DESCRIÇÃO']);
                            let valStr = getKey(['VALOR TOTAL', 'VALOR']);
                            let resp = getKey(['RESPONSAVEL', 'RESPONSÁVEL']);
                            let cartao = getKey(['CARTAO USADO', 'CARTÃO USADO']);

                            let valor = 0;
                            if (typeof valStr === 'string') {
                                const cleanVal = valStr.replace('R$', '').trim().replace(/\./g, '').replace(',', '.');
                                valor = Number(cleanVal);
                            } else if (typeof valStr === 'number') {
                                valor = valStr;
                            }

                            return {
                                descricao: desc || 'Sem descrição',
                                valor: valor || 0,
                                data: dayjs().toISOString(),
                                responsavel: resp || 'Partilhado',
                                cartao_utilizado: cartao || 'Felipe',
                                parcelado: false,
                                numero_parcelas: 1,
                                recorrente: false,
                                meses_recorrencia: 1,
                                parcela_atual: '1/1',
                                meio_a_meio: false,
                            };
                        }).filter(item => item.valor > 0);
                    }

                    if (payload.length === 0) {
                        message.error('Nenhuma despesa válida com VALOR TOTAL encontrada.');
                        onError?.(new Error('Nenhuma despesa válida.'));
                        setUploading(false);
                        return;
                    }

                    const response = await fetch('/coins/api/expenses', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                    });

                    if (!response.ok) throw new Error('Erro ao salvar lote');

                    message.success(`${payload.length} despesas importadas com sucesso!`);
                    uploadSuccess?.("ok");
                    form.resetFields();
                    setIsParcelado(false);
                    setIsRecorrente(false);
                    onSuccess();
                } catch (err) {
                    message.error('Erro ao processar as colunas do arquivo.');
                    onError?.(new Error('Erro no processo.'));
                } finally {
                    setUploading(false);
                }
            };
            reader.readAsBinaryString(file as Blob);
        } catch (error) {
            message.error('Erro geral ao ler o arquivo.');
            onError?.(new Error('Erro geral.'));
            setUploading(false);
        }
    };

    const handleSubmit = async (values: any) => {
        setLoading(true);
        try {
            const payload: CreateExpenseDTO = {
                descricao: values.descricao,
                valor: values.valor,
                data: values.data.toISOString(),
                responsavel: values.responsavel,
                cartao_utilizado: values.cartao,
                parcelado: values.parcelado || false,
                numero_parcelas: values.numero_parcelas || 1,
                recorrente: values.recorrente || false,
                meses_recorrencia: values.meses_recorrencia || 12,
                parcela_atual: '1/1', // Backend recalcula se for parcelado ou recorrente
                meio_a_meio: values.meio_a_meio || false,
            };

            const response = await fetch('/coins/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Erro ao salvar');

            message.success('Despesa salva com sucesso!');
            form.resetFields();
            setIsParcelado(false);
            setIsRecorrente(false);
            onSuccess();
        } catch (error) {
            message.error('Erro ao salvar despesa.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title="Nova Despesa"
            open={open}
            onCancel={onCancel}
            footer={null}
        >
            <Tabs defaultActiveKey="manual">
                <Tabs.TabPane tab="Adição Manual" key="manual">
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                        initialValues={{
                            data: dayjs(),
                            responsavel: 'Partilhado',
                            cartao: 'Felipe',
                            parcelado: false,
                            recorrente: false,
                            meses_recorrencia: 12,
                            meio_a_meio: false
                        }}
                    >
                        <Form.Item name="descricao" label="Descrição" rules={[{ required: true, message: 'Campo obrigatório' }]}>
                            <Input placeholder="Ex: Mercado Semanal" />
                        </Form.Item>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="valor" label="Valor (R$)" rules={[{ required: true, message: 'Campo obrigatório' }]}>
                                <InputNumber
                                    className="w-full"
                                    precision={2}
                                    decimalSeparator=","
                                    addonBefore="R$"
                                />
                            </Form.Item>

                            <Form.Item name="data" label="Data Compra" rules={[{ required: true, message: 'Campo obrigatório' }]}>
                                <DatePicker format="DD/MM/YYYY" className="w-full" />
                            </Form.Item>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="responsavel" label="Responsável (Gasto)" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Felipe">Felipe (Eu)</Select.Option>
                                    <Select.Option value="Iolanda">Iolanda (Ela)</Select.Option>
                                    <Select.Option value="Partilhado">Partilhado (Nós)</Select.Option>
                                </Select>
                            </Form.Item>

                            <Form.Item name="cartao" label="Cartão Usado (Pagador)" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Felipe">Cartão Felipe</Select.Option>
                                    <Select.Option value="Iolanda">Cartão Iolanda</Select.Option>
                                </Select>
                            </Form.Item>
                        </div>

                        <div className="flex gap-4 mb-4">
                            <Form.Item name="parcelado" valuePropName="checked" className="mb-0">
                                <Checkbox
                                    onChange={(e) => {
                                        setIsParcelado(e.target.checked);
                                        if (e.target.checked) setIsRecorrente(false);
                                        form.setFieldValue('recorrente', false);
                                    }}
                                >
                                    Parcelado?
                                </Checkbox>
                            </Form.Item>

                            <Form.Item name="recorrente" valuePropName="checked" className="mb-0">
                                <Checkbox
                                    onChange={(e) => {
                                        setIsRecorrente(e.target.checked);
                                        if (e.target.checked) setIsParcelado(false);
                                        form.setFieldValue('parcelado', false);
                                    }}
                                >
                                    Gasto Fixo Mensal?
                                </Checkbox>
                            </Form.Item>

                            <Form.Item name="meio_a_meio" valuePropName="checked" className="mb-0">
                                <Checkbox>
                                    Despesa 50%
                                </Checkbox>
                            </Form.Item>
                        </div>

                        {isParcelado && (
                            <Form.Item
                                name="numero_parcelas"
                                label="Número de Parcelas"
                                rules={[{ required: true, message: 'Informe as parcelas' }]}
                            >
                                <InputNumber min={2} max={48} className="w-full" />
                            </Form.Item>
                        )}

                        {isRecorrente && (
                            <Form.Item
                                name="meses_recorrencia"
                                label="Repetir por quantos meses?"
                                rules={[{ required: true, message: 'Informe a recorrência' }]}
                                help="Serão criados lançamentos futuros com o mesmo valor."
                            >
                                <InputNumber min={2} max={48} className="w-full" />
                            </Form.Item>
                        )}

                        <div className="flex justify-end gap-2 pt-4">
                            <Button onClick={onCancel}>Cancelar</Button>
                            <Button type="primary" htmlType="submit" loading={loading} className="bg-blue-600">
                                Salvar
                            </Button>
                        </div>
                    </Form>
                </Tabs.TabPane>

                <Tabs.TabPane tab="Importar Planilha" key="upload">
                    <div className="py-4">
                        <Dragger
                            name="file"
                            multiple={false}
                            accept=".csv, .xlsx, .xls"
                            customRequest={handleUpload}
                            showUploadList={false}
                        >
                            <p className="ant-upload-text">Clique ou arraste o arquivo (.csv, .xlsx) para esta área</p>
                            <p className="ant-upload-hint">
                                As colunas esperadas são: DESCRICAO, VALOR TOTAL, RESPONSAVEL, CARTAO USADO. A data será considerada como a data atual e o ITEM será ignorado.
                            </p>
                        </Dragger>
                        {uploading && <p className="text-center mt-4 text-blue-600">Importando despesas, aguarde...</p>}
                    </div>
                </Tabs.TabPane>
            </Tabs>
        </Modal>
    );
}
