'use client';
import { useLinkContext } from '../context/LinkContext';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import AddLinkIcon from '@mui/icons-material/AddLink';
import DirectionsIcon from '@mui/icons-material/Directions';
import { FormEvent, ChangeEvent, JSX, useRef } from 'react';

export default function LongLinkField(): JSX.Element {
	const { originalUrl, setOriginalUrl, setShortUrl } = useLinkContext();
	const inputRef = useRef<HTMLInputElement>(null);
 
	 const handlePaste = async () => {
		try {
			const text = await navigator.clipboard.readText();
			if (text) {
				setOriginalUrl(text);
				if (inputRef.current) {
					inputRef.current.focus();
					inputRef.current.setSelectionRange(text.length, text.length);
				}
			}
		} catch (err) {
			console.error('Error when inserting a link:', err);
		}
	}; 

	
	const handleShorten = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!originalUrl) return;

		try {
			const res = await fetch('/reduce', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ originalUrl }),
			});

			const data: { shortId?: string } = await res.json();

			if (data.shortId) {
				setShortUrl(`${window.location.origin}/${data.shortId}`);
			} else {
				setShortUrl('Error');
			}
		} catch (error) {
			console.error('Error when shortening a link:', error);
			setShortUrl('Error');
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
				sx={{
					p: '2px 4px',
					display: 'flex',
					alignItems: 'center',
					width: { xs: '100%', sm: 350, md: 400 }
				}}
			>
				<InputBase
					inputRef={inputRef}
					sx={{ ml: 1, flex: 1 }}
					placeholder="long link"
					value={originalUrl}
					onChange={handleChange}
					inputProps={{ 'aria-label': 'long link' }}
				/>
				<Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />			
				<Tooltip title="Insert link">
					<IconButton
						color="primary"
						sx={{ p: '10px' }}
						aria-label="paste link"
						onClick={handlePaste}
					>
						<AddLinkIcon />
					</IconButton>
				</Tooltip>			
				<Tooltip title="Shorten link">
					<IconButton
						type="submit"
						color="primary"
						sx={{ p: '10px' }}
						aria-label="generate short link"
					>
						<DirectionsIcon />
					</IconButton>
				</Tooltip>
			</Paper>
		</form>
	);
}
