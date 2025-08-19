import Toolbar from 'host/Toolbar';
import ConfirmModal from 'host/ConfirmModal';
import { useNavigate, useLocation } from "react-router-dom";
import type { ListUserDto, ListUserResult } from '../models/listUser';
import { PencilIcon, TrashIcon, ChevronRightIcon, ChevronLeftIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useEffect, useState } from 'react';
import { fetchUsers, deleteUser } from '../services/UsersService';
import { toast } from "react-toastify";

const UsersPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [toDelete, setToDelete] = useState<ListUserDto|null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [usersResult, setUsersResult] = useState<ListUserResult>({
    data: [],
    meta: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    }
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]); 

  useEffect(() => {
    search(1, debouncedSearch);
  }, [debouncedSearch, location.key]);

  const search =  async (page: number, query: string) => {
    try {
      const result = await fetchUsers(page, 10, query);
      setUsersResult(result);
    } catch(e) {
      toast.error("Erro ao buscar lista de usuários.");
    }
  }

  const handleCreate = () => {
    navigate(`${location.pathname}/add`);
  };

  const handleEdit = (user: ListUserDto) => {
    navigate(`${location.pathname}/${user.id}`);
  }
  
  const handleDelete = async () => {
    try {
      await deleteUser(toDelete!.id);
      setToDelete(null);
      toast.success("Usuário removido.");
      search(usersResult.meta.page, debouncedSearch);
    } catch(e) {
      toast.error("Erro ao remover usuário.");
    }
  }

  const handlePrev = () => {
    if (!usersResult) return;
    const prevPage = Math.max(usersResult.meta.page - 1, 1);
    setUsersResult({ ...usersResult, meta: { ...usersResult.meta, page: prevPage } });
    search(prevPage, debouncedSearch);
  };

  const handleNext = () => {
    if (!usersResult) return;
    const nextPage = Math.min(usersResult.meta.page + 1, usersResult.meta.totalPages);
    setUsersResult({ ...usersResult, meta: { ...usersResult.meta, page: nextPage } });
    search(nextPage, debouncedSearch);
  };

  if (!usersResult) return null;

  return (
    <div className="relative bg-base-200">
      <Toolbar title="Usuários" />

      <main className="pt-16">

      <div className="px-4 mt-4 flex gap-2">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar usuários..."
          className="flex-1 p-2 border rounded bg-base-100 text-base-content"
        />

        <button
          onClick={handleCreate}
          className="w-[170px] flex justify-between items-center p-2 rounded border border-primary bg-primary text-white hover:bg-primary/90"
        >
          Novo Usuário
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-base-200 rounded shadow text-base-content mt-6">
              <thead className="bg-base-300">
                <tr>
                  <th className="px-4 py-2 text-center">Nome</th>
                  <th className="px-4 py-2 text-center">Email</th>
                  <th className="px-4 py-2 text-center">Status</th>
                  <th className="px-4 py-2 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {usersResult.data.length > 0 
                  ? (
                    usersResult.data.map(user => (
                      <tr key={user.id} className="border-b hover:bg-base-100">
                        <td className="px-4 py-2 align-middle">{user.name}</td>
                        <td className="px-4 py-2 align-middle">{user.email}</td>
                        <td className="px-4 py-2 align-middle">{user.status === 'active' ? 'Ativo' : 'Inativo'}</td>
                        <td className="px-4 py-2 align-middle flex justify-end gap-2">
                          <a
                            onClick={() => handleEdit(user)}
                            aria-label={`edit-${user.id}`}
                            className="p-1 rounded hover:bg-base-300"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </a>
                          <a
                            onClick={() => setToDelete(user)}
                            aria-label={`delete-${user.id}`}
                            className="p-1 rounded hover:bg-red-300"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-4 text-base-content">
                        Nenhum usuário encontrado
                      </td>
                    </tr>
                  )}
              </tbody>
            </table>

            <div className="flex justify-between items-center mt-4">
              <a
                aria-label="prev-page"
                onClick={usersResult?.meta?.page <= 1 ? () => {} : handlePrev}
                className="p-2 rounded bg-base-300 hover:bg-base-400 disabled:opacity-50"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </a>
              <span>Página {usersResult?.meta?.page} de {usersResult?.meta?.totalPages}</span>
              <a
                aria-label="next-page"
                onClick={usersResult?.meta?.page === usersResult?.meta?.totalPages ? () => {} : handleNext}
                className="p-2 rounded bg-base-300 hover:bg-base-400 disabled:opacity-50"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </a>
          </div>
        </div>
      </main>

      <ConfirmModal
        open={toDelete !== null}
        message="Deseja realmente remover este item?"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />

    </div>
  );
}

export default UsersPage;