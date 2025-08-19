import Toolbar from 'host/Toolbar';
import { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { type UserForm } from "../models/userForm";
import { toast } from "react-toastify";
import { createUser, getUser, updateUser } from "../services/UsersService";

const AddUserPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const location = useLocation();
  const navigate = useNavigate();

  const backPage = useMemo(() => {
    return location.pathname.substring(0, location.pathname.lastIndexOf('/'));
  }, [location.pathname]);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<UserForm>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      loadUser();
    }
  }, [isEdit, id, reset]);

  const loadUser = async () => {
    try {
      const user = await getUser(Number(id));
      reset(user);
      setLoading(false);
    } catch(e) {
      toast.error("Erro ao carregar usuário.");
      navigate(backPage);
    }
  }

  const onSubmit = async (data: UserForm) => {
    try {
      if (isEdit && id) {
        await updateUser(Number(id), data);
        toast.success("Usuário atualizado com sucesso!");
      } else {
        await createUser(data);
        toast.success("Usuário criado com sucesso!");
      }
      navigate(backPage);
    } catch (e) {
      toast.error(isEdit ? "Erro ao atualizar usuário." : "Erro ao criar usuário.");
    }
  };

  return (
    <div className="relative bg-base-200 min-h-screen">
      <Toolbar title={isEdit ? 'Editar Usuário' : 'Novo Usuário'} backPage={backPage} />

      <main className="pt-16 mx-auto p-4">
        {loading ? (
          <p className="text-center">Carregando...</p>
        ) : (
        <form 
          onSubmit={handleSubmit(onSubmit)} 
          className="mt-13 space-y-4 bg-base-100 p-6 rounded shadow text-left"
        >
          <div>
            <label htmlFor="name" className="block mb-1 font-medium text-left">Nome</label>
            <input
              id="name"
              type="text"
              className="input input-bordered w-full text-left"
              {...register("name", { required: "Nome é obrigatório", maxLength: 100 })}
            />
            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block mb-1 font-medium text-left">Email</label>
            <input
              id="email"
              type="email"
              className="input input-bordered w-full text-left"
              {...register("email", { required: "Email é obrigatório", maxLength: 100 })}
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="street" className="block mb-1 font-medium text-left">Rua</label>
            <input
              id="street"
              type="text"
              className="input input-bordered w-full text-left"
              {...register("street", { required: "Rua é obrigatória", maxLength: 100 })}
            />
            {errors.street && <p className="text-red-500 text-sm">{errors.street.message}</p>}
          </div>

          <div className="flex gap-2">
              
            <div className="flex-1">
              <label htmlFor="street_number" className="block mb-1 font-medium text-left">Número</label>
              <input
                id="street_number"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("street_number", { maxLength: 25 })}
              />
            </div>
            
            <div className="flex-2">
              <label htmlFor="neighborhood" className="block mb-1 font-medium text-left">Bairro</label>
              <input
                id="neighborhood"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("neighborhood", { maxLength: 100 })}
              />
            </div>
            <div className="flex-2">
              <label htmlFor="neighborhood" className="block mb-1 font-medium text-left">Complemento</label>
              <input
                id="neighborhood"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("complement", { maxLength: 100 })}
              />
            </div>
          </div>


          <div className="flex gap-2">
            <div className="flex-2">
              <label htmlFor="city" className="block mb-1 font-medium text-left">Cidade</label>
              <input
                id="city"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("city", { required: "Cidade é obrigatória", maxLength: 100 })}
              />
            </div>
            <div className="flex-2">
              <label htmlFor="state" className="block mb-1 font-medium text-left">Estado</label>
              <input
                id="state"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("state", { required: "Estado é obrigatório", maxLength: 100 })}
              />
            </div>
            <div className="flex-1">
              <label htmlFor="zip_code" className="block mb-1 font-medium text-left">CEP</label>
              <input
                id="zip_code"
                type="text"
                className="input input-bordered w-full text-left"
                {...register("zip_code", { required: "CEP é obrigatório", maxLength: 20 })}
              />
            </div>
          </div>


          <div>
            <label htmlFor="status" className="block mb-1 font-medium text-left">Status</label>
            <select
              id="status"
              className="select select-bordered w-full text-left"
              {...register("status", { required: "Status é obrigatório" })}
            >
              <option value='active'>Ativo</option>
              <option value='inactive'>Inativo</option>
            </select>
            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate(backPage)}
              className="w-[170px] btn btn-outline"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-[170px] btn btn-primary"
            >
              Salvar
            </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default AddUserPage;
