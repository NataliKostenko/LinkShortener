'use client';
import { useLinkContext } from '../context/LinkContext';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import DirectionsIcon from '@mui/icons-material/Directions';
import { FormEvent, ChangeEvent, JSX } from 'react';

export default function InputFieldLongLink(): JSX.Element {
	const { originalUrl, setOriginalUrl, setShortUrl } = useLinkContext();

	const handleShorten = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!originalUrl) return;

		try {
			const res = await fetch('/api/reduce', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ originalUrl }),
			});

			const data: { shortId?: string } = await res.json();

			if (data.shortId) {
				setShortUrl(`${window.location.origin}/${data.shortId}`);
				setOriginalUrl('');
			} else {
				setShortUrl('Ошибка');
			}
		} catch (error) {
			console.error('Ошибка при сокращении ссылки:', error);
			setShortUrl('Ошибка');
		}
	};

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		setOriginalUrl(e.target.value);
	};

	return (
		<form onSubmit={handleShorten}>
			<Paper
				elevation={12}
				square={false}
				sx={{ p: '2px 4px', display: 'flex', alignItems: 'center', width: { xs: '100%', sm: 350, md: 400 } }}
			>
				<InputBase
					sx={{ ml: 1, flex: 1 }}
					placeholder="long link"
					value={originalUrl}
					onChange={handleChange}
					inputProps={{ 'aria-label': 'long link' }}
				/>
				<Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
				<IconButton
					type="submit"
					color="primary"
					sx={{ p: '10px' }}
					aria-label="generate short link"
				>
					<DirectionsIcon />
				</IconButton>
			</Paper>
		</form>
	);
}
