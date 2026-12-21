import type { AnchorHTMLAttributes, FC, ReactNode } from "react";

type ExternalLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    destination: string;
    children: ReactNode;
};

export const ExternalLink: FC<ExternalLinkProps> = ({
    href,
    destination,
    children,
    className,
    ...props
}) => {
    const external = href.startsWith("http");

    return (
        <a
            href={href}
            className={className}
            {...(external
                ? { target: "_blank", rel: "noreferrer noopener" }
                : {})}
            {...props}
        >
            {children}
            <span className="link-destination"> ({destination})</span>
            {external && (
                <span className="visually-hidden"> (opens in a new tab)</span>
            )}
        </a>
    );
};
