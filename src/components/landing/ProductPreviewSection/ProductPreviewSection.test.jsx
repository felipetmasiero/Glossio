import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { ProductPreviewSection } from "./ProductPreviewSection";

describe("ProductPreviewSection", () => {

    it("renders the three screen captions", () => {

        render(<ProductPreviewSection />);

        expect(screen.getByText("Lição estruturada")).not.toBeNull();
        expect(screen.getByText("Tradução com um clique")).not.toBeNull();
        expect(screen.getByText("Revisão espaçada")).not.toBeNull();

    });

    it("shows real screenshots, each with descriptive alt text", () => {

        render(<ProductPreviewSection />);

        const images = screen.getAllByRole("img");
        expect(images).toHaveLength(3);
        images.forEach(image => {
            expect(image.getAttribute("src")).toMatch(/^\/screenshots\/.+\.jpg$/);
            expect(image.getAttribute("alt").length).toBeGreaterThan(20);
        });

    });

});
