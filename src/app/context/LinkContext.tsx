'use client';
import React, { createContext, useContext, useState, ReactNode, JSX } from 'react';

interface LinkContextType {
	originalUrl: string;
	setOriginalUrl: (url: string) => void;
	shortUrl: string;
	setShortUrl: (url: string) => void;
}

const LinkContext = createContext<LinkContextType | null>(null);

interface LinkProviderProps {
	children: ReactNode;
}

export function LinkProvider({ children }: LinkProviderProps): JSX.Element {
	const [originalUrl, setOriginalUrl] = useState<string>('');
	const [shortUrl, setShortUrl] = useState<string>('');

	return (
		<LinkContext.Provider value={{ originalUrl, setOriginalUrl, shortUrl, setShortUrl }}>
			{children}
		</LinkContext.Provider>
	);
}

export function useLinkContext(): LinkContextType {
	const context = useContext(LinkContext);
	if (!context) {
		throw new Error('useLinkContext must be used within a LinkProvider');
	}
	return context;
}
