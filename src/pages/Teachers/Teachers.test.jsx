import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const navigateSpy = vi.fn();

vi.mock("react-router-dom", async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, useNavigate: () => navigateSpy };
});

vi.mock("../../utils/analytics", async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, trackEvent: vi.fn() };
});

import { Teachers } from "./Teachers";
import { trackEvent, ANALYTICS_EVENTS } from "../../utils/analytics";

function renderTeachers() {
    return render(
        <MemoryRouter>
            <Teachers />
        </MemoryRouter>
    );
}

describe("Teachers", () => {

    beforeEach(() => {
        navigateSpy.mockClear();
        trackEvent.mockClear();
    });

    it("tracks the hero CTA with its location and sends the teacher to /register", () => {

        renderTeachers();

        fireEvent.click(screen.getAllByRole("button", { name: "Criar minha conta grátis" })[0]);

        expect(trackEvent).toHaveBeenCalledWith(ANALYTICS_EVENTS.TEACHERS_CTA_CLICKED, { cta: "criar_conta", location: "hero" });
        expect(navigateSpy).toHaveBeenCalledWith("/register");

    });

    it("tracks the final CTA separately from the hero one", () => {

        renderTeachers();

        fireEvent.click(screen.getAllByRole("button", { name: "Criar minha conta grátis" })[1]);

        expect(trackEvent).toHaveBeenCalledWith(ANALYTICS_EVENTS.TEACHERS_CTA_CLICKED, { cta: "criar_conta", location: "final_cta" });

    });

    it("tracks the 'see lessons' link, which stays a normal link to /languages", () => {

        renderTeachers();

        const link = screen.getByRole("link", { name: /Ver as lições sem criar conta/ });
        expect(link.getAttribute("href")).toBe("/languages");

        fireEvent.click(link);

        expect(trackEvent).toHaveBeenCalledWith(ANALYTICS_EVENTS.TEACHERS_CTA_CLICKED, { cta: "ver_conteudo", location: "hero" });

    });

    it("tracks which teacher FAQ was opened", () => {

        renderTeachers();

        const details = screen.getByText("Os alunos precisam de conta?").closest("details");
        details.open = true;
        fireEvent(details, new Event("toggle"));

        expect(trackEvent).toHaveBeenCalledWith(ANALYTICS_EVENTS.TEACHERS_FAQ_OPENED, { question: "Os alunos precisam de conta?" });

    });

    it("does not promise a teacher dashboard that does not exist", () => {

        renderTeachers();

        expect(screen.getByText(/Hoje não existe um painel do professor/)).not.toBeNull();

    });

});
