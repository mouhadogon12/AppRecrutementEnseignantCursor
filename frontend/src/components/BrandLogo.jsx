export default function BrandLogo({ size = 'md', className = '' }) {
  return (
    <img
      src="/logo-uasz.png"
      alt="Universite Assane Seck de Ziguinchor"
      className={`brand-logo brand-logo--${size} ${className}`.trim()}
    />
  );
}
