import type {Metadata} from 'next';
import {Home} from '@/components/home/Home';
import {introEntry, profile} from '@/content/site';

export const metadata: Metadata = {title: 'Intro', description: `Meet ${profile.name}, ${profile.role.toLowerCase()} in Boulder, CO.`};

export default function IntroPage() {
  return <Home initialCase={introEntry.slug} />;
}
