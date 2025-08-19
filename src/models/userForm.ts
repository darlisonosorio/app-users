export interface UserForm {

  name: string;
  
  email: string;

  street: string;
  
  street_number?: string;

  neighborhood?: string;
  
  complement?: string;
  
  city: string;

  state: string;

  zip_code: string;

  status: 'active'|'inactive';
  
  is_deleted?: boolean;

  created_at?: Date;
}