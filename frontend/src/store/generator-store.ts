import { create } from 'zustand';

export interface GeneratedFile {
    filename: string;
    content: string;
    type: 'component' | 'schema' | 'test' | 'types' | 'template' | 'styles';
    language: string;
}

export interface Schema {
    componentType: string;
    name: string;
    fields: SchemaField[];
    actions: string[];
    _assumption?: string;
}

export interface SchemaField {
    name: string;
    label: string;
    type: string;
    required: boolean;
    validation: Record<string, unknown>;
    options?: Array<string | { label: string; value: string }>;
    placeholder?: string;
    defaultValue?: string | number | boolean | null;
}

interface GeneratorStore {
    // State
    requirement: string;
    schema: Schema | null;
    generatedFiles: GeneratedFile[];
    selectedFramework: 'next' | 'angular' | 'vue' | 'rn';

    // UI State
    step: 'input' | 'schema' | 'code' | 'preview';
    isGeneratingSchema: boolean;
    isGeneratingCode: boolean;
    error: string | null;

    // Actions
    setRequirement: (requirement: string) => void;
    setSchema: (schema: Schema | null) => void;
    setGeneratedFiles: (files: GeneratedFile[]) => void;
    setSelectedFramework: (framework: 'next' | 'angular' | 'vue' | 'rn') => void;
    setStep: (step: 'input' | 'schema' | 'code' | 'preview') => void;
    setGeneratingSchema: (loading: boolean) => void;
    setGeneratingCode: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    requirement: '',
    schema: null,
    generatedFiles: [],
    selectedFramework: 'next' as const,
    step: 'input' as const,
    isGeneratingSchema: false,
    isGeneratingCode: false,
    error: null,
};

export const useGeneratorStore = create<GeneratorStore>((set) => ({
    ...initialState,

    setRequirement: (requirement) => set({ requirement }),

    setSchema: (schema) => set({ schema }),

    setGeneratedFiles: (files) => set({ generatedFiles: files }),

    setSelectedFramework: (framework) => set({ selectedFramework: framework }),

    setStep: (step) => set({ step }),

    setGeneratingSchema: (loading) => set({ isGeneratingSchema: loading }),

    setGeneratingCode: (loading) => set({ isGeneratingCode: loading }),

    setError: (error) => set({ error }),

    reset: () => set(initialState),
}));
