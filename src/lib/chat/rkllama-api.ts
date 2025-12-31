import { getConnectionData } from '@/lib/auth/secure-storage';

interface RKLLamaModel {
  id: string;
  name: string;
  description?: string;
}

interface RKLLamaMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface RKLLamaGenerateRequest {
  messages: string | RKLLamaMessage[];
  stream?: boolean;
}

interface RKLLamaGenerateResponse {
  id: string;
  object: string;
 created: number | null;
  choices: {
    role: 'assistant';
    content: string;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number | null;
    completion_tokens: number | null;
    total_tokens: number | null;
  };
}

interface RKLLamaCurrentModelResponse {
  model_name: string;
}

interface RKLLamaModelsResponse {
  models: string[];
}

export class RKLLamaAPI {
  private async getBaseUrl(): Promise<string> {
    const connectionData = await getConnectionData();
    if (!connectionData) {
      throw new Error('Connection data not found. Please connect to a box first.');
    }
    // Remove trailing slash if present to avoid double slashes
    return connectionData.url.replace(/\/$/, '');
  }

  private async getHeaders(): Promise<HeadersInit> {
    const connectionData = await getConnectionData();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${connectionData?.secretKey}`,
    };
  }

  async getModels(): Promise<RKLLamaModel[]> {
    try {
      const baseUrl = await this.getBaseUrl();
      const headers = await this.getHeaders();
      
      const response = await fetch(`${baseUrl}/models`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch models: ${response.status} ${response.statusText}. Details: ${errorText}`);
      }

      const data: RKLLamaModelsResponse = await response.json();
      
      // Convert the models list to our ChatModel format
      return data.models.map((model, index) => ({
        id: model,
        name: model.replace('.rkllm', ''),
        description: `RKLLama model ${index + 1}`,
      }));
    } catch (error) {
      console.error('Error fetching models:', error);
      // Re-throw with more context
      if (error instanceof Error) {
        throw new Error(`RKLLama API Error: ${error.message}`);
      } else {
        throw new Error('RKLLama API Error: Unknown error occurred');
      }
    }
 }

  async getCurrentModel(): Promise<string> {
    try {
      const baseUrl = await this.getBaseUrl();
      const headers = await this.getHeaders();
      
      const response = await fetch(`${baseUrl}/current_model`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get current model: ${response.status} ${response.statusText}. Details: ${errorText}`);
      }

      const data: RKLLamaCurrentModelResponse = await response.json();
      return data.model_name;
    } catch (error) {
      console.error('Error getting current model:', error);
      // Re-throw with more context
      if (error instanceof Error) {
        throw new Error(`RKLLama API Error: ${error.message}`);
      } else {
        throw new Error('RKLLama API Error: Unknown error occurred');
      }
    }
 }

  async generate(request: RKLLamaGenerateRequest): Promise<RKLLamaGenerateResponse> {
    try {
      const baseUrl = await this.getBaseUrl();
      const headers = await this.getHeaders();
      
      const response = await fetch(`${baseUrl}/generate`, {
        method: 'POST',
        headers,
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate: ${response.status} ${response.statusText}. Details: ${errorText}`);
      }

      const data: RKLLamaGenerateResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error generating response:', error);
      // Re-throw with more context
      if (error instanceof Error) {
        throw new Error(`RKLLama API Error: ${error.message}`);
      } else {
        throw new Error('RKLLama API Error: Unknown error occurred');
      }
    }
  }

  async loadModel(modelName: string): Promise<void> {
    try {
      const baseUrl = await this.getBaseUrl();
      const headers = await this.getHeaders();
      
      const response = await fetch(`${baseUrl}/load_model`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model_name: modelName }),
      });

      if (!response.ok) {
        throw new Error(`Failed to load model: ${response.status} ${response.statusText}`);
      }

      await response.json();
    } catch (error) {
      console.error('Error loading model:', error);
      throw error;
    }
  }

  async unloadModel(): Promise<void> {
    try {
      const baseUrl = await this.getBaseUrl();
      const headers = await this.getHeaders();
      
      const response = await fetch(`${baseUrl}/unload_model`, {
        method: 'POST',
        headers,
      });

      if (!response.ok) {
        throw new Error(`Failed to unload model: ${response.status} ${response.statusText}`);
      }

      await response.json();
    } catch (error) {
      console.error('Error unloading model:', error);
      throw error;
    }
  }
}

export const rkllamaAPI = new RKLLamaAPI();