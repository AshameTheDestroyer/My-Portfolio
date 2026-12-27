import { ArrowUpRight, type LucideIcon } from "lucide-react";
import type { AnchorHTMLAttributes, FC, ReactNode } from "react";
import { useLanguage } from "../i18n/language";
import { Tooltip } from "./Tooltip";

type ExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    destination: string;
    /** Drawn before the text. */
    icon?: LucideIcon;
    children: ReactNode;
};

export const ExternalLink: FC<ExternalLinkProps> = ({ href, destination, icon: Icon, children, ...props }) => {
    const { t } = useLanguage();
    return (
        <Tooltip content={destination}>
            <a href={href} target="_blank" rel="noreferrer noopener" {...props}>
                {Icon && <Icon className="icon icon-lead" aria-hidden="true" />}
                {children}
                <ArrowUpRight className="icon icon-mirror" aria-hidden="true" />
                <span className="visually-hidden">{t.opensInNewTab}</span>
            </a>
        </Tooltip>
    );
};
