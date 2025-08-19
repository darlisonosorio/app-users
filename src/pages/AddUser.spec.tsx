import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AddUserPage from "./AddUser";

jest.mock("host/Toolbar", () => () => <div data-testid="toolbar" />);
jest.mock("../services/UsersService", () => ({
  createUser: jest.fn(),
  getUser: jest.fn(),
  updateUser: jest.fn(),
}));
jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

import * as UsersService from "../services/UsersService";
import { toast } from "react-toastify";

const mockNavigate = jest.fn();
const mockUseLocation = jest.fn(() => ({ pathname: "/users/add" }));
const mockUseParams = jest.fn(() => ({}));

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => mockUseLocation(),
  useParams: () => mockUseParams(),
}));

describe("AddUserPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the form and toolbar", () => {
    render(<AddUserPage />);
    expect(screen.getByTestId("toolbar")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nome/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
  });

  it("submits form to create a user", async () => {
    (UsersService.createUser as jest.Mock).mockResolvedValueOnce(1);

    render(<AddUserPage />);

    fireEvent.change(screen.getByLabelText(/Nome/i), { target: { value: "Test User" } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText(/Rua/i), { target: { value: "Rua Teste" } });
    fireEvent.change(screen.getByLabelText(/Cidade/i), { target: { value: "Cidade" } });
    fireEvent.change(screen.getByLabelText(/Estado/i), { target: { value: "Estado" } });
    fireEvent.change(screen.getByLabelText(/CEP/i), { target: { value: "12345-678" } });
    fireEvent.change(screen.getByLabelText(/Status/i), { target: { value: "active" } });

    fireEvent.click(screen.getByText(/Salvar/i));

    await waitFor(() => {
      expect(UsersService.createUser).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith("Usuário criado com sucesso!");
      expect(mockNavigate).toHaveBeenCalled();
    });
  });

  it("loads user data when editing", async () => {
    mockUseParams.mockReturnValueOnce({ id: "1" });
    (UsersService.getUser as jest.Mock).mockResolvedValue({
      name: "John",
      email: "john@example.com",
      street: "Rua Teste",
      city: "Cidade",
      state: "Estado",
      zip_code: "12345-678",
      status: "active",
    });

    render(<AddUserPage />);

    await waitFor(() => {
      expect(UsersService.getUser).toHaveBeenCalledWith(1);
      expect(screen.getByDisplayValue("John")).toBeInTheDocument();
      expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    });
  });

  it("shows error toast and navigates back if getUser fails", async () => {
    mockUseParams.mockReturnValueOnce({ id: "2" });
    (UsersService.getUser as jest.Mock).mockRejectedValue(new Error("Failed"));

    render(<AddUserPage />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Erro ao carregar usuário.");
      expect(mockNavigate).toHaveBeenCalled();
    });
  });

});
