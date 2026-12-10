import { Link, useNavigate } from "react-router-dom";

import "../../components/landing/HeroSection/HeroSection.css";
import "./Teachers.css";

import { Button } from "../../components/common/Button/Button";
import { Icon } from "../../components/common/Icon/Icon";
import { Seo } from "../../components/common/Seo/Seo";
import { LandingSection } from "../../components/landing/LandingSection/LandingSection";
import { HowItWorksSection } from "../../components/landing/HowItWorksSection/HowItWorksSection";
import { FaqSection } from "../../components/landing/FaqSection/FaqSection";
import { FinalCtaSection } from "../../components/landing/FinalCtaSection/FinalCtaSection";
import { trackEvent, ANALYTICS_EVENTS } from "../../utils/analytics";

const TRUST_SIGNALS = ["Grátis", "Sem anúncios", "Sem cartão"];

const REASONS = [
    {
        key: "free",
        title: "Grátis e sem anúncios",
        description: "Nenhum aluno fica de fora por custo, e nada disputa a atenção da turma durante a aula."
    },
    {
        key: "levels",
        title: "Conteúdo por nível, do A1 ao C2",
        description: "Inglês, francês e português no padrão CEFR. Quem já sabe um pouco faz o teste de nivelamento e começa no nível certo."
    },
    {
        key: "open",
        title: "Lições abertas, sem cadastro",
        description: "Qualquer lição pode ser aberta por link, sem login: dá para projetar na sala ou mandar no grupo da turma."
    },
    {
        key: "progress",
        title: "Cada aluno com o próprio progresso",
        description: "Lições concluídas, palavras aprendidas, sequência de estudo e revisões ficam no painel de cada um."
    }
];

// Real sequence (what to do first, then next), so it uses the landing's
// numbered list rather than a card grid.
const STEPS = [
    {
        key: "pick",
        title: "Escolha a lição da semana",
        description: "Navegue pelos cursos sem criar conta e copie o link da lição que combina com o que você vai trabalhar."
    },
    {
        key: "accounts",
        title: "Peça que cada aluno crie uma conta",
        description: "É grátis e leva menos de um minuto. A conta guarda o progresso e as fichas de cada um, em qualquer aparelho."
    },
    {
        key: "read",
        title: "Leiam juntos em aula",
        description: "Clicar numa palavra mostra a tradução sem sair do texto. Quem quiser salva a palavra como ficha."
    },
    {
        key: "review",
        title: "A revisão fica para casa",
        description: "A revisão espaçada avisa cada aluno quando revisar cada ficha, antes que ele esqueça."
    },
    {
        key: "follow",
        title: "Acompanhe o progresso",
        description: "Peça que os alunos mostrem o painel de estatísticas (lições concluídas, palavras aprendidas, sequência) ou mandem um print."
    }
];

const TEACHER_FAQS = [
    {
        question: "É grátis mesmo, para a turma toda?",
        answer: "Sim. Criar conta e estudar não custa nada, não pede cartão e não tem anúncios."
    },
    {
        question: "Os alunos precisam de conta?",
        answer: "Para ler as lições, não. Para salvar o progresso, guardar fichas e fazer a revisão espaçada, sim: cada aluno cria a sua."
    },
    {
        question: "Consigo ver o progresso da turma inteira num só lugar?",
        answer: "Ainda não. Hoje não existe um painel do professor: cada aluno vê o próprio progresso no painel de estatísticas e pode mostrar a você."
    },
    {
        question: "Funciona no celular?",
        answer: "Sim. O Glossio funciona no navegador do celular e do computador, e pode ser instalado como app."
    }
];

export function Teachers() {

    const navigate = useNavigate();

    // Every trackEvent call on this page goes through these two handlers,
    // mirroring Landing.jsx: the section components stay presentational.
    function handleCtaClick(cta, location, destination) {
        trackEvent(ANALYTICS_EVENTS.TEACHERS_CTA_CLICKED, { cta, location });
        navigate(destination);
    }

    function handleFaqOpen(question) {
        trackEvent(ANALYTICS_EVENTS.TEACHERS_FAQ_OPENED, { question });
    }

    return (

        <div className="teachers-page animate-fade-in">

            <Seo
                title="Para professores"
                description="Use o Glossio com a sua turma: lições de inglês, francês e português por nível (CEFR), grátis, sem anúncios, com o progresso de cada aluno."
                path="/professores"
            />

            <section className="landing-hero">

                <p className="landing-hero__wordmark text-mono-label">Para professores</p>

                <h1 className="landing-hero__title">Use o Glossio com a sua turma.</h1>

                <p className="landing-hero__description">
                    Lições de inglês, francês e português organizadas por nível, que os
                    alunos leem em aula e revisam em casa. Grátis, sem anúncios, e cada
                    aluno com o próprio progresso.
                </p>

                <div className="landing-hero__actions">
                    <Button onClick={() => handleCtaClick("criar_conta", "hero", "/register")}>
                        Criar minha conta grátis
                    </Button>

                    <Link
                        to="/languages"
                        className="landing-hero__tertiary-link"
                        onClick={() => trackEvent(ANALYTICS_EVENTS.TEACHERS_CTA_CLICKED, { cta: "ver_conteudo", location: "hero" })}
                    >
                        Ver as lições sem criar conta
                        <Icon name="chevron-right" size={14} />
                    </Link>
                </div>

                <ul className="landing-hero__trust" aria-label="Condições para a turma">
                    {TRUST_SIGNALS.map(signal => (
                        <li key={signal}>
                            <Icon name="check" size={14} />
                            {signal}
                        </li>
                    ))}
                </ul>

            </section>

            <LandingSection eyebrow="Na sala de aula" title="Por que funciona com uma turma" tone="surface">
                <ul className="teachers-reasons">
                    {REASONS.map(reason => (
                        <li className="teachers-reasons__item" key={reason.key}>
                            <Icon name="check" size={18} className="teachers-reasons__icon" />
                            <div>
                                <h3 className="teachers-reasons__title">{reason.title}</h3>
                                <p className="teachers-reasons__description">{reason.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </LandingSection>

            <LandingSection eyebrow="Passo a passo" title="Como usar com a sua turma" tone="background">
                <HowItWorksSection steps={STEPS} />
            </LandingSection>

            <LandingSection eyebrow="Dúvidas" title="Perguntas de professores" tone="surface">
                <FaqSection faqs={TEACHER_FAQS} onFaqOpen={handleFaqOpen} />
            </LandingSection>

            <LandingSection tone="background">
                <FinalCtaSection
                    title="Monte a primeira aula hoje."
                    description="Crie sua conta, escolha uma lição e mande o link para a turma. Grátis, sem cartão, sem anúncios."
                    buttonLabel="Criar minha conta grátis"
                    onCta={() => handleCtaClick("criar_conta", "final_cta", "/register")}
                />
            </LandingSection>

        </div>

    );

}
