export type Section = 'Hospital' | 'Pharmacy';

export interface Item {
  id: number;
  name: string;
  category: Section;
  price: number;
  stock: number;
  unit: string;
  min_stock: number;
  discount_pct: number;
}

export interface Sale {
  id: number;
  total: number;
  discount: number;
  section: Section;
  timestamp: string;
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  date: string;
  section: Section;
}

export interface DashboardStats {
  totalSales: number;
  totalExpenses: number;
  lowStockCount: number;
}

export interface ReorderSuggestion {
  id: number;
  name: string;
  stock: number;
  min_stock: number;
  unit: string;
  monthly_sales: number;
  suggestedQuantity: number;
  priority: 'Urgent' | 'High' | 'Medium';
}

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'staff';
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  experience: string;
  image_url: string;
  status: 'active' | 'inactive';
}

export interface Appointment {
  id: number;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  doctor_id: number;
  doctor_name?: string;
  appointment_date: string;
  status: 'pending' | 'approved' | 'rejected';
  message: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  icon: string;
}

export interface Demand {
  id: number;
  item_name: string;
  quantity: number;
  status: 'pending' | 'fulfilled';
  requested_by: string;
  date: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}
