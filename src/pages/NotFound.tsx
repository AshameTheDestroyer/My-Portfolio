import type { FC } from "react";

export const NotFound: FC = () => {
    return (
        <main className="wrap section">
            <h1>Page not found</h1>
            <p>That address is not part of this portfolio.</p>
            <p>
                <a href="/">Back to Home</a>
            </p>
        </main>
    );
};
