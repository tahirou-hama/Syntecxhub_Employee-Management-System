import test from 'node:test';
import assert from 'node:assert/strict';

import Category from '../src/models/Category.js';

const assertValidationError = async (document, field) => {
  await assert.rejects(
    document.validate(),
    (error) => {
      assert.equal(error.name, 'ValidationError');
      assert.ok(error.errors[field]);
      return true;
    }
  );
};

test('Category model', async (t) => {
  await t.test('should accept a valid category', async () => {
    const category = new Category({
      name: 'Information Technology',
      description: 'Software development and technical support',
    });

    await category.validate();
  });

  await t.test('should reject a category without a name', async () => {
    const category = new Category({});
    await assertValidationError(category, 'name');
  });

  await t.test('should trim category names', () => {
    const category = new Category({
      name: '  Human Resources  ',
    });

    assert.equal(category.name, 'Human Resources');
  });

  await t.test('should reject category names shorter than 2 characters', async () => {
    const category = new Category({ name: 'A' });
    await assertValidationError(category, 'name');
  });

  await t.test('should reject descriptions longer than 500 characters', async () => {
    const category = new Category({
      name: 'Finance',
      description: 'A'.repeat(501),
    });

    await assertValidationError(category, 'description');
  });

  await t.test('should define a case-insensitive unique name index', () => {
    const indexes = Category.schema.indexes();

    const nameIndex = indexes.find(([fields]) => fields.name === 1);

    assert.ok(nameIndex);
    assert.equal(nameIndex[1].unique, true);
    assert.equal(nameIndex[1].collation.strength, 2);
  });
});
