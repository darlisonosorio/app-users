import { Route, Routes } from 'react-router-dom';

import Users from './pages/Users';
import AddUser from './pages/AddUser';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Users />} />
      <Route path="/add" element={<AddUser />} />
      <Route path="/:id" element={<AddUser />} />
    </Routes>
  );
}

export default AppRoutes;
