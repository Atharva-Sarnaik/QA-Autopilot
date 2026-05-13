'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ReactNode, Suspense } from 'react';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  id?: string;
}

const NavLinkInner = ({ href, children, className, id }: NavLinkProps) => {
  const searchParams = useSearchParams();
  const version = searchParams.get('version');
  
  // Construct the new URL preserving the version query param
  const targetHref = version ? `${href}?version=${version}` : href;

  return (
    <Link href={targetHref} className={className} id={id}>
      {children}
    </Link>
  );
};

export const NavLink = (props: NavLinkProps) => (
  <Suspense fallback={<Link href={props.href} className={props.className} id={props.id}>{props.children}</Link>}>
    <NavLinkInner {...props} />
  </Suspense>
);
