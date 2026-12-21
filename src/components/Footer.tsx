import type { FC } from "react";
import { links } from "../data/resume";
import { ExternalLink } from "./ExternalLink";

export const Footer: FC = () => {
    return (
        <footer className="site-footer">
            <p>Hashem Wannous</p>
            <p>
                <ExternalLink href={links.maps} destination="Google Maps">
                    Damascus, Syria
                </ExternalLink>
            </p>
            <p>
                <a href={links.email}>Email Hashem Wannous</a>
            </p>
        </footer>
    );
};
