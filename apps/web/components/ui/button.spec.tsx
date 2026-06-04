import { render, screen } from "@testing-library/react";
import { Button } from "./button";

describe("Button", () => {
  it("renders an accessible button", () => {
    render(<Button>Approve & Apply</Button>);
    expect(screen.getByRole("button", { name: "Approve & Apply" })).toBeInTheDocument();
  });
});
