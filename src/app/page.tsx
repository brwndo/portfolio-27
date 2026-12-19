'use client';

import {VStack, HStack} from '@astryxdesign/core/Layout';
import {Heading, Text} from '@astryxdesign/core/Text';
import {ColorModeSwitch} from '@/components/site/ColorModeSwitch';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <HStack gap={3} vAlign="center" className={styles.bar}>
        <Text type="body" weight="bold">
          brawndo.xyz
        </Text>
        <ColorModeSwitch />
      </HStack>
      <VStack gap={4} className={styles.hero}>
        <Heading level={1}>Portfolio in progress</Heading>
        <Text type="body" color="secondary">
          Intro film, selected work, and highlights land here next.
        </Text>
      </VStack>
    </main>
  );
}
