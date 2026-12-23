import Image from "next/image";
import Link from "next/link";
import styles from "./PropertyCardMedia.module.css";

interface PropertyCardMediaProps {
  href: string;
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}

export default function PropertyCardMedia({
  href,
  src,
  alt,
  sizes,
  className,
  imageClassName,
  badge,
  action,
}: PropertyCardMediaProps) {
  return (
    <div className={`${styles.wrapper} ${className ?? ""}`}>
      <Link href={href} className={styles.imageLink} aria-label={alt}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`${styles.image} ${imageClassName ?? ""}`}
        />
      </Link>

      {badge}
      {action}
    </div>
  );
}
