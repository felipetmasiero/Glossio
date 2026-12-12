import { Link, useNavigate } from "react-router-dom";

import { Button } from "../../components/common/Button/Button";
import { Icon } from "../../components/common/Icon/Icon";
import { Seo } from "../../components/common/Seo/Seo";

import "./NotFound.css";

// Catch-all for any path no route matches. Vercel rewrites every path to
// index.html with a 200, so the HTTP status can't say "not found" - the
// noindex here is what keeps search engines from indexing these URLs.
export function NotFound() {

    const navigate = useNavigate();

    return (

        <div className="page-container not-found-page animate-fade-in">

            <Seo title="Página não encontrada" description="Esta página não existe no Glossio." robots="noindex, nofollow" />

            <p className="not-found-page__label text-mono-label">Erro 404</p>

            <h1 className="not-found-page__title">Página não encontrada</h1>

            <p className="not-found-page__lead">
                O endereço pode ter mudado ou estar digitado errado. Volte para o início
                ou escolha um idioma para continuar estudando.
            </p>

            <div className="not-found-page__actions">
                <Button onClick={() => navigate("/")}>Ir para o início</Button>

                <Link to="/languages" className="not-found-page__link">
                    Ver os idiomas
                    <Icon name="chevron-right" size={14} />
                </Link>
            </div>

        </div>

    );

}
