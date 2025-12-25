/**
 * Job validation utilities
 */

export interface ValidationError {
  field: string;
  message: string;
}

export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 5000;
export const MAX_COMPENSATION_LENGTH = 100;

export const validateJobTitle = (title: string): ValidationError | null => {
  if (!title || !title.trim()) {
    return {
      field: 'title',
      message: 'Job title is required',
    };
  }

  if (title.length > MAX_TITLE_LENGTH) {
    return {
      field: 'title',
      message: `Title must be ${MAX_TITLE_LENGTH} characters or less`,
    };
  }

  return null;
};

export const validateJobDescription = (description: string): ValidationError | null => {
  if (!description || !description.trim()) {
    return {
      field: 'description',
      message: 'Job description is required',
    };
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return {
      field: 'description',
      message: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`,
    };
  }

  return null;
};

export const validateJobCategory = (category: string): ValidationError | null => {
  if (!category || !category.trim()) {
    return {
      field: 'category',
      message: 'Category is required',
    };
  }

  return null;
};

export const validateJobLocation = (location: string, isRemote: boolean): ValidationError | null => {
  if (!isRemote && (!location || !location.trim())) {
    return {
      field: 'location',
      message: 'Location is required for non-remote jobs',
    };
  }

  return null;
};

export const validateJobType = (type: string): ValidationError | null => {
  if (!type || !type.trim()) {
    return {
      field: 'type',
      message: 'Job type is required',
    };
  }

  return null;
};

export const validateJobDraft = (draft: {
  title: string;
  category: string;
  location: string;
  isRemote: boolean;
  type: string;
  description: string;
}): ValidationError[] => {
  const errors: ValidationError[] = [];

  const titleError = validateJobTitle(draft.title);
  if (titleError) errors.push(titleError);

  const categoryError = validateJobCategory(draft.category);
  if (categoryError) errors.push(categoryError);

  const locationError = validateJobLocation(draft.location, draft.isRemote);
  if (locationError) errors.push(locationError);

  const typeError = validateJobType(draft.type);
  if (typeError) errors.push(typeError);

  const descriptionError = validateJobDescription(draft.description);
  if (descriptionError) errors.push(descriptionError);

  return errors;
};

