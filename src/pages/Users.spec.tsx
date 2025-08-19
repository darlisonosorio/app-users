import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import UsersPage from "./Users";
import * as UsersService from "../services/UsersService";

jest.mock('host/BaseService', () => ({
  __esModule: true,
  ...jest.requireActual('host/BaseService'),
  default: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  })),
}));

jest.mock("host/Toolbar", () => () => <div data-testid="toolbar" />);
jest.mock("host/ConfirmModal", () => ({ open, message, onConfirm }: any) =>
  open ? <div data-testid="confirm-modal" onClick={onConfirm}>{message}</div> : null
);

jest.mock("../services/UsersService");

const mockNavigate = jest.fn();
const mockLocation = { pathname: "/users", key: "123" };

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useLocation: () => mockLocation,
}));

describe("UsersPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (UsersService.fetchUsers as jest.Mock).mockResolvedValue({
      data: [
        { id: 1, name: "John", email: "john@example.com", status: "active" },
        { id: 2, name: "Jane", email: "jane@example.com", status: "inactive" },
      ],
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
    });
  });

  it("renders the toolbar and users table", async () => {
    render(<UsersPage />);
    expect(screen.getByTestId("toolbar")).toBeInTheDocument();

    await waitFor(() => {
        expect(screen.getByText("John")).toBeInTheDocument();
        expect(screen.getByText("Jane")).toBeInTheDocument();
    });

    const userRows = screen.getAllByRole("row");
    expect(userRows.length).toBe(3);
  });

  it("navigates correctly when creating or editing a user", async () => {
    render(<UsersPage />);

    const createButton = screen.getByText(/Novo Usuário/i);
    createButton.click();
    expect(mockNavigate).toHaveBeenCalledWith("/users/add");

    await waitFor(() => {
      const editButton = screen.getByLabelText("edit-1");
      editButton.click();
      expect(mockNavigate).toHaveBeenCalledWith("/users/1");
    });
  });

  it("handles user deletion via ConfirmModal", async () => {
    (UsersService.deleteUser as jest.Mock).mockResolvedValue({});

    render(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText("John")).toBeInTheDocument();
    });

    const deleteButton = screen.getByLabelText("delete-1");
    fireEvent.click(deleteButton);

    const modal = screen.getByTestId("confirm-modal");
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveTextContent("Deseja realmente remover este item?");

    fireEvent.click(modal);

    await waitFor(() => {
      expect(UsersService.deleteUser).toHaveBeenCalledWith(1);
    });
  });

  it("handles pagination correctly", async () => {
    (UsersService.fetchUsers as jest.Mock).mockResolvedValue({
      data: [{ id: 1, name: "John", email: "john@example.com", status: "active" }],
      meta: { page: 1, limit: 10, total: 20, totalPages: 2 },
    });

    render(<UsersPage />);

    await waitFor(() => {
      expect(screen.getByText("John")).toBeInTheDocument();
    });

    const nextPageButton = screen.getByLabelText("next-page");
    fireEvent.click(nextPageButton);

    await waitFor(() => {
      expect(UsersService.fetchUsers).toHaveBeenCalledWith(2, 10, "");
    });

    const prevPageButton = screen.getByLabelText("prev-page");
    fireEvent.click(prevPageButton);

    await waitFor(() => {
      expect(UsersService.fetchUsers).toHaveBeenCalledWith(1, 10, "");
    });
  });

});
