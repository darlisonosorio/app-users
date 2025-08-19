import BaseService from "host/BaseService";
import {
  fetchUsers,
  getUser,
  deleteUser,
  createUser,
  updateUser,
} from "./UsersService";

jest.mock("host/BaseService");

describe("UsersService", () => {
  const mockGet = jest.fn();
  const mockPost = jest.fn();
  const mockPut = jest.fn();
  const mockDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (BaseService as jest.Mock).mockImplementation(() => ({
      get: mockGet,
      post: mockPost,
      put: mockPut,
      delete: mockDelete,
    }));
  });

  describe("fetchUsers", () => {
    it("should call get with correct params and return data", async () => {
      const mockData = {
        data: ["user1", "user2"],
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      };
      mockGet.mockResolvedValue({ data: mockData });

      const result = await fetchUsers(1, 10, "john");

      expect(mockGet).toHaveBeenCalledWith("/", {
        params: { page: 1, limit: 10, search: "john" },
      });
      expect(result).toEqual(mockData);
    });
  });

  describe("getUser", () => {
    it("should call get with user id and return data", async () => {
      const mockUser = { id: 1, name: "John Doe" };
      mockGet.mockResolvedValue({ data: mockUser });

      const result = await getUser(1);

      expect(mockGet).toHaveBeenCalledWith("/1");
      expect(result).toEqual(mockUser);
    });
  });

  describe("deleteUser", () => {
    it("should call delete with user id", async () => {
      mockDelete.mockResolvedValue({});

      await deleteUser(2);

      expect(mockDelete).toHaveBeenCalledWith("/2");
    });
  });

  describe("createUser", () => {
    it("should call post with userForm and return id", async () => {
      const mockForm = { name: "Jane Doe" } as any;
      mockPost.mockResolvedValue({ status: 201, data: 99 });

      const result = await createUser(mockForm);

      expect(mockPost).toHaveBeenCalledWith("/", mockForm);
      expect(result).toBe(99);
    });

    it("should throw error if status is not 2xx/3xx", async () => {
      const mockForm = { name: "Invalid" } as any;
      mockPost.mockResolvedValue({
        status: 400,
        data: { message: "Invalid data" },
      });

      await expect(createUser(mockForm)).rejects.toThrow("Invalid data");
    });
  });

  describe("updateUser", () => {
    it("should call put with id and userForm and return data", async () => {
      const mockForm = { name: "Updated Name" } as any;
      mockPut.mockResolvedValue({ status: 200, data: {} });

      const result = await updateUser(5, mockForm);

      expect(mockPut).toHaveBeenCalledWith("/5", mockForm);
      expect(result).toEqual({});
    });

    it("should throw error if status is not 2xx/3xx", async () => {
      const mockForm = { name: "Invalid" } as any;
      mockPut.mockResolvedValue({
        status: 500,
        data: { message: "Server error" },
      });

      await expect(updateUser(5, mockForm)).rejects.toThrow("Server error");
    });
  });
});
