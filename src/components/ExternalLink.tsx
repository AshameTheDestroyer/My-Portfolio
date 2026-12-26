import { ArrowUpRight, type LucideIcon } from "lucide-react";
import type { AnchorHTMLAttributes, FC, ReactNode } from "react";

type ExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    destination: string;
    /** Drawn before the text. */
    icon?: LucideIcon;
    children: ReactNode;
};

export const ExternalLink: FC<ExternalLinkProps> = ({ href, destination, icon: Icon, children, ...props }) => (
    <a href={href} target="_blank" rel="noreferrer noopener" title={destination} {...props}>
        {Icon && <Icon className="icon icon-lead" aria-hidden="true" />}
        {children}
        <ArrowUpRight className="icon" aria-hidden="true" />
        <span className="visually-hidden"> ({destination}, opens in a new tab)</span>
    </a>
);
