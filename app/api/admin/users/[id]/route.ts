import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const targetUser = await prisma.user.findUnique({ where: { id: params.id } });
        if (!targetUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }
        if (targetUser.username === session.user.email) {
            return NextResponse.json({ error: 'Não é permitido excluir o próprio usuário logado.' }, { status: 400 });
        }

        await prisma.user.delete({
            where: { id: params.id }
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { password, name, role } = body;
        
        if (role && role !== 'admin') {
            const targetUser = await prisma.user.findUnique({ where: { id: params.id } });
            if (targetUser && targetUser.username === session.user.email) {
                return NextResponse.json({ error: 'Não é permitido revogar seu próprio privilégio de admin.' }, { status: 400 });
            }
        }

        const updateData: any = {};
        if (password) updateData.hash = bcrypt.hashSync(password, 10);
        if (name) updateData.name = name;
        if (role) updateData.role = role;

        const updatedUser = await prisma.user.update({
            where: { id: params.id },
            data: updateData,
            select: { id: true, name: true, username: true, role: true }
        });
        
        return NextResponse.json(updatedUser);
    } catch (error) {
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}
