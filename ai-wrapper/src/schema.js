/**
 * Schema Definition and Validation
 * AJV-based schema validation with strict type checking
 */

import Ajv from 'ajv';

// Initialize AJV validator
const ajv = new Ajv({
    allErrors: true,
    strict: false,
    allowUnionTypes: true
});

/**
 * Fixed Component Schema Format
 * This is the standard schema format for all SPAN components
 */
export const COMPONENT_SCHEMA = {
    componentType: "Form",
    name: "FormName",
    fields: [
        {
            name: "fieldName",
            label: "Label",
            type: "text | number | email | dropdown | textarea | date | checkbox | radio | file | password",
            required: true,
            validation: {},
            options: [], // For dropdown/radio types
            placeholder: "",
            defaultValue: ""
        }
    ],
    actions: ["submit", "cancel"],
    _assumption: ""
};

// Alias for use in prompts
export const SCHEMA_FORMAT = COMPONENT_SCHEMA;

/**
 * JSON Schema for validation
 */
const schemaValidator = {
    type: "object",
    required: ["componentType", "name", "fields"],
    properties: {
        componentType: {
            type: "string",
            enum: ["Form", "Table", "Card", "List", "Modal", "Dashboard", "Layout"]
        },
        name: {
            type: "string",
            pattern: "^[A-Z][a-zA-Z0-9]*$"
        },
        fields: {
            type: "array",
            items: {
                type: "object",
                required: ["name", "type"],
                properties: {
                    name: { type: "string" },
                    label: { type: "string" },
                    type: {
                        type: "string",
                        enum: ["text", "number", "email", "dropdown", "textarea", "date", "checkbox", "radio", "file", "password"]
                    },
                    required: { type: "boolean" },
                    validation: { type: "object" },
                    options: {
                        type: "array",
                        items: {
                            oneOf: [
                                { type: "string" },
                                {
                                    type: "object",
                                    properties: {
                                        label: { type: "string" },
                                        value: { type: ["string", "number"] }
                                    }
                                }
                            ]
                        }
                    },
                    placeholder: { type: "string" },
                    defaultValue: { type: ["string", "number", "boolean", "null"] }
                }
            }
        },
        actions: {
            type: "array",
            items: { type: "string" }
        },
        _assumption: { type: "string" },
        layout: { type: "object" },
        styles: { type: "object" }
    },
    additionalProperties: true
};

// Compile the validator
const validate = ajv.compile(schemaValidator);

/**
 * Validate a schema against the expected format
 */
export function validateSchema(schema) {
    const valid = validate(schema);

    if (!valid) {
        return {
            valid: false,
            errors: validate.errors.map(err => ({
                path: err.instancePath,
                message: err.message,
                params: err.params
            }))
        };
    }

    // Additional custom validations
    const customErrors = [];

    // Check that dropdown/radio fields have options
    schema.fields?.forEach((field, index) => {
        if (['dropdown', 'radio'].includes(field.type) && (!field.options || field.options.length === 0)) {
            customErrors.push({
                path: `/fields/${index}/options`,
                message: `Field "${field.name}" of type "${field.type}" requires options array`
            });
        }
    });

    if (customErrors.length > 0) {
        return { valid: false, errors: customErrors };
    }

    return { valid: true, errors: [] };
}

/**
 * Normalize schema for consistency
 */
export function normalizeSchema(schema) {
    const normalized = { ...schema };

    // Ensure componentType has proper casing
    normalized.componentType =
        normalized.componentType.charAt(0).toUpperCase() +
        normalized.componentType.slice(1).toLowerCase();

    // Normalize fields
    normalized.fields = (normalized.fields || []).map(field => ({
        name: field.name,
        label: field.label || formatLabel(field.name),
        type: field.type || 'text',
        required: field.required ?? false,
        validation: field.validation || {},
        options: field.options || [],
        placeholder: field.placeholder || '',
        defaultValue: field.defaultValue ?? null
    }));

    // Ensure actions array exists
    normalized.actions = normalized.actions || ['submit'];

    // Ensure _assumption field exists
    normalized._assumption = normalized._assumption || '';

    return normalized;
}

/**
 * Format field name to label
 */
function formatLabel(name) {
    return name
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .replace(/_/g, ' ')
        .trim();
}

/**
 * Generate TypeScript types from schema
 */
export function generateTypesFromSchema(schema) {
    const typeMap = {
        text: 'string',
        number: 'number',
        email: 'string',
        dropdown: 'string',
        textarea: 'string',
        date: 'Date | string',
        checkbox: 'boolean',
        radio: 'string',
        file: 'File | null',
        password: 'string'
    };

    const fields = schema.fields.map(field => {
        const tsType = typeMap[field.type] || 'string';
        const optional = field.required ? '' : '?';
        return `  ${field.name}${optional}: ${tsType};`;
    });

    return `export interface ${schema.name}Data {\n${fields.join('\n')}\n}`;
}
