import { DeviceFrameMockup } from "../DeviceFrameMockup/DeviceFrameMockup";

import "./ProductPreviewSection.css";

// Real screenshots of the app, taken at a 390px phone viewport against a
// local backend with a throwaway account (first English A1 lesson, a word
// opened from its dialogue, and the review session for words saved from
// it). To refresh them, replace the files in public/screenshots/ keeping
// the same 520px width.
const SCREENS = [
    {
        label: "Lição estruturada",
        src: "/screenshots/app-lesson.jpg",
        alt: "Tela da lição Cumprimentos, Inglês A1: lição 1 de 12, duração de 8 minutos e lista de objetivos."
    },
    {
        label: "Tradução com um clique",
        src: "/screenshots/app-word-popup.jpg",
        alt: "Verbete aberto sobre um diálogo da lição: Nice to meet you, Prazer em conhecer você, com o botão Adicionar às fichas."
    },
    {
        label: "Revisão espaçada",
        src: "/screenshots/app-flashcard-review.jpg",
        alt: "Ficha 1 de 5 no modo de estudo, mostrando bom dia, com os botões De novo, Bom e Fácil."
    }
];

export function ProductPreviewSection() {

    return (

        <div className="product-preview">
            {SCREENS.map(screen => (
                <DeviceFrameMockup key={screen.src} {...screen} />
            ))}
        </div>

    );

}
