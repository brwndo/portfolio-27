import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Home} from '@/components/home/Home';
import {caseStudies, profile} from '@/content/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({slug: c.slug}));
}

export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const {slug} = await params;
  const study = caseStudies.find((c) => c.slug === slug);
  if (!study) return {};
  return {title: study.name, description: `${study.name}: ${study.tagline}. A case study by ${profile.name}.`};
}

export default async function CasePage({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  if (!caseStudies.some((c) => c.slug === slug)) notFound();
  return <Home initialCase={slug} />;
}
