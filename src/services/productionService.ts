import {
  ProductionBatch,
  ProductionRecipe,
  RawMaterial,
  ProductionStage,
  FlavorAllocation,
} from '../types';
import { apiRequest } from './apiClient';

export interface IngredientAvailability {
  materialId: string;
  materialName: string;
  requiredQty: number;
  availableQty: number;
  remainingQty: number;
  unit: string;
  isAvailable: boolean;
}

export const productionService = {
  generateBatchCode(): string {
    const today = new Date().toISOString().slice(2, 10).replace(/-/g, '');
    const rand = Math.floor(10 + Math.random() * 90);
    return `B-${today}-${rand}`;
  },

  async getBatches(): Promise<ProductionBatch[]> {
    const data = await apiRequest<ProductionBatch[]>('/production');
    return Array.isArray(data) ? data : [];
  },

  async getBatchById(id: string): Promise<ProductionBatch | null> {
    try {
      const data = await apiRequest<ProductionBatch>(`/production/${id}`);
      return data || null;
    } catch (err: any) {
      if (err?.status === 404) return null;
      throw err;
    }
  },

  calculateIngredientConsumption(
    recipe: ProductionRecipe,
    plannedQuantity: number,
    rawMaterials: RawMaterial[] = []
  ): IngredientAvailability[] {
    const ratio = plannedQuantity / (recipe.standardBatchQuantity || 1);

    return recipe.ingredients.map((ing) => {
      const requiredQty = Number((ing.quantity * ratio).toFixed(2));
      const mat = rawMaterials.find((m) => m.id === ing.materialId);
      const availableQty = mat ? Number(mat.currentStock) : 0;
      const remainingQty = Number((availableQty - requiredQty).toFixed(2));
      const isAvailable = availableQty >= requiredQty;

      return {
        materialId: ing.materialId,
        materialName: ing.materialName,
        requiredQty,
        availableQty,
        remainingQty,
        unit: ing.unit,
        isAvailable,
      };
    });
  },

  async createBatch(batchData: {
    recipeId: string;
    recipeName: string;
    baseProduct: string;
    productionDate?: string;
    plannedQuantity: number;
    actualMixQuantity?: number;
    batchCode?: string;
    unit: string;
    operatorName: string;
    ingredientsConsumed: {
      materialId: string;
      materialName: string;
      plannedQty: number;
      actualQty: number;
      unit: string;
    }[];
    agingDurationHours?: number;
    notes?: string;
  }): Promise<ProductionBatch> {
    return apiRequest<ProductionBatch>('/production', {
      method: 'POST',
      data: batchData,
    });
  },

  async createProductionBatch(data: {
    recipe: ProductionRecipe;
    productionDate?: string;
    plannedQuantity: number;
    actualMixQuantity: number;
    batchCode?: string;
    operatorName: string;
    notes?: string;
    overrideStockCheck?: boolean;
  }): Promise<ProductionBatch> {
    const ratio = data.plannedQuantity / (data.recipe.standardBatchQuantity || 1);
    const ingredientsConsumed = data.recipe.ingredients.map((ing) => ({
      materialId: ing.materialId,
      materialName: ing.materialName,
      plannedQty: Number((ing.quantity * ratio).toFixed(2)),
      actualQty: Number((ing.quantity * ratio).toFixed(2)),
      unit: ing.unit,
    }));

    return this.createBatch({
      recipeId: data.recipe.id,
      recipeName: data.recipe.name,
      baseProduct: data.recipe.baseProduct,
      productionDate: data.productionDate,
      plannedQuantity: data.plannedQuantity,
      actualMixQuantity: data.actualMixQuantity,
      batchCode: data.batchCode,
      unit: data.recipe.unit,
      operatorName: data.operatorName,
      ingredientsConsumed,
      notes: data.notes,
    });
  },

  async updateBatchStage(
    batchId: string,
    stage: ProductionStage,
    additionalData?: Partial<ProductionBatch>
  ): Promise<ProductionBatch> {
    return apiRequest<ProductionBatch>(`/production/${batchId}?action=update-stage`, {
      method: 'POST',
      data: { stage, ...additionalData },
    });
  },

  async allocateFlavors(
    batchId: string,
    allocations: {
      flavorName: string;
      allocatedBaseQty: number;
      essenceQuantity: number;
      toppingDetails?: string;
      packagingUnit: string;
      finishedQuantity: number;
      notes?: string;
    }[]
  ): Promise<ProductionBatch> {
    return apiRequest<ProductionBatch>(`/production/${batchId}?action=allocate-flavors`, {
      method: 'POST',
      data: { allocations },
    });
  },

  async updateFlavorAllocation(
    batchId: string,
    allocationId: string,
    allocation: Partial<FlavorAllocation>
  ): Promise<ProductionBatch> {
    return apiRequest<ProductionBatch>(`/production/${batchId}?action=update-allocation`, {
      method: 'PUT',
      data: { id: allocationId, ...allocation },
    });
  },

  async completeBatch(batchId: string): Promise<ProductionBatch> {
    return this.updateBatchStage(batchId, 'COMPLETED');
  },

  async deleteBatch(batchId: string): Promise<void> {
    await apiRequest(`/production/${batchId}`, { method: 'DELETE' });
  },
};
