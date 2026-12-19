import test from 'node:test';
import assert from 'node:assert/strict';

import Employee from '../src/models/Employee.js';

const validEmployee = {
  firstName: 'Amina',
  lastName: 'Yusuf',
  email: 'amina@example.com',
  phone: '+22790000000',
  address: 'Niamey, Niger',
  category: '6b26cda722111d484bfa3238',
  position: 'Software Developer',
  salary: 850,
  status: 'active',
};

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

test('Employee model', async (t) => {
  await t.test('should accept a valid employee', async () => {
    const employee = new Employee(validEmployee);
    await employee.validate();
  });

  await t.test('should require essential employee fields', async () => {
    const employee = new Employee({});
    const expectedFields = [
      'firstName',
      'lastName',
      'email',
      'category',
      'position',
      'salary',
    ];

    await assert.rejects(employee.validate(), (error) => {
      assert.equal(error.name, 'ValidationError');

      for (const field of expectedFields) {
        assert.ok(error.errors[field], `${field} should be required`);
      }

      return true;
    });
  });

  await t.test('should reject an invalid email address', async () => {
    const employee = new Employee({
      ...validEmployee,
      email: 'invalid-email',
    });

    await assertValidationError(employee, 'email');
  });

  await t.test('should normalize email addresses to lowercase', () => {
    const employee = new Employee({
      ...validEmployee,
      email: 'AMINA@EXAMPLE.COM',
    });

    assert.equal(employee.email, 'amina@example.com');
  });

  await t.test('should reject a negative salary', async () => {
    const employee = new Employee({
      ...validEmployee,
      salary: -100,
    });

    await assertValidationError(employee, 'salary');
  });

  await t.test('should reject an invalid employee status', async () => {
    const employee = new Employee({
      ...validEmployee,
      status: 'pending',
    });

    await assertValidationError(employee, 'status');
  });

  await t.test('should default employee status to active', () => {
    const employee = new Employee({
      ...validEmployee,
      status: undefined,
    });

    assert.equal(employee.status, 'active');
  });

  await t.test('should reject a first name shorter than 2 characters', async () => {
    const employee = new Employee({
      ...validEmployee,
      firstName: 'A',
    });

    await assertValidationError(employee, 'firstName');
  });
});
