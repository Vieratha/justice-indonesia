import type { AnchorHTMLAttributes } from 'react'

// Plain anchor to a hash route, so middle-click, copy link and back/forward all behave natively.
export function Link({ to, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a href={'#' + to} {...rest} />
}
