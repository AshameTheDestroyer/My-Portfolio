import type { FC } from "react";

export const NotFound: FC = () => {
    return (
        <main id="main" className="not-found" tabIndex={-1}>
            {/* Hosts answer unknown paths with the portfolio page, so this keeps them out of search results */}
            <meta name="robots" content="noindex" />
            <h1>Page not found</h1>
            <p>This address is not part of the portfolio.</p>
            <p>
                <a href="/">Return to the portfolio home</a>
            </p>
        </main>
    );
};
