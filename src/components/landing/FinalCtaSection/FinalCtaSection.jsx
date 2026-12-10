import { Button } from "../../common/Button/Button";

import "./FinalCtaSection.css";

export function FinalCtaSection({
    onCta,
    title = "Comece a estudar hoje.",
    description = "Grátis, sem cartão, sem anúncios. Escolha um idioma e faça sua primeira lição em menos de dois minutos.",
    buttonLabel = "Criar conta grátis"
}) {

    return (

        <div className="final-cta">

            <h2 className="final-cta__title">{title}</h2>

            <p className="final-cta__description">{description}</p>

            <Button onClick={onCta} className="final-cta__button">
                {buttonLabel}
            </Button>

        </div>

    );

}
