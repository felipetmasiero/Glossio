import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { Input } from "../../components/common/Input/Input";
import { Button } from "../../components/common/Button/Button";
import { Icon } from "../../components/common/Icon/Icon";
import { Seo } from "../../components/common/Seo/Seo";
import { useColdStartNotice } from "../../hooks/useColdStartNotice";
import { trackEvent, ANALYTICS_EVENTS } from "../../utils/analytics";

import "../Login/Login.css";

// Same three promises the landing hero makes, so the step right after the
// "Começar agora" click still looks like the same product.
const TRUST_SIGNALS = ["Grátis para começar", "Sem anúncios", "Sem hábito gamificado"];

export function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isServerWaking = useColdStartNotice(isSubmitting);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            await register({ name, email, password });
            // Fired only after register() resolves - a real account now
            // exists in the backend, not just a submitted form (an error
            // caught below never reaches this line). "method: email" keeps
            // this comparable if a social-login option is ever added later.
            trackEvent(ANALYTICS_EVENTS.SIGN_UP, { method: "email" });
            // A brand-new account never has a language chosen yet - unlike
            // Login, this must never fall back to "/home" based on
            // localStorage, which reflects the browser's last session, not
            // this new account (see Navbar's handleLogout, which clears it
            // precisely so it can't leak into the next account created on
            // the same browser).
            navigate("/choose-language", { replace: true });
        } catch (err) {
            // httpClient sets `status` only when the server actually
            // answered; a network failure or timeout never gets one, hence
            // the fallback. Deliberately nothing else from the form is
            // sent - the status alone separates the failure modes.
            trackEvent(ANALYTICS_EVENTS.SIGNUP_ERROR, { status: err.status ?? "network_error" });
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (

        <div className="page-container auth-page animate-fade-in">

            <Seo title="Criar conta" description="Crie sua conta gratuita no Glossio e comece a aprender um novo idioma hoje." path="/register" />

            <header className="auth-page__header">
                <img src="/logo.png" alt="" className="auth-page__logo" width="40" height="40" />
                <p className="auth-page__label text-mono-label">Glossio</p>
                <h1 className="auth-page__title">Criar conta</h1>
                <p className="auth-page__lead">Grátis, em menos de um minuto. Depois é só escolher o idioma.</p>
            </header>

            <form className="auth-page__form" onSubmit={handleSubmit}>

                <label className="auth-page__field-label" htmlFor="auth-name">Nome</label>
                <Input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Seu nome"
                    value={name}
                    onChange={event => setName(event.target.value)}
                />

                <label className="auth-page__field-label" htmlFor="auth-email">E-mail</label>
                <Input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="voce@exemplo.com"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                />

                <label className="auth-page__field-label" htmlFor="auth-password">Senha</label>
                <Input
                    id="auth-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="Mínimo de 8 caracteres"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                />

                {error && <p className="auth-page__error" role="alert">{error}</p>}

                {isServerWaking && (
                    <p className="auth-page__notice" role="status">
                        Acordando o servidor… Na primeira visita isso pode levar até um minuto. Não feche a página.
                    </p>
                )}

                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Criando conta..." : "Criar conta"}
                </Button>

            </form>

            <p className="auth-page__switch">
                Já tem uma conta? <Link to="/login">Entrar</Link>
            </p>

            <ul className="auth-page__trust" aria-label="Por que confiar no Glossio">
                {TRUST_SIGNALS.map(signal => (
                    <li key={signal}>
                        <Icon name="check" size={14} />
                        {signal}
                    </li>
                ))}
            </ul>

        </div>

    );

}
