import { redirect } from 'next/navigation';
import pool from '../../lib/db';

export const dynamic = 'force-dynamic';

export default async function Page({
	params,
}: {
	params: Promise<{ shortId: string }>
}) {
	const { shortId } = await params;

	const result = await pool.query(
		'SELECT fulllink FROM public.links WHERE shortlink = $1',
		[shortId]
	);

	if (result.rows.length > 0) {
		return redirect(result.rows[0].fulllink);
	}

	return <p>Ссылка не найдена</p>;
}
