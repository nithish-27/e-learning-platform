import { courseSchema } from '@elearn/shared';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from './apiClient.js';
import { applyFormError, errorMessage, fieldErrors } from './errors.js';

describe('errorMessage', () => {
  it('explains network failures', () => {
    expect(errorMessage(new TypeError('Failed to fetch'))).toMatch(/Could not reach the server/);
    expect(errorMessage(undefined)).toMatch(/Could not reach the server/);
  });

  it('hides server error details', () => {
    expect(errorMessage(new ApiError(500, { message: 'stack trace' }))).toBe(
      'Something went wrong. Try again.',
    );
  });

  it('shows client error messages as sent', () => {
    expect(errorMessage(new ApiError(409, { message: 'Already enrolled.' }))).toBe(
      'Already enrolled.',
    );
  });
});

describe('applyFormError', () => {
  it('puts each detail under its field and returns the summary', () => {
    const form = { setFieldError: vi.fn() };
    const error = new ApiError(400, {
      message: 'Check the highlighted fields.',
      details: [{ path: 'title', message: 'Too short.' }],
    });
    expect(applyFormError(form, error)).toBe('Check the highlighted fields.');
    expect(form.setFieldError).toHaveBeenCalledWith('title', 'Too short.');
  });

  it('returns the general message when there are no details', () => {
    const form = { setFieldError: vi.fn() };
    expect(applyFormError(form, new ApiError(503, {}))).toBe('Something went wrong. Try again.');
    expect(form.setFieldError).not.toHaveBeenCalled();
  });
});

describe('fieldErrors', () => {
  it('returns nothing for valid values', () => {
    expect(fieldErrors(courseSchema, { title: 'Valid', description: 'Text' })).toEqual({});
  });

  it('keys the first message by dotted path', () => {
    const errors = fieldErrors(courseSchema, { title: 'ab', description: '' });
    expect(Object.keys(errors).sort()).toEqual(['description', 'title']);
    expect(typeof errors.title).toBe('string');
  });
});
