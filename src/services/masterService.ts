import {
  RawMaterial,
  FinishedProduct,
  FlavorIngredient,
  UnitOfMeasurement,
  ProductionRecipe,
  ItemCategory,
  PaymentTermOption,
} from '../types';
import { apiRequest } from './apiClient';

export interface StockLocationRecord {
  id: string;
  code: string;
  name: string;
  type: 'COLD_ROOM' | 'DRY_WAREHOUSE' | 'AGING_TANK' | 'TRANSIT' | string;
  temperature: string;
  capacity: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export const masterService = {
  // Raw Materials
  async getRawMaterials(): Promise<RawMaterial[]> {
    const data = await apiRequest<RawMaterial[]>('/raw-materials');
    return Array.isArray(data) ? data : [];
  },

  async saveRawMaterial(material: Partial<RawMaterial> & { name: string; code: string }): Promise<RawMaterial> {
    if (material.id) {
      return apiRequest<RawMaterial>(`/raw-materials/${material.id}`, {
        method: 'PUT',
        data: material,
      });
    }
    return apiRequest<RawMaterial>('/raw-materials', {
      method: 'POST',
      data: material,
    });
  },

  async deleteRawMaterial(id: string): Promise<void> {
    await apiRequest(`/raw-materials/${id}`, { method: 'DELETE' });
  },

  // Finished Products
  async getFinishedProducts(): Promise<FinishedProduct[]> {
    const data = await apiRequest<FinishedProduct[]>('/finished-products');
    return Array.isArray(data) ? data : [];
  },

  async saveFinishedProduct(product: Partial<FinishedProduct> & { name: string; code: string }): Promise<FinishedProduct> {
    if (product.id) {
      return apiRequest<FinishedProduct>(`/finished-products/${product.id}`, {
        method: 'PUT',
        data: product,
      });
    }
    return apiRequest<FinishedProduct>('/finished-products', {
      method: 'POST',
      data: product,
    });
  },

  async deleteFinishedProduct(id: string): Promise<void> {
    await apiRequest(`/finished-products/${id}`, { method: 'DELETE' });
  },

  // Flavor Ingredients
  async getFlavors(): Promise<FlavorIngredient[]> {
    return this.getFlavorIngredients();
  },

  async getFlavorIngredients(): Promise<FlavorIngredient[]> {
    const data = await apiRequest<FlavorIngredient[]>('/flavors');
    return Array.isArray(data) ? data : [];
  },

  async saveFlavor(flavor: Partial<FlavorIngredient> & { name: string }): Promise<FlavorIngredient> {
    return this.saveFlavorIngredient(flavor);
  },

  async saveFlavorIngredient(flavor: Partial<FlavorIngredient> & { name: string }): Promise<FlavorIngredient> {
    if (flavor.id) {
      return apiRequest<FlavorIngredient>(`/flavors/${flavor.id}`, {
        method: 'PUT',
        data: flavor,
      });
    }
    return apiRequest<FlavorIngredient>('/flavors', {
      method: 'POST',
      data: flavor,
    });
  },

  async deleteFlavor(id: string): Promise<void> {
    await apiRequest(`/flavors/${id}`, { method: 'DELETE' });
  },

  // Units of Measurement
  async getUOMs(): Promise<UnitOfMeasurement[]> {
    return this.getUnitsOfMeasurement();
  },

  async getUnitsOfMeasurement(): Promise<UnitOfMeasurement[]> {
    const data = await apiRequest<UnitOfMeasurement[]>('/uom');
    return Array.isArray(data) ? data : [];
  },

  async saveUOM(uom: Partial<UnitOfMeasurement> & { code: string; name: string }): Promise<UnitOfMeasurement> {
    return this.saveUnitOfMeasurement(uom);
  },

  async saveUnitOfMeasurement(uom: Partial<UnitOfMeasurement> & { code: string; name: string }): Promise<UnitOfMeasurement> {
    if (uom.id) {
      return apiRequest<UnitOfMeasurement>(`/uom/${uom.id}`, { method: 'PUT', data: uom });
    }
    return apiRequest<UnitOfMeasurement>('/uom', { method: 'POST', data: uom });
  },

  async deleteUOM(id: string): Promise<void> {
    await apiRequest(`/uom/${id}`, { method: 'DELETE' });
  },

  // Stock Locations
  async getLocations(): Promise<StockLocationRecord[]> {
    const data = await apiRequest<StockLocationRecord[]>('/locations');
    return Array.isArray(data) ? data : [];
  },

  async saveLocation(loc: Partial<StockLocationRecord> & { code: string; name: string }): Promise<StockLocationRecord> {
    if (loc.id) {
      return apiRequest<StockLocationRecord>(`/locations/${loc.id}`, { method: 'PUT', data: loc });
    }
    return apiRequest<StockLocationRecord>('/locations', { method: 'POST', data: loc });
  },

  async deleteLocation(id: string): Promise<void> {
    await apiRequest(`/locations/${id}`, { method: 'DELETE' });
  },

  // Production Recipes
  async getRecipes(): Promise<ProductionRecipe[]> {
    return this.getProductionRecipes();
  },

  async getProductionRecipes(): Promise<ProductionRecipe[]> {
    const data = await apiRequest<ProductionRecipe[]>('/recipes');
    return Array.isArray(data) ? data : [];
  },

  async saveRecipe(recipe: Partial<ProductionRecipe> & { name: string; code: string }): Promise<ProductionRecipe> {
    return this.saveProductionRecipe(recipe);
  },

  async saveProductionRecipe(recipe: Partial<ProductionRecipe> & { name: string; code: string }): Promise<ProductionRecipe> {
    if (recipe.id) {
      return apiRequest<ProductionRecipe>(`/recipes/${recipe.id}`, { method: 'PUT', data: recipe });
    }
    return apiRequest<ProductionRecipe>('/recipes', { method: 'POST', data: recipe });
  },

  async deleteRecipe(id: string): Promise<void> {
    return this.deleteProductionRecipe(id);
  },

  async deleteProductionRecipe(id: string): Promise<void> {
    await apiRequest(`/recipes/${id}`, { method: 'DELETE' });
  },

  // Item Categories (Raw Material & Finished Goods)
  async getCategories(type?: 'RAW_MATERIAL' | 'FINISHED_PRODUCT'): Promise<ItemCategory[]> {
    const endpoint = type ? `/categories?type=${type}` : '/categories';
    const data = await apiRequest<ItemCategory[]>(endpoint);
    if (!Array.isArray(data)) return [];
    return type ? data.filter((c) => c.type === type) : data;
  },

  async saveCategory(category: Partial<ItemCategory> & { name: string; type: 'RAW_MATERIAL' | 'FINISHED_PRODUCT' }): Promise<ItemCategory> {
    if (category.id) {
      return apiRequest<ItemCategory>(`/categories/${category.id}`, {
        method: 'PUT',
        data: category,
      });
    }
    return apiRequest<ItemCategory>('/categories', {
      method: 'POST',
      data: category,
    });
  },

  async deleteCategory(id: string): Promise<void> {
    await apiRequest(`/categories/${id}`, { method: 'DELETE' });
  },

  // Payment Terms (Vendor & Customer terms)
  async getPaymentTerms(): Promise<PaymentTermOption[]> {
    const data = await apiRequest<PaymentTermOption[]>('/payment-terms');
    return Array.isArray(data) ? data : [];
  },

  async savePaymentTerm(term: Partial<PaymentTermOption> & { name: string }): Promise<PaymentTermOption> {
    if (term.id) {
      return apiRequest<PaymentTermOption>(`/payment-terms/${term.id}`, {
        method: 'PUT',
        data: term,
      });
    }
    return apiRequest<PaymentTermOption>('/payment-terms', {
      method: 'POST',
      data: term,
    });
  },
};
