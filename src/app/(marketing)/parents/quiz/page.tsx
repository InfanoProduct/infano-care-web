import type { Metadata } from 'next';
import { ParentsQuizPage } from '@/features/marketing/components/sections/parents-v2/ParentsQuizPage';
import { ShopService } from '@/services/shop.service';

export const metadata: Metadata = {
  title: 'Find Her Stage Quiz — Shop for Parents | Infano.Care',
  description:
    'Answer four quick questions and find the exact Infano books, first-period kits, or courses matched to your daughter’s age and stage.',
};

export default async function ParentsQuizRoute() {
  const initialProducts = await ShopService.getProductsServer();
  return <ParentsQuizPage initialProducts={initialProducts} />;
}
