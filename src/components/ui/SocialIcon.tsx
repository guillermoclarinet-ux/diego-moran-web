import type { IconType } from 'react-icons';
import { FaApple, FaFacebookF, FaInstagram, FaSpotify, FaYoutube } from 'react-icons/fa6';
import type { SocialId } from '@/data/site';

const icons: Record<SocialId, IconType> = {
  spotify: FaSpotify,
  youtube: FaYoutube,
  instagram: FaInstagram,
  facebook: FaFacebookF,
  apple: FaApple,
};

type SocialIconProps = {
  id: SocialId;
  className?: string;
};

export function SocialIcon({ id, className }: SocialIconProps) {
  const Icon = icons[id];
  return <Icon aria-hidden="true" className={className} />;
}
