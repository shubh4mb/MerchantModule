import axiosInstance from '../utils/axiosInstance';

export interface BrandPayload {
  name: string;
  description: string;
  logo?: File | null;
  createdByType: 'Merchant' | 'Admin';
  createdById: string;
}

export interface AddBaseProductResponse {
  message: string;
  product?: any; // Replace `any` once you define your product type
}

export const addBaseProduct = async (
  productData: any
): Promise<AddBaseProductResponse> => {
  try {
    const response = await axiosInstance.post<AddBaseProductResponse>(
      'merchant/addBaseProduct',
      productData
    );
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.errors?.length) {
      throw new Error(error.response.data.errors[0].message);
    } else if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    } else {
      throw new Error('Network or unknown error occurred.');
    }
  }
};

export const deleteProduct = async (productId: string): Promise<any> => {
  try {
    const response = await axiosInstance.delete(
      `merchant/deleteProduct/${productId}`
    );
    return response.data;
  } catch (error: any) {
    console.error("Error deleting product:", error.response?.data || error.message);
    throw error;
  }
};

export const getCategories = async (): Promise<any> => {
  try {
    const response = await axiosInstance.get('/merchant/getCategories');
    return response.data;
  } catch (error: any) {
    throw error.response ? error.response.data : new Error('Network Error');
  }
};

export const getAttributes = async (categoryId?: string): Promise<any> => {
  try {
    const url = categoryId ? `/merchant/attributes?categoryId=${categoryId}` : '/merchant/attributes';
    const response = await axiosInstance.get(url);
    console.log(response);
    
    return response.data;
  } catch (error: any) {
    throw error.response ? error.response.data : new Error('Network Error');
  }
};

export const getCollections = async (): Promise<any> => {
  try {
    const response = await axiosInstance.get('/merchant/collections');
    return response.data;
  } catch (error: any) {
    throw error.response ? error.response.data : new Error('Network Error');
  }
};

export interface AddBrandResponse {
  brand: {
    _id: string;
    name: string;
    description: string;
    logo: {
      public_id: string;
      url: string;
    } | null;
    createdByType: 'Merchant' | 'Admin';
    createdById: string;
    isActive: boolean;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

export const addBrand = async (
  brand: BrandPayload
): Promise<AddBrandResponse> => {
  try {
    const formData = new FormData();
    formData.append('name', brand.name);
    formData.append('description', brand.description);
    formData.append('createdByType', brand.createdByType);
    formData.append('createdById', brand.createdById);
    if (brand.logo) formData.append('logo', brand.logo);

    const response = await axiosInstance.post<AddBrandResponse>(
      '/merchant/brand/add',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  } catch (error) {
    console.error('Error adding brand:', error);
    throw error;
  }
};

export const getBrands = async (merchantId: string): Promise<any> => {
  try {
    const response = await axiosInstance.get(
      `/merchant/brand/get?merchantId=${merchantId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error getting brands:", error);
    throw error;
  }
};

export const deleteBrand = async (merchantId: string, brandId: string): Promise<any> => {
  try {
    const response = await axiosInstance.delete(`/merchant/brand/deleteBrand`, {
      params: { merchantId, brandId }
    });
    return response.data;
  } catch (error) {
    console.error("Error deleting brand:", error);
    throw error;
  }
};



export const deleteVariant = async (productId: string, variantId: string): Promise<any> => {
  const response = await axiosInstance.delete(
    `merchant/deleteVariant/${productId}/${variantId}`
  );
  return response.data;
};


// create my updatestock size api 

export const updateStock = async (
  productId: string,
  variantId: string,
  data: any
): Promise<any> => {
  try {
    const response = await axiosInstance.patch(
      `merchant/updateMultipleVariantSizes/${productId}/${variantId}`,
      data,
      { headers: { "Content-Type": "application/json" } }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Update failed");
  }
};

export const updateSingleSizeStock = async (
  productId: string,
  variantId: string,
  sizeId: string,
  stock: number
): Promise<any> => {
  try {
    const res = await axiosInstance.patch(
      `/merchant/updateVariantSizeStock/${productId}/${variantId}/${encodeURIComponent(sizeId)}`,
      { stock }
    );
    return res.data;
  } catch {
    try {
      const res = await axiosInstance.patch(
        `/merchant/updateMultipleVariantSizes/${productId}/${variantId}`,
        { sizes: [{ size: sizeId, stock }] }
      );
      return res.data;
    } catch {
      const response = await axiosInstance.put(
        `merchant/updateStock/${productId}/${variantId}/${encodeURIComponent(sizeId)}`,
        { stock }
      );
      return response.data;
    }
  }
};

export const updateBatchSizesStock = async (
  updates: Array<{ productId?: string; sizeId: string; stock: number }>
): Promise<any> => {
  try {
    const response = await axiosInstance.put(
      "merchant/updateStockBatch",
      { updates }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Batch stock update failed");
  }
};

// delete size
export const deleteSize = async (productId: string, variantId: string, sizeId: string): Promise<any> => {
  const response = await axiosInstance.delete(
    `merchant/deleteSize/${productId}/${variantId}/${sizeId}`
  );
  return response.data;
};

export const editProduct = async (productId: string, data: Record<string, any>): Promise<any> => {
  try {
    console.log("Sending JSON:", data);

    const response = await axiosInstance.patch(
      `merchant/editProduct/${productId}`,
      data, // ← send plain JSON
      { headers: { "Content-Type": "application/json" } }
    );

    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Update failed");
  }
};

export const addVariant = async (productId: string, formData: FormData) => {
  const response = await axiosInstance.post(
    `merchant/addVariant/${productId}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const updateVariant = async (
  productId: string,
  variantId: string,
  formData: FormData
) => {
  const response = await axiosInstance.patch(
    `merchant/updateVariant/${productId}/${variantId}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const updatePrice = async (
  productId: string,
  variantId: string,
  priceData: { mrp: number; price: number; discount?: number }
): Promise<any> => {
  const response = await axiosInstance.put(
    `merchant/updatePrice/${productId}/${variantId}`,
    priceData
  );
  return response.data;
};



export const deleteVariantSizes = async (
  productId: string,
  variantId: string,
  sizeId: string
): Promise<any> => {
  const response = await axiosInstance.delete(
    `/merchant/deleteSizes/${productId}/${variantId}/${sizeId}`
  );
  return response.data;
};

export const getBaseProductById = async (productId: string): Promise<any> => {
  const response = await axiosInstance.get(
    `merchant/getBaseProductById/${productId}`
  );
  return response.data;
};

export const fetchProductsByMerchantId = async (
  merchantId: string
): Promise<any[]> => {
  try {
    const response = await axiosInstance.get(
      `merchant/fetchProductsByMerchantId/${merchantId}`
    );
    console.log(response.data, '334');
    return response.data;
  } catch {
    return [];
  }
};

export const uploadImage = async (
  file: File,
  productId: string,
  variantIndex: number
): Promise<any> => {
  const formData = new FormData();
  formData.append("images", file);
  formData.append("productId", productId);
  formData.append("variantIndex", variantIndex.toString());

  const response = await axiosInstance.post(
    "/merchant/upload/image",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const deleteImage = async (imageId: string): Promise<any> => {
  const { data } = await axiosInstance.delete(
    `merchant/deleteImage/${imageId}`
  );
  return data;
};

export const saveProductDetails = async (
  productId: string,
  productData: any
): Promise<any> => {
  const response = await axiosInstance.put(
    `merchant/products/${productId}/details`,
    productData
  );
  return response.data;
};

export const uploadBulkProducts = async (
  products: any[]
): Promise<any> => {
  try {
    const response = await axiosInstance.post(
      'merchant/bulk-upload',
      { products },
      { headers: { "Content-Type": "application/json" } }
    );
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    } else {
      throw new Error('Network or unknown error occurred.');
    }
  }
};

export const createProductFull = async (formData: FormData): Promise<any> => {
  const response = await axiosInstance.post(
    `merchant/createProductFull`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const searchBaseProducts = async (query: string): Promise<any> => {
  const response = await axiosInstance.get(
    `merchant/searchBaseProducts`,
    { params: { query } }
  );
  return response.data;
};

export const fetchMyConsignedWarehouseStock = async (): Promise<any> => {
  const response = await axiosInstance.get('/merchant/my-consigned-stock');
  return response.data;
};

export const applyForWarehouseService = async (): Promise<any> => {
  const response = await axiosInstance.post('/merchant/apply-warehouse');
  return response.data;
};

export const updateMatchingProducts = async (productId: string, matchingProducts: string[]): Promise<any> => {
  const response = await axiosInstance.put(`/merchant/updateMatchingProducts/${productId}`, { matchingProducts });
  return response.data;
};

export const getAllBrands = async (): Promise<any> => {
  try {
    const response = await axiosInstance.get('/merchant/brand/getAllBrands');
    return response.data;
  } catch (error: any) {
    console.error("Error fetching brands:", error);
    return { brands: [] };
  }
};

export interface AiProductMetadata {
  name: string;
  styleName: string;
  description: string;
  gender: string[];
  category: string;
  categoryId: string;
  subCategory: string;
  subCategoryId: string;
  tags: string[];
  color: {
    name: string;
    hex: string;
  };
  isTriable: boolean;
  attributes: any[];
}

export const analyzeProductWithAi = async (fileOrFormData: File | FormData | Blob): Promise<AiProductMetadata> => {
  let formData: FormData;
  if (fileOrFormData instanceof FormData) {
    formData = fileOrFormData;
  } else {
    formData = new FormData();
    formData.append('image', fileOrFormData);
  }

  const response = await axiosInstance.post(
    'merchant/products/ai-analyze',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data?.data ?? response.data;
};

export interface TrendingProductItem {
  styleGroupId: string;
  name: string;
  price: number;
  mrp: number;
  stock: number;
  image?: string;
  productCode?: string;
  isActive: boolean;
  isVerified: boolean;
  isMerchantTrending: boolean;
  merchantTrendingAt?: string | null;
  isAdminTrending: boolean;
  isTrendingBlocked: boolean;
}

export const getMerchantTrendingProducts = async (): Promise<{
  quota: number;
  usedSlots: number;
  products: TrendingProductItem[];
}> => {
  const response = await axiosInstance.get("/merchant/trending");
  return response.data;
};

export const toggleMerchantTrendingProduct = async (
  styleGroupId: string,
  isTrending: boolean
): Promise<any> => {
  const response = await axiosInstance.put(`/merchant/trending/${encodeURIComponent(styleGroupId)}`, {
    isTrending,
  });
  return response.data;
};

