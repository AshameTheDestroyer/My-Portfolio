import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, FC, ReactNode } from "react";

type ExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    destination: string;
    children: ReactNode;
};

export const ExternalLink: FC<ExternalLinkProps> = ({ href, destination, children, ...props }) => (
    <a href={href} target="_blank" rel="noreferrer noopener" title={destination} {...props}>
        {children}
        <ArrowUpRight className="icon" aria-hidden="true" />
        <span className="visually-hidden"> ({destination}, opens in a new tab)</span>
    </a>
);
