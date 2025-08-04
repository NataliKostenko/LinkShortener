import { nanoid } from 'nanoid';
import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: NextRequest) {
	try {
		const { originalUrl } = await req.json();

		if (!originalUrl || typeof originalUrl !== 'string') {
			return NextResponse.json({ error: 'Некорректная ссылка' }, { status: 400 });
		}

		const existing = await pool.query(
			'SELECT shortlink FROM public.links WHERE fulllink = $1',
			[originalUrl]
		);

		if (existing.rows.length > 0) {
			return NextResponse.json({ shortId: existing.rows[0].shortlink });
		}

		const shortId = nanoid(6);

		await pool.query(
			'INSERT INTO public.links (shortlink, fulllink) VALUES ($1, $2)',
			[shortId, originalUrl]
		);

		return NextResponse.json({ shortId });
	} catch (error) {
		console.error('Ошибка при создании ссылки:', error);
		return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
	}
}


