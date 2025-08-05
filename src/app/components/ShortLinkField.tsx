'use client';
import { useLinkContext } from '../context/LinkContext';
import { useState, useEffect, JSX } from 'react';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Tooltip from '@mui/material/Tooltip';

export default function ShortLinkField(): JSX.Element | null {
	const { shortUrl, setShortUrl } = useLinkContext();
	const [copied, setCopied] = useState<boolean>(false);

	useEffect(() => {
		if (!shortUrl) return;

		const timer = setTimeout(() => {
			setShortUrl('');
		}, 5000);

		return () => clearTimeout(timer);
	}, [shortUrl, setShortUrl]);

	const handleCopy = async () => {
		if (!shortUrl) return;

		try {
			await navigator.clipboard.writeText(shortUrl);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch (err) {
			console.error('Ошибка копирования в буфер обмена:', err);
		}
	};

	if (!shortUrl) return null;

	return (
		<Paper
			component="form"
			elevation={12}
			square={false}
			sx={{
				p: '2px 4px',
				display: 'flex',
				alignItems: 'center',
				width: { xs: '100%', sm: 350, md: 400 },
				mt: 2,
			}}
			onSubmit={(e) => e.preventDefault()}
		>
			<InputBase
				sx={{ ml: 1, flex: 1 }}
				value={shortUrl}
				readOnly
				placeholder="short link"
				inputProps={{ 'aria-label': 'short link' }}
			/>
			<Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
			<Tooltip title={copied ? 'Скопировано!' : 'Скопировать'}>
				<IconButton color="primary" sx={{ p: '10px' }} onClick={handleCopy}>
					<ContentCopyIcon />
				</IconButton>
			</Tooltip>
		</Paper>
	);
}
