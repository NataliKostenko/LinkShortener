import styles from './page.module.css';
import LongLinkField from './components/LongLinkField';
import ShortLinkField from '../app/components/ShortLinkField';
import { LinkProvider } from './context/LinkContext';
import React, { JSX } from 'react';

export default function Home(): JSX.Element {
  return (
    <LinkProvider>
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.wrapElement}>
            <LongLinkField />
            <ShortLinkField />
          </div>
        </main>
      </div>
    </LinkProvider>
  );
}
