import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { Input } from "../../components/common/Input/Input";
import { Button } from "../../components/common/Button/Button";
import { Icon } from "../../components/common/Icon/Icon";
import { Seo } from "../../components/common/Seo/Seo";
import { useColdStartNotice } from "../../hooks/useColdStartNotice";

import "./Login.css";

// Same three promises the landing hero makes, so the step right after the
// "Começar agora" click still looks like the same product.
const TRUST_SIGNALS = ["Grátis para começar", "Sem anúncios", "Sem hábito gamificado"];

export function Login() {

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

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
            await login(email, password);
            const redirectTo = location.state?.from?.pathname
                || (localStorage.getItem("language") ? "/home" : "/choose-language");
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (

        <div className="page-container auth-page animate-fade-in">

            <Seo title="Entrar" description="Entre na sua conta Glossio para continuar seus estudos de idiomas." path="/login" />

            <header className="auth-page__header">
                <img src="/logo.png" alt="" className="auth-page__logo" width="40" height="40" />
                <p className="auth-page__label text-mono-label">Glossio</p>
                <h1 className="auth-page__title">Entrar</h1>
                <p className="auth-page__lead">Continue de onde você parou.</p>
            </header>

            <form className="auth-page__form" onSubmit={handleSubmit}>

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
                    autoComplete="current-password"
                    required
                    placeholder="Sua senha"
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
                    {isSubmitting ? "Entrando..." : "Entrar"}
                </Button>

            </form>

            <p className="auth-page__switch">
                Ainda não tem uma conta? <Link to="/register">Cadastre-se</Link>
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
