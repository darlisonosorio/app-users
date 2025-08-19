import "@testing-library/jest-dom";

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppRoutes from "./Routes";

jest.mock("./pages/Users", () => () => <div>Mocked Users Page</div>);
jest.mock("./pages/AddUser", () => () => <div>Mocked AddUser Page</div>);

describe("AppRoutes", () => {
  it("should render Users page at '/'", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Mocked Users Page")).toBeInTheDocument();
  });

  it("should render AddUser page at '/add'", () => {
    render(
      <MemoryRouter initialEntries={["/add"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Mocked AddUser Page")).toBeInTheDocument();
  });

  it("should render AddUser page at '/:id'", () => {
    render(
      <MemoryRouter initialEntries={["/123"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Mocked AddUser Page")).toBeInTheDocument();
  });
});
