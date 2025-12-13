/**
 * Code Generator Engine
 * Uses EJS templates to generate framework-specific code
 */

import ejs from 'ejs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';
import { generateTypesFromSchema } from './schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TEMPLATES_DIR = join(__dirname, 'templates');

/**
 * Generate code from schema using templates
 */
export async function generateCodeFromSchema(options) {
    const { schema, framework, options: genOptions } = options;

    const files = [];

    // Generate based on framework
    switch (framework) {
        case 'next':
            files.push(...await generateNextCode(schema, genOptions));
            break;
        case 'angular':
            files.push(...await generateAngularCode(schema, genOptions));
            break;
        case 'vue':
            files.push(...await generateVueCode(schema, genOptions));
            break;
        case 'rn':
            files.push(...await generateReactNativeCode(schema, genOptions));
            break;
        default:
            throw new Error(`Unsupported framework: ${framework}`);
    }

    return { files };
}

/**
 * Generate Next.js/React code
 */
async function generateNextCode(schema, options) {
    const files = [];
    const componentName = schema.name;

    // Generate main component
    const componentCode = await renderTemplate('next/component.ejs', {
        schema,
        componentName,
        options
    });
    files.push({
        filename: `${componentName}.tsx`,
        content: componentCode,
        type: 'component'
    });

    // Generate Zod schema if enabled
    if (options.generateZod) {
        const zodCode = await renderTemplate('next/zod-schema.ejs', {
            schema,
            componentName
        });
        files.push({
            filename: `${componentName}.schema.ts`,
            content: zodCode,
            type: 'schema'
        });
    }

    // Generate tests if enabled
    if (options.generateTests) {
        const testCode = await renderTemplate('next/component.test.ejs', {
            schema,
            componentName
        });
        files.push({
            filename: `${componentName}.test.tsx`,
            content: testCode,
            type: 'test'
        });
    }

    // Generate types
    const typesCode = generateTypesFromSchema(schema);
    files.push({
        filename: `${componentName}.types.ts`,
        content: typesCode,
        type: 'types'
    });

    return files;
}

/**
 * Generate Angular code
 */
async function generateAngularCode(schema, options) {
    const files = [];
    const componentName = schema.name.toLowerCase();
    const className = schema.name;

    // Component TypeScript
    const componentTs = await renderTemplate('angular/component.ts.ejs', {
        schema,
        componentName,
        className,
        options
    });
    files.push({
        filename: `${componentName}.component.ts`,
        content: componentTs,
        type: 'component'
    });

    // Component HTML
    const componentHtml = await renderTemplate('angular/component.html.ejs', {
        schema,
        componentName,
        className
    });
    files.push({
        filename: `${componentName}.component.html`,
        content: componentHtml,
        type: 'template'
    });

    // Component SCSS
    const componentScss = await renderTemplate('angular/component.scss.ejs', {
        schema,
        componentName
    });
    files.push({
        filename: `${componentName}.component.scss`,
        content: componentScss,
        type: 'styles'
    });

    // Component Spec
    if (options.generateTests) {
        const testCode = await renderTemplate('angular/component.spec.ejs', {
            schema,
            componentName,
            className
        });
        files.push({
            filename: `${componentName}.component.spec.ts`,
            content: testCode,
            type: 'test'
        });
    }

    return files;
}

/**
 * Generate Vue code
 */
async function generateVueCode(schema, options) {
    const files = [];
    const componentName = schema.name;

    // Vue Component
    const vueComponent = await renderTemplate('vue/component.vue.ejs', {
        schema,
        componentName,
        options
    });
    files.push({
        filename: `${componentName}.vue`,
        content: vueComponent,
        type: 'component'
    });

    // Tests
    if (options.generateTests) {
        const testCode = await renderTemplate('vue/component.spec.ejs', {
            schema,
            componentName
        });
        files.push({
            filename: `${componentName}.spec.ts`,
            content: testCode,
            type: 'test'
        });
    }

    return files;
}

/**
 * Generate React Native code
 */
async function generateReactNativeCode(schema, options) {
    const files = [];
    const componentName = schema.name;

    // React Native Component
    const rnComponent = await renderTemplate('rn/component.tsx.ejs', {
        schema,
        componentName,
        options
    });
    files.push({
        filename: `${componentName}.tsx`,
        content: rnComponent,
        type: 'component'
    });

    // Styles
    const rnStyles = await renderTemplate('rn/styles.ts.ejs', {
        schema,
        componentName
    });
    files.push({
        filename: `${componentName}.styles.ts`,
        content: rnStyles,
        type: 'styles'
    });

    // Tests
    if (options.generateTests) {
        const testCode = await renderTemplate('rn/component.test.ejs', {
            schema,
            componentName
        });
        files.push({
            filename: `${componentName}.test.tsx`,
            content: testCode,
            type: 'test'
        });
    }

    return files;
}

/**
 * Render an EJS template with data
 */
async function renderTemplate(templatePath, data) {
    const fullPath = join(TEMPLATES_DIR, templatePath);

    if (!existsSync(fullPath)) {
        // Return a fallback template if file doesn't exist
        return generateFallbackCode(templatePath, data);
    }

    const template = readFileSync(fullPath, 'utf-8');
    return ejs.render(template, data, { async: false });
}

/**
 * Generate fallback code when template doesn't exist
 */
function generateFallbackCode(templatePath, data) {
    const { schema, componentName } = data;

    if (templatePath.includes('next/component')) {
        return generateFallbackNextComponent(schema, componentName);
    }
    if (templatePath.includes('zod-schema')) {
        return generateFallbackZodSchema(schema, componentName);
    }
    if (templatePath.includes('test')) {
        return generateFallbackTest(schema, componentName);
    }

    return `// TODO: Implement ${templatePath} template\n// Schema: ${JSON.stringify(schema, null, 2)}`;
}

function generateFallbackNextComponent(schema, componentName) {
    const fields = schema.fields || [];

    return `'use client';

import React, { useState } from 'react';
import { z } from 'zod';

// Types
export interface ${componentName}Data {
${fields.map(f => `  ${f.name}${f.required ? '' : '?'}: ${getTypeScriptType(f.type)};`).join('\n')}
}

interface ${componentName}Props {
  onSubmit?: (data: ${componentName}Data) => void;
  onCancel?: () => void;
  initialData?: Partial<${componentName}Data>;
  className?: string;
}

export default function ${componentName}({ onSubmit, onCancel, initialData = {}, className = '' }: ${componentName}Props) {
  const [formData, setFormData] = useState<Partial<${componentName}Data>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setFormData(prev => ({ ...prev, [name]: finalValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
${fields.filter(f => f.required).map(f => `
    if (!formData.${f.name}) {
      newErrors.${f.name} = '${f.label || f.name} is required';
    }`).join('')}
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit?.(formData as ${componentName}Data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={\`span-form \${className}\`}>
      <h2 className="span-form-title">${schema.name.replace(/([A-Z])/g, ' $1').trim()}</h2>
      
${fields.map(f => generateFieldJSX(f)).join('\n\n')}

      <div className="span-form-actions">
${(schema.actions || ['submit']).includes('submit') ? `        <button type="submit" disabled={isSubmitting} className="span-btn span-btn-primary">
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>` : ''}
${(schema.actions || []).includes('cancel') ? `        <button type="button" onClick={onCancel} className="span-btn span-btn-secondary">
          Cancel
        </button>` : ''}
      </div>
    </form>
  );
}`;
}

function generateFieldJSX(field) {
    const { name, label, type, required, placeholder, options } = field;
    const labelText = label || name.replace(/([A-Z])/g, ' $1').trim();

    switch (type) {
        case 'textarea':
            return `      <div className="span-form-group">
        <label htmlFor="${name}" className="span-label">${labelText}${required ? ' *' : ''}</label>
        <textarea
          id="${name}"
          name="${name}"
          value={formData.${name} || ''}
          onChange={handleChange}
          placeholder="${placeholder || ''}"
          className={\`span-textarea \${errors.${name} ? 'span-error' : ''}\`}
          ${required ? 'required' : ''}
        />
        {errors.${name} && <span className="span-error-message">{errors.${name}}</span>}
      </div>`;

        case 'dropdown':
            return `      <div className="span-form-group">
        <label htmlFor="${name}" className="span-label">${labelText}${required ? ' *' : ''}</label>
        <select
          id="${name}"
          name="${name}"
          value={formData.${name} || ''}
          onChange={handleChange}
          className={\`span-select \${errors.${name} ? 'span-error' : ''}\`}
          ${required ? 'required' : ''}
        >
          <option value="">Select ${labelText}</option>
${(options || []).map(opt => `          <option value="${typeof opt === 'string' ? opt : opt.value}">${typeof opt === 'string' ? opt : opt.label}</option>`).join('\n')}
        </select>
        {errors.${name} && <span className="span-error-message">{errors.${name}}</span>}
      </div>`;

        case 'checkbox':
            return `      <div className="span-form-group span-form-checkbox">
        <label className="span-checkbox-label">
          <input
            type="checkbox"
            id="${name}"
            name="${name}"
            checked={!!formData.${name}}
            onChange={handleChange}
            className="span-checkbox"
          />
          <span>${labelText}${required ? ' *' : ''}</span>
        </label>
        {errors.${name} && <span className="span-error-message">{errors.${name}}</span>}
      </div>`;

        case 'radio':
            return `      <div className="span-form-group">
        <label className="span-label">${labelText}${required ? ' *' : ''}</label>
        <div className="span-radio-group">
${(options || []).map(opt => `          <label className="span-radio-label">
            <input
              type="radio"
              name="${name}"
              value="${typeof opt === 'string' ? opt : opt.value}"
              checked={formData.${name} === '${typeof opt === 'string' ? opt : opt.value}'}
              onChange={handleChange}
              className="span-radio"
            />
            <span>${typeof opt === 'string' ? opt : opt.label}</span>
          </label>`).join('\n')}
        </div>
        {errors.${name} && <span className="span-error-message">{errors.${name}}</span>}
      </div>`;

        default:
            return `      <div className="span-form-group">
        <label htmlFor="${name}" className="span-label">${labelText}${required ? ' *' : ''}</label>
        <input
          type="${type || 'text'}"
          id="${name}"
          name="${name}"
          value={formData.${name} || ''}
          onChange={handleChange}
          placeholder="${placeholder || ''}"
          className={\`span-input \${errors.${name} ? 'span-error' : ''}\`}
          ${required ? 'required' : ''}
        />
        {errors.${name} && <span className="span-error-message">{errors.${name}}</span>}
      </div>`;
    }
}

function getTypeScriptType(fieldType) {
    const typeMap = {
        text: 'string',
        number: 'number',
        email: 'string',
        dropdown: 'string',
        textarea: 'string',
        date: 'string',
        checkbox: 'boolean',
        radio: 'string',
        file: 'File | null',
        password: 'string'
    };
    return typeMap[fieldType] || 'string';
}

function generateFallbackZodSchema(schema, componentName) {
    const fields = schema.fields || [];

    return `import { z } from 'zod';

export const ${componentName}Schema = z.object({
${fields.map(f => {
        let zodType = 'z.string()';
        const validations = [];

        switch (f.type) {
            case 'number':
                zodType = 'z.number()';
                break;
            case 'email':
                zodType = 'z.string().email({ message: "Invalid email address" })';
                break;
            case 'checkbox':
                zodType = 'z.boolean()';
                break;
            case 'date':
                zodType = 'z.string().datetime()';
                break;
            case 'file':
                zodType = 'z.instanceof(File).nullable()';
                break;
            default:
                zodType = 'z.string()';
        }

        if (f.required) {
            if (['text', 'email', 'textarea', 'password'].includes(f.type)) {
                validations.push('.min(1, { message: "' + (f.label || f.name) + ' is required" })');
            }
        } else {
            zodType = zodType + '.optional()';
        }

        return `  ${f.name}: ${zodType}${validations.join('')},`;
    }).join('\n')}
});

export type ${componentName}Data = z.infer<typeof ${componentName}Schema>;
`;
}

function generateFallbackTest(schema, componentName) {
    return `import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ${componentName} from './${componentName}';

describe('${componentName}', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the form correctly', () => {
    render(<${componentName} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
${schema.fields.slice(0, 3).map(f => `    expect(screen.getByLabelText(/${f.label || f.name}/i)).toBeInTheDocument();`).join('\n')}
  });

  it('displays validation errors for required fields', async () => {
    render(<${componentName} onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /submit/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  it('submits the form with valid data', async () => {
    render(<${componentName} onSubmit={mockOnSubmit} />);
${schema.fields.filter(f => f.required).slice(0, 2).map(f => {
        if (f.type === 'checkbox') {
            return `    fireEvent.click(screen.getByLabelText(/${f.label || f.name}/i));`;
        }
        return `    fireEvent.change(screen.getByLabelText(/${f.label || f.name}/i), { target: { value: 'test value' } });`;
    }).join('\n')}
    
    const submitButton = screen.getByRole('button', { name: /submit/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
    });
  });

  it('calls onCancel when cancel button is clicked', () => {
    render(<${componentName} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    const cancelButton = screen.queryByRole('button', { name: /cancel/i });
    if (cancelButton) {
      fireEvent.click(cancelButton);
      expect(mockOnCancel).toHaveBeenCalled();
    }
  });

  it('initializes with provided data', () => {
    const initialData = { ${schema.fields[0]?.name || 'field'}: 'initial value' };
    render(<${componentName} initialData={initialData} onSubmit={mockOnSubmit} />);
    
    // Check if the initial value is set
    expect(screen.getByDisplayValue('initial value')).toBeInTheDocument();
  });
});
`;
}
