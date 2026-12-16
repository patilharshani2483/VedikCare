import { Link } from 'react-router';
import { assets } from '../../content/site';

export function Logo({ tone = 'dark', className = '' }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <Link to="/" className={`logo ${className}`} aria-label="VedikCare — home">
      <img src={assets.logoMark} alt="" width={326} height={220} className="logo__mark" />
      <img src={tone === 'light' ? assets.wordmarkCream : assets.wordmark} alt="VedikCare" width={559} height={110} className="logo__word" />
    </Link>
  );
}
