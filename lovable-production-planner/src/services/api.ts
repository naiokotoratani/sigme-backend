const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

// 1. Definição das Interfaces (Contratos do TypeScript)
export interface ComponentItem {
  id?: string;
  nome: string;
  tipo: string;
  quantidadeEstoque: number;
  especificacaoTecnica: string;
}

export interface BOMItem {
  componenteId: string;
  quantidadeNecessaria: number;
}

export interface ProductionOrder {
  id?: string;
  produtoFinal: string;
  quantidadeSolicitada: number;
  dataEntrega: string;
  status: string;
  componentes: BOMItem[];
}

// Auxiliar para ler e tratar respostas e erros em português do NestJS
async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Erro interno no servidor SIGME.');
  }
  return response.json();
}

// 2. Isolamento das chamadas HTTP (Fetch)
export const ComponentService = {
  getAll: async (): Promise<ComponentItem[]> => {
    const res = await fetch(`${API_URL}/components`);
    return handleResponse(res);
  },
  create: async (data: ComponentItem): Promise<ComponentItem> => {
    const res = await fetch(`${API_URL}/components`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  update: async (id: string, data: Partial<ComponentItem>): Promise<ComponentItem> => {
    const res = await fetch(`${API_URL}/components/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  delete: async (id: string): Promise<void> => {
    const res = await fetch(`${API_URL}/components/${id}`, { method: 'DELETE' });
    return handleResponse(res);
  }
};

export const ProductionOrderService = {
  getAll: async (): Promise<ProductionOrder[]> => {
    const res = await fetch(`${API_URL}/production-orders`);
    return handleResponse(res);
  },
  create: async (data: ProductionOrder): Promise<ProductionOrder> => {
    const res = await fetch(`${API_URL}/production-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  calculateViability: async (orderData: ProductionOrder) => {
    const res = await fetch(`${API_URL}/production-orders/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    return handleResponse(res);
  }
};