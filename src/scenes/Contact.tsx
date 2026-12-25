import { useRef, useState, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { Figurine } from "../components/Figurine";
import { links } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const address = links.email.replace("mailto:", "");

export const Contact: FC = () => {
    const ref = useRef<HTMLElement>(null);
    useScene(ref);
    const [copied, setCopied] = useState("");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            setCopied("Copied");
        } catch {
            setCopied("Select the address to copy it");
        }
        window.setTimeout(() => setCopied(""), 2500);
    };

    return (
        <section id="contact" className="contact" ref={ref} aria-labelledby="contact-heading">
            <div className="wrap contact-grid">
                <div className="contact-copy">
                    <h2 id="contact-heading">Contact</h2>
                    <p className="address">
                        <a href={links.email}>
                            hashem.wannous
                            <wbr />
                            @gmail.com
                        </a>
                    </p>
                    <p className="actions">
                        <button type="button" className="button" onClick={copy}>
                            Copy email
                        </button>
                        <ExternalLink href={links.whatsapp} destination="wa.me/963947233978">
                            WhatsApp
                        </ExternalLink>
                        <a href="tel:+963947233978">+963 947 233 978</a>
                        <span role="status">{copied}</span>
                    </p>
                    <p className="actions">
                        <ExternalLink href={links.linkedin} destination="linkedin.com/in/ashamethedestroyer">
                            LinkedIn
                        </ExternalLink>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer">
                            GitHub
                        </ExternalLink>
                        <ExternalLink href={links.maps} destination="Google Maps">
                            Damascus, Syria
                        </ExternalLink>
                        <a href={asset(links.resume)} download>
                            Resume PDF
                        </a>
                    </p>
                </div>
                <Figurine
                    className="contact-character"
                    src={asset("images/character/07-contact.png")}
                    alt="Clay figurine of Hashem waving and holding a sealed envelope"
                    pose="contact"
                />
            </div>
        </section>
    );
};
