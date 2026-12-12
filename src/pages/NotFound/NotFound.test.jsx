import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const navigateSpy = vi.fn();

vi.mock("react-router-dom", async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, useNavigate: () => navigateSpy };
});

import { NotFound } from "./NotFound";

function renderNotFound() {
    return render(
        <MemoryRouter initialEntries={["/endereco-que-nao-existe"]}>
            <NotFound />
        </MemoryRouter>
    );
}

describe("NotFound", () => {

    beforeEach(() => {
        navigateSpy.mockClear();
    });

    it("says the page was not found", () => {

        renderNotFound();

        expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).not.toBeNull();

    });

    it("asks search engines not to index the URL, since the server answers 200", () => {

        renderNotFound();

        expect(document.querySelector('meta[name="robots"]').getAttribute("content")).toBe("noindex, nofollow");

    });

    it("offers a way back home and a link to the languages", () => {

        renderNotFound();

        fireEvent.click(screen.getByRole("button", { name: "Ir para o início" }));
        expect(navigateSpy).toHaveBeenCalledWith("/");

        expect(screen.getByRole("link", { name: /Ver os idiomas/ }).getAttribute("href")).toBe("/languages");

    });

});
