import {
  BookOpen,
  Briefcase,
  Car,
  Coffee,
  Film,
  Gift,
  HeartPulse,
  Home,
  PawPrint,
  PiggyBank,
  Receipt,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Utensils,
  Plane,
} from 'lucide-react';
import type { CategoryIconKey, CategoryId } from '../types/finance';

interface CategoryIconProps {
  category?: CategoryId;
  iconKey?: CategoryIconKey;
  className?: string;
}

function resolveIconKey(category?: CategoryId, iconKey?: CategoryIconKey): CategoryIconKey {
  if (iconKey) return iconKey;
  switch (category) {
    case 'makanan':
      return 'utensils';
    case 'tempat_tinggal':
      return 'home';
    case 'belanja_harian':
      return 'shopping_bag';
    case 'tagihan':
      return 'receipt';
    case 'transportasi':
      return 'car';
    case 'hiburan':
      return 'film';
    case 'kesehatan':
      return 'heart_pulse';
    case 'pendidikan':
      return 'book_open';
    default:
      return 'tag';
  }
}

export function CategoryIcon({
  category,
  iconKey,
  className = 'w-4 h-4',
}: CategoryIconProps) {
  const key = resolveIconKey(category, iconKey);
  switch (key) {
    case 'utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'home':
      return <Home className={className} aria-hidden="true" />;
    case 'shopping_bag':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'receipt':
      return <Receipt className={className} aria-hidden="true" />;
    case 'car':
      return <Car className={className} aria-hidden="true" />;
    case 'film':
      return <Film className={className} aria-hidden="true" />;
    case 'heart_pulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'book_open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'gift':
      return <Gift className={className} aria-hidden="true" />;
    case 'paw_print':
      return <PawPrint className={className} aria-hidden="true" />;
    case 'plane':
      return <Plane className={className} aria-hidden="true" />;
    case 'shirt':
      return <Shirt className={className} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'piggy_bank':
      return <PiggyBank className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'tag':
    default:
      return <Tag className={className} aria-hidden="true" />;
  }
}
